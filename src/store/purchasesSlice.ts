import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PurchaseInvoice } from "../types/purchase";

type PurchasesState = {
  items: PurchaseInvoice[];
};

const initialState: PurchasesState = {
  items: [],
};

const purchasesSlice = createSlice({
  name: "purchases",
  initialState,

  reducers: {
    addPurchase: (
      state,
      action: PayloadAction<PurchaseInvoice>
    ) => {
      state.items.push(action.payload);
    },

    updatePurchase: (
      state,
      action: PayloadAction<PurchaseInvoice>
    ) => {
      const index = state.items.findIndex(
        (invoice) => invoice.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deletePurchase: (
      state,
      action: PayloadAction<string>
    ) => {
      state.items = state.items.filter(
        (invoice) => invoice.id !== action.payload
      );
    },
  },
});

export const { addPurchase, updatePurchase, deletePurchase } =
  purchasesSlice.actions;

export default purchasesSlice.reducer;
