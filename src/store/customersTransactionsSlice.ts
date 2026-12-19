import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CustomerTransaction } from "../types/customerTransaction";

type CustomerTransactionsState = {
    items: CustomerTransaction[];
};

const initialState: CustomerTransactionsState = {
    items: [],
};

const customerTransactionsSlice = createSlice({
    name: "customerTransactions",
    initialState,
    reducers: {
        addTransaction: (state, action: PayloadAction<CustomerTransaction>) => {
            state.items.push(action.payload);
        },

        deleteTransaction: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter(
                (transaction) => transaction.id !== action.payload
            );
        },
    },
});

export const { addTransaction, deleteTransaction } =
    customerTransactionsSlice.actions;

export default customerTransactionsSlice.reducer;