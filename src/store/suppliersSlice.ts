import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Supplier } from "../types/supplier";

type SuppliersState = {
  items: Supplier[];
};

const initialState: SuppliersState = {
  items: [],
};

const suppliersSlice = createSlice({
  name: "suppliers",
  initialState,

  reducers: {
    addSupplier: (state, action: PayloadAction<Supplier>) => {
      state.items.push(action.payload);
    },

    updateSupplier: (state, action: PayloadAction<Supplier>) => {
      const index = state.items.findIndex(
        (supplier) => supplier.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },

    deleteSupplier: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (supplier) => supplier.id !== action.payload
      );
    },
  },
});

export const {
  addSupplier,
  updateSupplier,
  deleteSupplier,
} = suppliersSlice.actions;

export default suppliersSlice.reducer;