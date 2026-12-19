import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Shift } from "../types/shift";

type ShiftsState = {
    items: Shift[];
};

type CustomerPaymentPayload = {
    shiftId: string;
    amount: number;
    paymentType: "cash" | "non-cash";
};

type CashRefundPayload = {
    shiftId: string;
    amount: number;
};

type ElectronicSalePayload = {
    shiftId: string;
    amount: number;
};

const initialState: ShiftsState = {
    items: [],
};

const shiftsSlice = createSlice({
    name: "shifts",
    initialState,

    reducers: {
        startShift: (
            state,
            action: PayloadAction<{
                shiftType: Shift["shiftType"];
                employeeName: string;
                openingCash: number;
            }>
        ) => {
            const activeShift = state.items.find(
                (shift) => shift.status === "open"
            );

            if (activeShift) return;

            const { shiftType, employeeName, openingCash } =
                action.payload;

            if (
                !employeeName.trim() ||
                !Number.isFinite(openingCash) ||
                openingCash < 0
            ) {
                return;
            }

            const newShift: Shift = {
                id: `shift-${Date.now()}`,
                shiftType,
                employeeName: employeeName.trim(),
                startTime: new Date().toISOString(),
                openingCash,
                cashSales: 0,
                electronicSales: 0,
                cashCustomerPayments: 0,
                cashRefunds: 0,
                nonCashCustomerPayments: 0,
                status: "open",
            };

            state.items.push(newShift);
        },

        closeShift: (
            state,
            action: PayloadAction<number>
        ) => {
            const closingCash = action.payload;

            const activeShift = state.items.find(
                (shift) => shift.status === "open"
            );

            if (
                !activeShift ||
                !Number.isFinite(closingCash) ||
                closingCash < 0
            ) {
                return;
            }

            // Electronic payments go to wallet/bank, not the physical cash drawer.
            const expectedClosingCash =
                activeShift.openingCash +
                activeShift.cashSales +
                activeShift.cashCustomerPayments -
                activeShift.cashRefunds;

            const cashDifference =
                closingCash - expectedClosingCash;

            activeShift.endTime = new Date().toISOString();
            activeShift.closingCash = closingCash;
            activeShift.expectedClosingCash = expectedClosingCash;
            activeShift.cashDifference = cashDifference;
            activeShift.status = "closed";
        },

        recordCashSale: (
            state,
            action: PayloadAction<{
                shiftId: string;
                amount: number;
            }>
        ) => {
            const { shiftId, amount } = action.payload;

            const shift = state.items.find(
                (item) =>
                    item.id === shiftId &&
                    item.status === "open"
            );

            if (
                !shift ||
                !Number.isFinite(amount) ||
                amount < 0
            ) {
                return;
            }

            shift.cashSales += amount;
        },

        recordElectronicSale: (
            state,
            action: PayloadAction<ElectronicSalePayload>
        ) => {
            const { shiftId, amount } = action.payload;

            const shift = state.items.find(
                (item) =>
                    item.id === shiftId &&
                    item.status === "open"
            );

            if (
                !shift ||
                !Number.isFinite(amount) ||
                amount < 0
            ) {
                return;
            }

            shift.electronicSales = (shift.electronicSales ?? 0) + amount;
        },

        recordCustomerPayment: (
            state,
            action: PayloadAction<CustomerPaymentPayload>
        ) => {
            const { shiftId, amount, paymentType } =
                action.payload;

            const shift = state.items.find(
                (item) =>
                    item.id === shiftId &&
                    item.status === "open"
            );

            if (
                !shift ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {
                return;
            }

            if (paymentType === "cash") {
                shift.cashCustomerPayments += amount;
            } else {
                shift.nonCashCustomerPayments += amount;
            }
        },

        recordCashRefund: (
            state,
            action: PayloadAction<CashRefundPayload>
        ) => {
            const { shiftId, amount } = action.payload;

            const shift = state.items.find(
                (item) =>
                    item.id === shiftId &&
                    item.status === "open"
            );

            if (
                !shift ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {
                return;
            }

            shift.cashRefunds += amount;
        },
    },
});

export const {
    startShift,
    closeShift,
    recordCashSale,
    recordElectronicSale,
    recordCustomerPayment,
    recordCashRefund,
} = shiftsSlice.actions;

export default shiftsSlice.reducer;