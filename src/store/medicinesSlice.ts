import {
  createSlice,
  createAction,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { Medicine, StockBatch } from "../types/medicine";
import type { StockDisposal } from "../types/disposalTypes";

import { medicines } from "../features/medicines/data/medicines";

export const recordStockDisposal = createAction<StockDisposal>(
  "disposals/recordStockDisposal"
);

const DEFAULT_LOW_STOCK_THRESHOLD = 5;

type MedicinesState = {
  items: Medicine[];
  stockBatches: StockBatch[];
  lowStockThreshold: number;
};

const updateStockStatus = (medicine: Medicine, threshold: number) => {
  const unitsPerPackage = medicine.packageUnit
    ? medicine.unitsPerPackage ?? 1
    : 1;

  const thresholdInBaseUnits = threshold * unitsPerPackage;

  if (medicine.quantity <= 0) {
    medicine.stockStatus = "out-of-stock";
  } else if (medicine.quantity <= thresholdInBaseUnits) {
    medicine.stockStatus = "low-stock";
  } else {
    medicine.stockStatus = "in-stock";
  }
};

const initialState: MedicinesState = {
  items: medicines,
  stockBatches: medicines
    .filter((medicine) => medicine.quantity > 0 && medicine.expiryDate)
    .map((medicine) => ({
      id: `initial-batch-${medicine.id}`,
      medicineId: medicine.id,
      invoiceId: "initial-stock",
      quantity: medicine.quantity,
      remainingQuantity: medicine.quantity,
      baseUnit: medicine.baseUnit,
      packageUnit: medicine.packageUnit,
      expiryDate: medicine.expiryDate,
      unitsPerPackage: medicine.unitsPerPackage,
      purchasePrice: medicine.purchasePrice,
    })),
  lowStockThreshold: DEFAULT_LOW_STOCK_THRESHOLD,
};

export type StockDeduction = {
  batchId: string;
  quantity: number;
  expiryDate: string;
};

const getLocalDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isValidDateOnly = (date: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return false;

  const [, year, month, day] = match;

  const parsedDate = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day))
  );

  return (
    parsedDate.getUTCFullYear() === Number(year) &&
    parsedDate.getUTCMonth() === Number(month) - 1 &&
    parsedDate.getUTCDate() === Number(day)
  );
};

export const createStockDeductionPlan = (
  stockBatches: StockBatch[],
  medicineId: string,
  baseQuantity: number
): StockDeduction[] | null => {
  if (!Number.isInteger(baseQuantity) || baseQuantity <= 0) return null;

  const today = getLocalDateString();

  const eligibleBatches = stockBatches
    .filter(
      (batch) =>
        batch.medicineId === medicineId &&
        batch.remainingQuantity > 0 &&
        isValidDateOnly(batch.expiryDate) &&
        batch.expiryDate >= today
    )
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  const availableQuantity = eligibleBatches.reduce(
    (total, batch) => total + batch.remainingQuantity,
    0
  );

  if (availableQuantity < baseQuantity) return null;

  let remainingQuantity = baseQuantity;
  const deductions: StockDeduction[] = [];

  for (const batch of eligibleBatches) {
    if (remainingQuantity === 0) break;

    const quantityToDeduct = Math.min(
      batch.remainingQuantity,
      remainingQuantity
    );

    deductions.push({
      batchId: batch.id,
      quantity: quantityToDeduct,
      expiryDate: batch.expiryDate,
    });

    remainingQuantity -= quantityToDeduct;
  }

  return deductions;
};

const medicinesSlice = createSlice({
  name: "medicines",
  initialState,

  reducers: {
    setLowStockThreshold: (state, action: PayloadAction<number>) => {
      const threshold = action.payload;

      if (!Number.isInteger(threshold) || threshold < 0) return;

      state.lowStockThreshold = threshold;

      state.items.forEach((medicine) =>
        updateStockStatus(medicine, threshold)
      );
    },

    addMedicine: (state, action: PayloadAction<Medicine>) => {
      state.items.push(action.payload);

      updateStockStatus(
        state.items[state.items.length - 1],
        state.lowStockThreshold
      );
    },

    updateMedicine: (state, action: PayloadAction<Medicine>) => {
      const index = state.items.findIndex(
        (medicine) => medicine.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = action.payload;

        updateStockStatus(state.items[index], state.lowStockThreshold);
      }
    },

    updateMedicinePackaging: (
      state,
      action: PayloadAction<{
        medicineId: string;
        baseUnit: string;
        packageUnit: string;
        unitsPerPackage: number;
      }>
    ) => {
      const { medicineId, baseUnit, packageUnit, unitsPerPackage } =
        action.payload;

      const medicine = state.items.find((item) => item.id === medicineId);

      if (
        !medicine ||
        !Number.isInteger(unitsPerPackage) ||
        unitsPerPackage < 1
      ) {
        return;
      }

      const oldUnitsPerPackage = medicine.unitsPerPackage ?? 1;

      if (oldUnitsPerPackage === unitsPerPackage) {
        medicine.baseUnit = baseUnit;
        medicine.packageUnit = packageUnit;

        updateStockStatus(medicine, state.lowStockThreshold);

        return;
      }

      const medicineBatches = state.stockBatches.filter(
        (batch) => batch.medicineId === medicineId
      );

      medicineBatches.forEach((batch) => {
        const fullPackages = Math.floor(
          batch.remainingQuantity / oldUnitsPerPackage
        );

        const leftoverUnits = batch.remainingQuantity % oldUnitsPerPackage;

        batch.remainingQuantity =
          fullPackages * unitsPerPackage + leftoverUnits;
      });

      medicine.quantity = medicineBatches.reduce(
        (total, batch) => total + batch.remainingQuantity,
        0
      );

      medicine.baseUnit = baseUnit;
      medicine.packageUnit = packageUnit;
      medicine.unitsPerPackage = unitsPerPackage;

      updateStockStatus(medicine, state.lowStockThreshold);
    },

    deleteMedicine: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (medicine) => medicine.id !== action.payload
      );

      state.stockBatches = state.stockBatches.filter(
        (batch) => batch.medicineId !== action.payload
      );
    },

    receiveStock: (
      state,
      action: PayloadAction<{
        medicineId: string;
        invoiceId: string;
        baseQuantity: number;
        purchasePrice: number;
        expiryDate: string;
        baseUnit?: string;
        packageUnit?: string;
        unitsPerPackage?: number;
      }>
    ) => {
      const {
        medicineId,
        invoiceId,
        baseQuantity,
        purchasePrice,
        expiryDate,
        baseUnit,
        packageUnit,
        unitsPerPackage,
      } = action.payload;

      const medicine = state.items.find((item) => item.id === medicineId);

      if (
        !medicine ||
        !Number.isInteger(baseQuantity) ||
        baseQuantity <= 0 ||
        !expiryDate
      ) {
        return;
      }

      state.stockBatches.push({
        id: `batch-${Date.now()}-${state.stockBatches.length}`,
        medicineId,
        invoiceId,
        quantity: baseQuantity,
        remainingQuantity: baseQuantity,
        expiryDate,
        purchasePrice,
        baseUnit,
        packageUnit,
        unitsPerPackage,
      });

      medicine.quantity += baseQuantity;
      medicine.purchasePrice = purchasePrice;

      updateStockStatus(medicine, state.lowStockThreshold);
    },

    reverseInvoiceStock: (state, action: PayloadAction<string>) => {
      const invoiceId = action.payload;

      const invoiceBatches = state.stockBatches.filter(
        (batch) => batch.invoiceId === invoiceId
      );

      invoiceBatches.forEach((batch) => {
        const medicine = state.items.find(
          (item) => item.id === batch.medicineId
        );

        if (medicine) {
          medicine.quantity = Math.max(
            0,
            medicine.quantity - batch.remainingQuantity
          );

          updateStockStatus(medicine, state.lowStockThreshold);
        }
      });

      state.stockBatches = state.stockBatches.filter(
        (batch) => batch.invoiceId !== invoiceId
      );
    },

    deductStock: (
      state,
      action: PayloadAction<{
        medicineId: string;
        deductions: StockDeduction[];
      }>
    ) => {
      const { medicineId, deductions } = action.payload;

      const medicine = state.items.find((item) => item.id === medicineId);

      if (!medicine || deductions.length === 0) return;

      const totalQuantity = deductions.reduce(
        (total, deduction) => total + deduction.quantity,
        0
      );

      if (
        !Number.isInteger(totalQuantity) ||
        totalQuantity <= 0 ||
        medicine.quantity < totalQuantity
      ) {
        return;
      }

      const expectedPlan = createStockDeductionPlan(
        state.stockBatches,
        medicineId,
        totalQuantity
      );

      if (!expectedPlan) return;

      const isValidPlan =
        expectedPlan.length === deductions.length &&
        expectedPlan.every((expected, index) => {
          const actual = deductions[index];

          return (
            expected.batchId === actual.batchId &&
            expected.quantity === actual.quantity &&
            expected.expiryDate === actual.expiryDate
          );
        });

      if (!isValidPlan) return;

      deductions.forEach((deduction) => {
        const batch = state.stockBatches.find(
          (item) => item.id === deduction.batchId
        );

        if (batch) {
          batch.remainingQuantity -= deduction.quantity;
        }
      });

      medicine.quantity -= totalQuantity;

      updateStockStatus(medicine, state.lowStockThreshold);
    },

    restoreReturnedStock: (
      state,
      action: PayloadAction<{
        medicineId: string;
        allocations: {
          batchId: string;
          restockedQuantity: number;
        }[];
      }>
    ) => {
      const { medicineId, allocations } = action.payload;

      const medicine = state.items.find((item) => item.id === medicineId);

      if (!medicine || allocations.length === 0) return;

      const seenBatchIds = new Set<string>();

      const validAllocations = allocations.every((allocation) => {
        const { batchId, restockedQuantity } = allocation;

        if (
          !batchId ||
          seenBatchIds.has(batchId) ||
          !Number.isInteger(restockedQuantity) ||
          restockedQuantity <= 0
        ) {
          return false;
        }

        seenBatchIds.add(batchId);

        const batch = state.stockBatches.find(
          (item) => item.id === batchId && item.medicineId === medicineId
        );

        return (
          !!batch &&
          isValidDateOnly(batch.expiryDate) &&
          batch.expiryDate >= getLocalDateString()
        );
      });

      if (!validAllocations) return;

      const totalRestocked = allocations.reduce(
        (total, allocation) => total + allocation.restockedQuantity,
        0
      );

      if (!Number.isInteger(totalRestocked) || totalRestocked <= 0) return;

      allocations.forEach((allocation) => {
        const batch = state.stockBatches.find(
          (item) => item.id === allocation.batchId
        );

        if (batch) {
          batch.remainingQuantity += allocation.restockedQuantity;
        }
      });

      medicine.quantity += totalRestocked;

      updateStockStatus(medicine, state.lowStockThreshold);
    },
  },

  extraReducers: (builder) => {
    builder.addCase(recordStockDisposal, (state, action) => {
      const { medicineId, batchId, quantity } = action.payload;

      const medicine = state.items.find(
        (item) => item.id === medicineId
      );

      const batch = state.stockBatches.find(
        (item) =>
          item.id === batchId &&
          item.medicineId === medicineId
      );

      if (
        !medicine ||
        !batch ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        batch.remainingQuantity < quantity ||
        medicine.quantity < quantity
      ) {
        return;
      }

      batch.remainingQuantity -= quantity;
      medicine.quantity = Math.max(0, medicine.quantity - quantity);

      updateStockStatus(medicine, state.lowStockThreshold);
    });
  },
});

export const {
  addMedicine,
  updateMedicine,
  deleteMedicine,
  receiveStock,
  reverseInvoiceStock,
  updateMedicinePackaging,
  setLowStockThreshold,
  deductStock,
  restoreReturnedStock,
} = medicinesSlice.actions;

export default medicinesSlice.reducer;