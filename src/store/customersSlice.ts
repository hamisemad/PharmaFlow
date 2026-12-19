import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { Customer } from "../types/customer";

type CustomersState = {
  items: Customer[];
};

const initialState: CustomersState = {
  items: [],
};

const customersSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {
    addCustomer: (state, action: PayloadAction<Customer>) => {
      state.items.push(action.payload);
    },

    updateCustomer: (state, action: PayloadAction<Customer>) => {
      const index = state.items.findIndex(
        (customer) => customer.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },

    deleteCustomer: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (customer) => customer.id !== action.payload
      );
    },
  },
});

export const {
  addCustomer,
  updateCustomer,
  deleteCustomer,
} = customersSlice.actions;

export default customersSlice.reducer;