import type { Medicine, StockBatch } from "../types/medicine";

export type MedicineAlertStatus =
  | "Low Stock"
  | "Out of Stock"
  | "Expiring Soon"
  | "Expired";

export type MedicineAlert = {
  id: string;
  medicine: string;
  medicineId?: string;
  batchId?: string;
  message: string;
  status: MedicineAlertStatus;
  priority: number;
};

const EXPIRY_WARNING_DAYS = 90;

const getDateValue = (dateString: string): number | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }

  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
};

const formatQuantity = (
  quantity: number,
  baseUnit?: string,
  packageUnit?: string,
  unitsPerPackage?: number
): string => {
  const base = baseUnit || "units";

  if (!packageUnit || !unitsPerPackage || unitsPerPackage <= 1) {
    return `${quantity} ${quantity === 1 ? base : `${base}s`}`;
  }

  const packages = Math.floor(quantity / unitsPerPackage);
  const remainingUnits = quantity % unitsPerPackage;

  const parts: string[] = [];

  if (packages > 0) {
    parts.push(
      `${packages} ${packages === 1 ? packageUnit : `${packageUnit}s`}`
    );
  }

  if (remainingUnits > 0) {
    parts.push(
      `${remainingUnits} ${
        remainingUnits === 1 ? base : `${base}s`
      }`
    );
  }

  return parts.length > 0 ? parts.join(" + ") : `0 ${base}s`;
};

export const getMedicineAlerts = (
  medicines: Medicine[],
  stockBatches: StockBatch[],
  currentDate = new Date()
): MedicineAlert[] => {
  const today = Date.UTC(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate()
  );

  const alerts: MedicineAlert[] = [];

  medicines.forEach((medicine) => {
    // Stock alerts: based on the medicine's total stock.
    if (medicine.stockStatus === "out-of-stock") {
      alerts.push({
        id: `${medicine.id}-out-of-stock`,
        medicine: medicine.name,
        medicineId: medicine.id,
        message: "No stock remaining",
        status: "Out of Stock",
        priority: 1,
      });
    } else if (medicine.stockStatus === "low-stock") {
      alerts.push({
        id: `${medicine.id}-low-stock`,
        medicine: medicine.name,
        medicineId: medicine.id,
        message: `Only ${formatQuantity(
          medicine.quantity,
          medicine.baseUnit,
          medicine.packageUnit,
          medicine.unitsPerPackage
        )} remaining`,
        status: "Low Stock",
        priority: 3,
      });
    }

    // Expiry alerts: based on individual stock batches.
    stockBatches
      .filter(
        (batch) =>
          batch.medicineId === medicine.id &&
          batch.remainingQuantity > 0
      )
      .forEach((batch) => {
        const expiryDate = getDateValue(batch.expiryDate);

        if (expiryDate === null) return;

        const daysUntilExpiry = Math.round(
          (expiryDate - today) / (1000 * 60 * 60 * 24)
        );

        const quantity = formatQuantity(
          batch.remainingQuantity,
          batch.baseUnit ?? medicine.baseUnit,
          batch.packageUnit ?? medicine.packageUnit,
          batch.unitsPerPackage ?? medicine.unitsPerPackage
        );

        if (daysUntilExpiry < 0) {
          alerts.push({
            id: `${batch.id}-expired`,
            medicine: medicine.name,
            medicineId: medicine.id,
            batchId: batch.id,
            message: `${quantity} expired on ${batch.expiryDate}`,
            status: "Expired",
            priority: 1,
          });
        } else if (daysUntilExpiry <= EXPIRY_WARNING_DAYS) {
          alerts.push({
            id: `${batch.id}-expiring`,
            medicine: medicine.name,
            medicineId: medicine.id,
            batchId: batch.id,
            message: `${quantity} expiring on ${batch.expiryDate}`,
            status: "Expiring Soon",
            priority: 2,
          });
        }
      });
  });

  return alerts.sort((a, b) => a.priority - b.priority);
};