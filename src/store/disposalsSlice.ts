import {
    createSlice,
    createAsyncThunk,
    type PayloadAction,
} from "@reduxjs/toolkit";

import type {
    StockDisposal,
    DisposalReason,
} from "../types/disposalTypes";

import { recordStockDisposal } from "./medicinesSlice";
import type { RootState } from "./store";

// ============================================
// Types
// ============================================

type DisposalsState = {
    items: StockDisposal[];
};

type CreateDisposalInput = {
    medicineId: string;
    batchId: string;
    quantity: number;
    reason: DisposalReason;
    notes?: string;
    employeeName: string;
};

// ============================================
// Initial State
// ============================================

const initialState: DisposalsState = {
    items: [],
};

// ============================================
// Create Disposal Thunk
// ============================================

export const createDisposal = createAsyncThunk<
    StockDisposal,
    CreateDisposalInput,
    {
        state: RootState;
        rejectValue: string;
    }
>(
    "disposals/createDisposal",

    (data, { getState, dispatch, rejectWithValue }) => {
        const {
            medicineId,
            batchId,
            quantity,
            reason,
            notes,
            employeeName,
        } = data;

        const { medicines } = getState();

        // Find medicine
        const medicine = medicines.items.find(
            (item) => item.id === medicineId
        );

        if (!medicine) {
            return rejectWithValue("Medicine not found.");
        }

        // Find batch
        const batch = medicines.stockBatches.find(
            (item) =>
                item.id === batchId &&
                item.medicineId === medicineId
        );

        if (!batch) {
            return rejectWithValue("Stock batch not found.");
        }

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity <= 0) {
            return rejectWithValue(
                "Quantity must be a positive whole number."
            );
        }

        if (
            quantity > batch.remainingQuantity ||
            quantity > medicine.quantity
        ) {
            return rejectWithValue(
                "Disposal quantity exceeds available stock."
            );
        }

        // Validate reason
        const validReasons: DisposalReason[] = [
            "expired",
            "damaged",
            "broken",
            "contaminated",
            "recalled",
            "storage-issue",
            "quality-issue",
            "other",
        ];

        if (!validReasons.includes(reason)) {
            return rejectWithValue("Invalid disposal reason.");
        }

        // Require notes for other reason
        if (reason === "other" && !notes?.trim()) {
            return rejectWithValue(
                "Please provide a description for this disposal."
            );
        }

        // Validate employee
        if (!employeeName?.trim()) {
            return rejectWithValue("Employee name is required.");
        }

        // Calculate cost per base unit.
        // Purchase price is stored per package.
        const unitsPerPackage = batch.unitsPerPackage ?? 1;

        if (
            !Number.isInteger(unitsPerPackage) ||
            unitsPerPackage <= 0
        ) {
            return rejectWithValue(
                "Invalid medicine packaging information."
            );
        }

        const costPerBaseUnit =
            batch.purchasePrice / unitsPerPackage;

        const totalCost = costPerBaseUnit * quantity;

        // Create permanent disposal record
        const disposal: StockDisposal = {
            id: crypto.randomUUID(),

            medicineId,
            medicineName: medicine.name,

            batchId,
            invoiceId: batch.invoiceId,

            quantity,

            purchasePrice: costPerBaseUnit,
            totalCost,

            expiryDate: batch.expiryDate,

            reason,
            notes: notes?.trim() || undefined,

            createdAt: new Date().toISOString(),
            employeeName: employeeName.trim(),
        };

        // One shared action updates both slices.
        dispatch(recordStockDisposal(disposal));

        return disposal;
    }
);

// ============================================
// Disposals Slice
// ============================================

const disposalsSlice = createSlice({
    name: "disposals",
    initialState,

    reducers: {
        addDisposal: (
            state,
            action: PayloadAction<StockDisposal>
        ) => {
            const exists = state.items.some(
                (item) => item.id === action.payload.id
            );

            if (exists) return;

            state.items.push(action.payload);
        },
    },

    extraReducers: (builder) => {
        builder.addCase(
            recordStockDisposal,
            (state, action) => {
                const exists = state.items.some(
                    (item) => item.id === action.payload.id
                );

                if (exists) return;

                state.items.push(action.payload);
            }
        );
    },
});

// ============================================
// Exports
// ============================================

export const { addDisposal } = disposalsSlice.actions;

export default disposalsSlice.reducer;