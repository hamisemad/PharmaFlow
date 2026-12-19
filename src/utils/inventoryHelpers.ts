import type { RootState } from "../store/store";
import type { Medicine } from "../types/medicine";

export const stockStatusConfig = {
  "in-stock": {
    label: "In Stock",
    variant: "success" as const,
  },
  "low-stock": {
    label: "Low Stock",
    variant: "warning" as const,
  },
  "out-of-stock": {
    label: "Out of Stock",
    variant: "danger" as const,
  },
};

export const expiryStatusConfig = {
  normal: {
    label: "Normal",
    variant: "success" as const,
  },
  "expiring-soon": {
    label: "Expiring Soon",
    variant: "warning" as const,
  },
  expired: {
    label: "Expired",
    variant: "danger" as const,
  },
};

export const calculateExpiryStatus = (
  medicineId: string,
  stockBatches: RootState["medicines"]["stockBatches"]
): Medicine["expiryStatus"] | null => {
  const medicineBatches = stockBatches.filter(
    (batch) =>
      batch.medicineId === medicineId && batch.remainingQuantity > 0
  );

  if (medicineBatches.length === 0) {
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let hasExpiringSoonBatch = false;

  for (const batch of medicineBatches) {
    const expiry = new Date(`${batch.expiryDate}T00:00:00`);
    if (Number.isNaN(expiry.getTime())) continue;

    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) {
      return "expired";
    }

    const daysUntilExpiry =
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);

    if (daysUntilExpiry <= 30) {
      hasExpiringSoonBatch = true;
    }
  }

  return hasExpiringSoonBatch ? "expiring-soon" : "normal";
};

export const pluralizeUnit = (unit: string) => {
  const plurals: Record<string, string> = {
    Box: "Boxes",
    Pack: "Packs",
    Strip: "Strips",
    Ampoule: "Ampoules",
    Suppository: "Suppositories",
    Sachet: "Sachets",
    Bottle: "Bottles",
    Tube: "Tubes",
    Vial: "Vials",
    Inhaler: "Inhalers",
    Patch: "Patches",
  };

  return plurals[unit] ?? `${unit}s`;
};