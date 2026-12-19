import type { AppDispatch, RootState } from "./store";
import { addSale } from "./salesSlice";
import {
    createStockDeductionPlan,
    deductStock,
    type StockDeduction,
} from "./medicinesSlice";
import { addTransaction } from "./customersTransactionsSlice";
import {
    recordCashSale,
    recordElectronicSale,
} from "./shiftsSlice";

import type {
    Sale,
    SaleItem,
    SaleBatchDeduction,
} from "../types/sale";
import type { CustomerTransaction } from "../types/customerTransaction";
import { addPayment } from "./paymentsSlice";

// Batch deductions are generated here, not by POSPage.
type SaleItemDraft = Omit<SaleItem, "batchDeductions">;

type SaleDraft = Omit<Sale, "items" | "employeeName" | "customerName"> & {
    items: SaleItemDraft[];
};

const roundMoney = (amount: number) =>
    Number(amount.toFixed(2));

const isMoneyValid = (amount: number) =>
    Number.isFinite(amount) && amount >= 0;

const createTransactionId = () =>
    `transaction-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 9)}`;

const createPaymentId = () =>
    `payment-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const completeSale =
    (draft: SaleDraft) =>
        (dispatch: AppDispatch, getState: () => RootState): Sale | null => {
            const state = getState();

            // 1. Validate the active shift.
            const activeShift = state.shifts.items.find(
                (shift) => shift.status === "open"
            );

            if (
                !activeShift ||
                activeShift.id !== draft.shiftId ||
                draft.items.length === 0
            ) {
                return null;
            }

            // 2. Validate the invoice's monetary values.
            if (
                !isMoneyValid(draft.subtotal) ||
                !isMoneyValid(draft.medicineDiscountTotal) ||
                !isMoneyValid(draft.invoiceDiscountAmount) ||
                !isMoneyValid(draft.total) ||
                !isMoneyValid(draft.amountReceived) ||
                !isMoneyValid(draft.remainingBalance) ||
                !Number.isFinite(draft.invoiceDiscountPercentage) ||
                draft.invoiceDiscountPercentage < 0 ||
                draft.invoiceDiscountPercentage > 100 ||
                draft.total <= 0
            ) {
                return null;
            }

            // 3. Verify the invoice calculations.
            let calculatedSubtotal = 0;
            let calculatedMedicineDiscount = 0;
            let calculatedAfterMedicineDiscounts = 0;

            for (const item of draft.items) {
                if (
                    !Number.isInteger(item.quantity) ||
                    item.quantity <= 0 ||
                    !Number.isInteger(item.baseUnitsPerItem) ||
                    item.baseUnitsPerItem <= 0 ||
                    !isMoneyValid(item.unitPrice) ||
                    !Number.isFinite(item.discountPercentage) ||
                    item.discountPercentage < 0 ||
                    item.discountPercentage > 100
                ) {
                    return null;
                }

                const expectedSubtotal = roundMoney(
                    item.quantity * item.unitPrice
                );

                const expectedDiscount = roundMoney(
                    expectedSubtotal * item.discountPercentage / 100
                );

                const expectedTotal = roundMoney(
                    expectedSubtotal - expectedDiscount
                );

                if (
                    Math.abs(item.subtotal - expectedSubtotal) > 0.01 ||
                    Math.abs(item.discountAmount - expectedDiscount) > 0.01 ||
                    Math.abs(item.totalAfterDiscount - expectedTotal) > 0.01
                ) {
                    return null;
                }

                calculatedSubtotal += expectedSubtotal;
                calculatedMedicineDiscount += expectedDiscount;
                calculatedAfterMedicineDiscounts += expectedTotal;
            }

            calculatedSubtotal = roundMoney(calculatedSubtotal);
            calculatedMedicineDiscount = roundMoney(
                calculatedMedicineDiscount
            );
            calculatedAfterMedicineDiscounts = roundMoney(
                calculatedAfterMedicineDiscounts
            );

            const expectedInvoiceDiscount = roundMoney(
                calculatedAfterMedicineDiscounts *
                draft.invoiceDiscountPercentage / 100
            );

            const expectedTotal = roundMoney(
                calculatedAfterMedicineDiscounts - expectedInvoiceDiscount
            );

            if (
                Math.abs(draft.subtotal - calculatedSubtotal) > 0.01 ||
                Math.abs(
                    draft.medicineDiscountTotal - calculatedMedicineDiscount
                ) > 0.01 ||
                Math.abs(
                    draft.invoiceDiscountAmount - expectedInvoiceDiscount
                ) > 0.01 ||
                Math.abs(draft.total - expectedTotal) > 0.01
            ) {
                return null;
            }

            // 4. Validate payment.
            if (draft.amountReceived > draft.total) {
                return null;
            }

            const expectedRemainingBalance = roundMoney(
                draft.total - draft.amountReceived
            );

            if (
                Math.abs(
                    draft.remainingBalance - expectedRemainingBalance
                ) > 0.01
            ) {
                return null;
            }

            if (
                (draft.paymentType === "cash" ||
                    draft.paymentType === "electronic") &&
                expectedRemainingBalance !== 0
            ) {
                return null;
            }

            if (
                draft.paymentType === "partial" &&
                !draft.customerId
            ) {
                return null;
            }

            // 5. Validate the customer and credit limit.
            const customer = draft.customerId
                ? state.customers.items.find(
                    (item) => item.id === draft.customerId
                )
                : undefined;

            if (draft.customerId && !customer) {
                return null;
            }

            if (draft.paymentType === "partial" && customer) {
                const currentBalance = state.customerTransactions.items
                    .filter(
                        (transaction) =>
                            transaction.customerId === customer.id
                    )
                    .reduce(
                        (balance, transaction) =>
                            balance +
                            (transaction.type === "credit-sale"
                                ? transaction.amount
                                : -transaction.amount),
                        0
                    );

                const newBalance =
                    currentBalance + expectedRemainingBalance;

                if (newBalance > customer.creditLimit) {
                    return null;
                }
            }

            // 6. Prevent duplicate invoices.
            const invoiceAlreadyExists = state.sales.items.some(
                (sale) =>
                    sale.id === draft.id ||
                    sale.invoiceNumber === draft.invoiceNumber
            );

            if (invoiceAlreadyExists) {
                return null;
            }

            // 7. Prepare FEFO deductions without changing Redux state.
            // A virtual copy lets us handle repeated medicine lines safely.
            const virtualBatches = state.medicines.stockBatches.map(
                (batch) => ({ ...batch })
            );

            const virtualMedicineQuantities = new Map(
                state.medicines.items.map((medicine) => [
                    medicine.id,
                    medicine.quantity,
                ])
            );

            const completedItems: SaleItem[] = [];

            for (const item of draft.items) {
                const medicine = state.medicines.items.find(
                    (entry) => entry.id === item.medicineId
                );

                if (!medicine) {
                    return null;
                }

                const requiredBaseQuantity =
                    item.quantity * item.baseUnitsPerItem;

                const remainingMedicineQuantity =
                    virtualMedicineQuantities.get(item.medicineId) ?? 0;

                if (remainingMedicineQuantity < requiredBaseQuantity) {
                    return null;
                }

                const deductions = createStockDeductionPlan(
                    virtualBatches,
                    item.medicineId,
                    requiredBaseQuantity
                );

                if (!deductions) {
                    return null;
                }

                // 8. Attach historical cost to every batch deduction.
                const batchDeductions: SaleBatchDeduction[] = [];

                for (const deduction of deductions) {
                    const originalBatch = state.medicines.stockBatches.find(
                        (batch) => batch.id === deduction.batchId
                    );

                    if (!originalBatch) {
                        return null;
                    }

                    const unitsPerPackage =
                        originalBatch.unitsPerPackage;

                    const purchasePrice =
                        originalBatch.purchasePrice;

                    if (
                        typeof unitsPerPackage !== "number" ||
                        !Number.isInteger(unitsPerPackage) ||
                        unitsPerPackage <= 0 ||
                        typeof purchasePrice !== "number" ||
                        !Number.isFinite(purchasePrice) ||
                        purchasePrice < 0
                    ) {
                        return null;
                    }

                    const costPerBaseUnit =
                        purchasePrice / unitsPerPackage;

                    if (!Number.isFinite(costPerBaseUnit)) {
                        return null;
                    }

                    batchDeductions.push({
                        ...deduction,
                        costPerBaseUnit,
                    });
                }

                // Reserve these batches in the virtual copy.
                deductions.forEach((deduction: StockDeduction) => {
                    const batch = virtualBatches.find(
                        (entry) => entry.id === deduction.batchId
                    );

                    if (batch) {
                        batch.remainingQuantity -= deduction.quantity;
                    }
                });

                virtualMedicineQuantities.set(
                    item.medicineId,
                    remainingMedicineQuantity - requiredBaseQuantity
                );

                completedItems.push({
                    ...item,
                    batchDeductions,
                });
            }

            // 9. Build the final immutable invoice snapshot.
            const completedSale: Sale = {
                ...draft,
                paymentReference:
                    draft.paymentType === "electronic"
                        ? draft.paymentReference?.trim() || undefined
                        : undefined,
                employeeName: activeShift.employeeName,
                customerName: customer?.name ?? null,
                items: completedItems,
            };

            // All validation is complete.
            // Now apply the transaction's Redux updates.

            // Deduct stock.
            completedItems.forEach((item) => {
                dispatch(
                    deductStock({
                        medicineId: item.medicineId,
                        deductions: item.batchDeductions,
                    })
                );
            });

            // Save the invoice.
            dispatch(addSale(completedSale));

            // Record the money actually received.
            if (draft.amountReceived > 0) {
                dispatch(
                    addPayment({
                        id: createPaymentId(),
                        amount: draft.amountReceived,
                        method:
                            draft.paymentType === "electronic"
                                ? "electronic"
                                : "cash",
                        source: "sale",

                        saleId: completedSale.id,
                        invoiceNumber: completedSale.invoiceNumber,

                        ...(customer && {
                            customerId: customer.id,
                            customerName: customer.name,
                        }),

                        shiftId: activeShift.id,
                        employeeName: activeShift.employeeName,
                        createdAt: draft.createdAt,
                    })
                );
            }

            // Record customer debt and payment for partial invoices.
            if (draft.paymentType === "partial" && customer) {
                const creditSale: CustomerTransaction = {
                    id: createTransactionId(),
                    customerId: customer.id,
                    type: "credit-sale",
                    amount: draft.total,
                    description: `Invoice ${draft.invoiceNumber}`,
                    invoiceId: draft.id,
                    createdAt: draft.createdAt,
                };

                dispatch(addTransaction(creditSale));

                if (draft.amountReceived > 0) {
                    const payment: CustomerTransaction = {
                        id: createTransactionId(),
                        customerId: customer.id,
                        type: "payment",
                        amount: draft.amountReceived,
                        description: `Payment for invoice ${draft.invoiceNumber}`,
                        invoiceId: draft.id,
                        createdAt: draft.createdAt,
                    };

                    dispatch(addTransaction(payment));
                }
            }

            // Record shift totals separately for cash drawer vs. electronic transfers.
            if (draft.paymentType === "electronic") {
                dispatch(
                    recordElectronicSale({
                        shiftId: activeShift.id,
                        amount: draft.amountReceived,
                    })
                );
            } else {
                dispatch(
                    recordCashSale({
                        shiftId: activeShift.id,
                        amount: draft.amountReceived,
                    })
                );
            }

            return completedSale;
        };