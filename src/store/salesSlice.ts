import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Sale } from "../types/sale";

type SalesState = {
  items: Sale[];
};

const initialState: SalesState = {
  items: [],
};

const salesSlice = createSlice({
  name: "sales",
  initialState,
  reducers: {
    addSale: (state, action: PayloadAction<Sale>) => {
      // Prevent accidentally adding the same invoice twice
      const alreadyExists = state.items.some(
        (sale) =>
          sale.id === action.payload.id ||
          sale.invoiceNumber === action.payload.invoiceNumber
      );

      if (alreadyExists) return;

      state.items.unshift(action.payload);
    },
  },
});

export const { addSale } = salesSlice.actions;

export default salesSlice.reducer;