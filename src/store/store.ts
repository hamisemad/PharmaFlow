import { configureStore } from "@reduxjs/toolkit";
import medicinesReducer from "./medicinesSlice"; //imports the medicines slice reducer from the medicinesSlice.ts file.
import purchasesReducer from "./purchasesSlice"; //imports the purchases slice reducer from the purchasesSlice.ts file.
import suppliersReducer from "./suppliersSlice";
import customersReducer from "./customersSlice";
import customerTransactionsReducer from "./customersTransactionsSlice";
import shiftsReducer from "./shiftsSlice"; //imports the shifts slice reducer from the shiftsSlice.ts file.
import salesReducer from "./salesSlice"; //imports the sales slice reducer from the salesSlice.ts file.
import paymentsReducer from "./paymentsSlice";
import notificationsReducer from "./notificationsSlice"; //imports the notifications slice reducer from the notificationsSlice.ts file.
import returnsReducer from "./returnsSlice"; //imports the returns slice reducer from the returnsSlice.ts file.
import disposalsReducer from "./disposalsSlice"; //imports the disposals slice reducer from the disposalsSlice.ts file.

export const store = configureStore({
    //initializes state management for the entire application.
    reducer: {
        medicines: medicinesReducer,
        purchases: purchasesReducer,
        suppliers: suppliersReducer,
        customers: customersReducer,
        customerTransactions: customerTransactionsReducer,
        shifts: shiftsReducer, //adds the shifts slice reducer to the store's reducer configuration.
        sales: salesReducer, //adds the sales slice reducer to the store's reducer configuration.
        payments: paymentsReducer, //adds the payments slice reducer to the store's reducer configuration.
        notifications: notificationsReducer, //adds the notifications slice reducer to the store's reducer configuration.
        returns: returnsReducer, //adds the returns slice reducer to the store's reducer configuration.
        disposals: disposalsReducer, //adds the disposals slice reducer to the store's reducer configuration.
    },
    //Defines the state slice reducers for the store.
});

export type RootState = ReturnType<typeof store.getState>; //gets the type signature of the store's state getter function.
//Defines and exports a TypeScript type representing the complete shape of the global Redux state

export type AppDispatch = typeof store.dispatch;
//Defines and exports a custom TypeScript type for dispatching actions.




