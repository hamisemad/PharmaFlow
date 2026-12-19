import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SaleReturn } from "../types/saleReturn";

type ReturnsState = {
    items: SaleReturn[];
};

const initialState: ReturnsState = {
    items: [],
};

const returnsSlice = createSlice({
    name: "returns",
    initialState,

    reducers: {
        addReturn: (state, action: PayloadAction<SaleReturn>) => {
            const alreadyExists = state.items.some(
                (saleReturn) =>
                    saleReturn.id === action.payload.id ||
                    saleReturn.returnNumber === action.payload.returnNumber
            );

            if (alreadyExists) return;

            state.items.unshift(action.payload);
        },
    },
});

export const { addReturn } = returnsSlice.actions;

export default returnsSlice.reducer;