import type { AppDispatch, RootState } from "./store";
import type { PurchaseInvoice } from "../types/purchase";

import {
    addPurchase,
    updatePurchase,
    deletePurchase,
} from "./purchasesSlice";

import {
    receiveStock,
    reverseInvoiceStock,
} from "./medicinesSlice";

const validateInvoiceMedicines = (
    invoice: PurchaseInvoice,
    state: RootState
) => {

    const suppliers = state.suppliers.items;

    const supplierExists = suppliers.some(
        (supplier) => supplier.id === invoice.supplierId
    );

    if (!supplierExists || !invoice.supplierName.trim()) {
        throw new Error(
            "Please select a valid supplier for this invoice."
        );
    }

    const medicines = state.medicines.items;

    invoice.items.forEach((item) => {
        const medicine = medicines.find(
            (med) => med.id === item.medicineId
        );

        if (!medicine) {
            throw new Error(
                "One or more medicines in this invoice no longer exist."
            );
        }

        if (
            !Number.isInteger(item.packageQuantity) ||
            item.packageQuantity <= 0 ||
            !Number.isInteger(item.unitsPerPackage) ||
            item.unitsPerPackage <= 0 ||
            item.baseQuantity !==
            item.packageQuantity * item.unitsPerPackage
        ) {
            throw new Error(
                "One or more invoice items have invalid quantities."
            );
        }

        if (
            !item.baseUnit ||
            !item.packageUnit
        ) {
            throw new Error(
                "One or more medicines have incomplete packaging information."
            );
        }
    });
};

const applyInvoiceStock = (
    invoice: PurchaseInvoice,
    dispatch: AppDispatch
) => {
    invoice.items.forEach((item) => {
        dispatch(
            receiveStock({
                medicineId: item.medicineId,
                invoiceId: invoice.id,
                baseQuantity: item.baseQuantity,
                purchasePrice:
                item.purchasePrice * (1 - item.discount / 100),
                expiryDate: item.expiryDate,
                baseUnit: item.baseUnit,
                packageUnit: item.packageUnit,
                unitsPerPackage: item.unitsPerPackage,
            })
        );
    });
};

// Create a new purchase invoice.
export const savePurchaseInvoice =
    (invoice: PurchaseInvoice) =>
        (dispatch: AppDispatch, getState: () => RootState) => {
            validateInvoiceMedicines(invoice, getState());

            dispatch(addPurchase(invoice));
            applyInvoiceStock(invoice, dispatch);
        };

// Edit an existing purchase invoice.
export const updatePurchaseInvoice =
    (updatedInvoice: PurchaseInvoice) =>
        (dispatch: AppDispatch, getState: () => RootState) => {
            const existingInvoice = getState().purchases.items.find(
                (invoice) => invoice.id === updatedInvoice.id
            );

            if (!existingInvoice) {
                throw new Error("Purchase invoice not found.");
            }

            validateInvoiceMedicines(updatedInvoice, getState());

            const invoiceBatches = getState().medicines.stockBatches.filter(
                (batch) => batch.invoiceId === updatedInvoice.id
            );

            const hasConsumedStock = invoiceBatches.some(
                (batch) => batch.remainingQuantity !== batch.quantity
            );

            if (hasConsumedStock) {
                throw new Error(
                    "This invoice cannot be edited because some of its stock has already been used."
                );
            }

            dispatch(reverseInvoiceStock(updatedInvoice.id));

            applyInvoiceStock(updatedInvoice, dispatch);

            dispatch(updatePurchase(updatedInvoice));
        };

// Delete a purchase invoice.
export const deletePurchaseInvoice =
    (invoiceId: string) =>
        (dispatch: AppDispatch, getState: () => RootState) => {
            const existingInvoice = getState().purchases.items.find(
                (invoice) => invoice.id === invoiceId
            );

            if (!existingInvoice) {
                throw new Error("Purchase invoice not found.");
            }

            const invoiceBatches = getState().medicines.stockBatches.filter(
                (batch) => batch.invoiceId === invoiceId
            );

            const hasConsumedStock = invoiceBatches.some(
                (batch) => batch.remainingQuantity !== batch.quantity
            );

            if (hasConsumedStock) {
                throw new Error(
                    "This invoice cannot be deleted because some of its stock has already been used."
                );
            }

            dispatch(reverseInvoiceStock(invoiceId));
            dispatch(deletePurchase(invoiceId));
        };