import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Payment } from "../types/payment";

type PaymentsState = {
    items: Payment[];
};

const initialState: PaymentsState = {
    items: [],
};

const paymentsSlice = createSlice({
    name: "payments",
    initialState,

    reducers: {
        addPayment: (state, action: PayloadAction<Payment>) => {
            state.items.push(action.payload);
        },
    },
});

export const { addPayment } = paymentsSlice.actions;

export default paymentsSlice.reducer;