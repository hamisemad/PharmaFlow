import type { Medicine, StockBatch } from "../../types/medicine";

import {
    roundMoney,
    getLocalDateString,
    isValidDateOnly,
    addDaysToDate,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type InventoryReport = {
    totalMedicines: number;

    inStock: number;
    lowStock: number;
    outOfStock: number;

    totalStockQuantity: number;

    expiredMedicines: number;
    expiringSoonMedicines: number;

    expiredUnits: number;
    expiringSoonUnits: number;

    stockValue: number;
    unvaluedStockUnits: number;
};

// ============================================
// INVENTORY CALCULATIONS
// ============================================

export const calculateInventoryReport = (
    medicines: Medicine[],
    stockBatches: StockBatch[],
    lowStockThreshold: number,
    today = getLocalDateString()
): InventoryReport => {
    const expiringDate = addDaysToDate(today, 90);

    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;

    let totalStockQuantity = 0;

    let expiredUnits = 0;
    let expiringSoonUnits = 0;

    let stockValue = 0;
    let unvaluedStockUnits = 0;

    const expiredMedicineIds = new Set<string>();
    const expiringMedicineIds = new Set<string>();

    // ========================================
    // 1. MEDICINE STOCK STATUS
    // ========================================

    medicines.forEach((medicine) => {
        totalStockQuantity += medicine.quantity;

        // Convert the low-stock threshold into base units.
        const unitsPerPackage = medicine.packageUnit
            ? medicine.unitsPerPackage ?? 1
            : 1;

        const thresholdInBaseUnits =
            lowStockThreshold * unitsPerPackage;

        if (medicine.quantity <= 0) {
            outOfStock++;
        } else if (medicine.quantity <= thresholdInBaseUnits) {
            lowStock++;
        } else {
            inStock++;
        }
    });

    // ========================================
    // 2. STOCK BATCH VALUATION & EXPIRY
    // ========================================

    stockBatches.forEach((batch) => {
        const remaining = batch.remainingQuantity;

        if (remaining <= 0) return;

        // Calculate inventory value using the historical
        // purchase price and packaging snapshot.
        const unitsPerPackage = batch.unitsPerPackage;

        if (
            typeof unitsPerPackage === "number" &&
            Number.isInteger(unitsPerPackage) &&
            unitsPerPackage > 0 &&
            Number.isFinite(batch.purchasePrice) &&
            batch.purchasePrice >= 0
        ) {
            const costPerBaseUnit =
                batch.purchasePrice / unitsPerPackage;

            stockValue += remaining * costPerBaseUnit;
        } else {
            unvaluedStockUnits += remaining;
        }

        // Check expiry dates.
        if (!isValidDateOnly(batch.expiryDate)) return;

        if (batch.expiryDate < today) {
            expiredUnits += remaining;
            expiredMedicineIds.add(batch.medicineId);
        } else if (batch.expiryDate <= expiringDate) {
            expiringSoonUnits += remaining;
            expiringMedicineIds.add(batch.medicineId);
        }
    });

    // ========================================
    // 3. RETURN REPORT
    // ========================================

    return {
        totalMedicines: medicines.length,

        inStock,
        lowStock,
        outOfStock,

        totalStockQuantity,

        expiredMedicines: expiredMedicineIds.size,
        expiringSoonMedicines: expiringMedicineIds.size,

        expiredUnits,
        expiringSoonUnits,

        stockValue: roundMoney(stockValue),
        unvaluedStockUnits,
    };
};