import type { Medicine, StockBatch } from "../../types/medicine.ts";
import type { CartLine } from "./posTypes.ts";

type SellingUnit = "package" | "base";

export type CartTotals = {
  cartQuantity: number;
  cartSubtotal: number;
};

export function getTodayDateString(): string {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

/** Returns sellable stock in base units, excluding expired and empty batches. */
export function getAvailableQuantity(
  medicineId: string,
  stockBatches: StockBatch[],
  todayDate = getTodayDateString()
): number {
  return stockBatches
    .filter(
      (batch) =>
        batch.medicineId === medicineId &&
        batch.remainingQuantity > 0 &&
        batch.expiryDate >= todayDate
    )
    .reduce((total, batch) => total + batch.remainingQuantity, 0);
}

/** Returns expired stock in base units. */
export function getExpiredQuantity(
  medicineId: string,
  stockBatches: StockBatch[],
  todayDate = getTodayDateString()
): number {
  return stockBatches
    .filter(
      (batch) =>
        batch.medicineId === medicineId &&
        batch.remainingQuantity > 0 &&
        batch.expiryDate !== "" &&
        batch.expiryDate < todayDate
    )
    .reduce((total, batch) => total + batch.remainingQuantity, 0);
}

/** Returns the base-unit stock already represented by cart lines for a medicine. */
export function getCartReservedQuantity(
  medicineId: string,
  cartItems: CartLine[]
): number {
  return cartItems
    .filter((item) => item.medicineId === medicineId)
    .reduce(
      (total, item) => total + item.quantity * item.baseUnitsPerItem,
      0
    );
}

export function getRemainingBaseQuantity(
  availableQuantity: number,
  reservedQuantity: number
): number {
  return Math.max(0, availableQuantity - reservedQuantity);
}

export function getQuantityMultiplier(
  isDivisible: boolean,
  sellingUnit: SellingUnit,
  unitsPerPackage: number
): number {
  return isDivisible && sellingUnit === "package"
    ? Math.max(1, unitsPerPackage)
    : 1;
}

export function getMaxSellableQuantity(
  remainingBaseQuantity: number,
  quantityMultiplier: number
): number {
  if (quantityMultiplier <= 0) return 0;
  return Math.floor(remainingBaseQuantity / quantityMultiplier);
}

export function getSelectedUnitLabel(
  medicine: Medicine,
  isDivisible: boolean,
  sellingUnit: SellingUnit
): string {
  if (isDivisible) {
    return (sellingUnit === "package"
      ? medicine.packageUnit
      : medicine.baseUnit) || "Unit";
  }

  return medicine.packageUnit || medicine.baseUnit || "Unit";
}

export function getUnitPrice(
  medicine: Medicine,
  isDivisible: boolean,
  sellingUnit: SellingUnit,
  unitsPerPackage: number
): number {
  if (isDivisible && sellingUnit === "base") {
    return medicine.sellingPrice / Math.max(1, unitsPerPackage);
  }

  return medicine.sellingPrice;
}

export function validateQuantity(
  quantity: number,
  maxSellableQuantity: number,
  selectedUnitLabel: string,
  availableQuantity: number
): { isValid: boolean; error: string } {
  if (maxSellableQuantity === 0) {
    return {
      isValid: false,
      error:
        availableQuantity === 0
          ? `No ${selectedUnitLabel} available to sell.`
          : "Not enough remaining stock for this selling unit.",
    };
  }

  if (!Number.isInteger(quantity)) {
    return { isValid: false, error: "Quantity must be a whole number." };
  }

  if (quantity < 1) {
    return { isValid: false, error: "Quantity must be at least 1." };
  }

  if (quantity > maxSellableQuantity) {
    return {
      isValid: false,
      error: "Requested quantity exceeds available stock.",
    };
  }

  return { isValid: true, error: "" };
}

/** Limits one cart line while accounting for stock reserved by other lines. */
export function getMaxCartItemQuantity(
  cartItem: CartLine,
  cartItems: CartLine[],
  availableQuantity: number
): number {
  const reservedByOtherLines = cartItems
    .filter(
      (item) =>
        item.medicineId === cartItem.medicineId &&
        item.id !== cartItem.id
    )
    .reduce(
      (total, item) => total + item.quantity * item.baseUnitsPerItem,
      0
    );

  const remainingBaseQuantity = getRemainingBaseQuantity(
    availableQuantity,
    reservedByOtherLines
  );

  if (cartItem.baseUnitsPerItem <= 0) return 0;

  return Math.floor(
    remainingBaseQuantity / cartItem.baseUnitsPerItem
  );
}

export function calculateCartTotals(cartItems: CartLine[]): CartTotals {
  return cartItems.reduce(
    (totals, item) => ({
      cartQuantity: totals.cartQuantity + item.quantity,
      cartSubtotal: totals.cartSubtotal + item.unitPrice * item.quantity,
    }),
    { cartQuantity: 0, cartSubtotal: 0 }
  );
}
