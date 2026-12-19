import type { AppDispatch, RootState } from "./store";

import type { SaleReturn, SaleReturnItem } from "../types/saleReturn";

import { addReturn } from "./returnsSlice";
import { restoreReturnedStock } from "./medicinesSlice";
import { addDisposal } from "./disposalsSlice";
import { addPayment } from "./paymentsSlice";
import { addTransaction } from "./customersTransactionsSlice";
import { recordCashRefund } from "./shiftsSlice";

import {
    allocateReturnToOriginalBatches,
    calculateReturnRefundAmount,
    getRemainingReturnableQuantity,
    toCents,
    fromCents,
} from "../utils/returnCalculations";
import type { DisposalReason } from "../types/disposalTypes";

// ----------------------------------
// Types
// ----------------------------------

type ReturnItemDraft = {
    saleItemIndex: number;
    quantity: number;
    restockedBaseQuantity: number;
};

type ProcessSaleReturnPayload = {
    saleId: string;
    items: ReturnItemDraft[];
    reason: string;
};

// ----------------------------------
// Helpers
// ----------------------------------

const isValidQuantity = (value: number) =>
    Number.isInteger(value) && value > 0;

const getOpenShift = (shifts: RootState["shifts"]["items"]) =>
    shifts.find((shift) => shift.status === "open");

const calculateCustomerBalance = (
    customerId: string,
    transactions: RootState["customerTransactions"]["items"]
) =>
    transactions
        .filter((transaction) => transaction.customerId === customerId)
        .reduce((balance, transaction) => {
            if (transaction.type === "credit-sale") {
                return balance + transaction.amount;
            }

            if (
                transaction.type === "payment" ||
                transaction.type === "return-credit"
            ) {
                return balance - transaction.amount;
            }

            return balance;
        }, 0);

const createReturnNumber = (returns: SaleReturn[]) => {
    const existingNumbers = new Set(
        returns.map((saleReturn) => saleReturn.returnNumber)
    );

    let number = returns.length + 1;
    let returnNumber = `RET-${String(number).padStart(6, "0")}`;

    while (existingNumbers.has(returnNumber)) {
        number++;

        returnNumber = `RET-${String(number).padStart(6, "0")}`;
    }

    return returnNumber;
};

const applyRestockQuantity = (
    allocations: NonNullable<
        ReturnType<typeof allocateReturnToOriginalBatches>
    >,
    restockedBaseQuantity: number
) => {
    let remainingToRestock = restockedBaseQuantity;

    return allocations.map((allocation) => {
        const allocatedQuantity =
            allocation.restockedQuantity + allocation.disposedQuantity;

        const restockedQuantity = Math.min(
            allocatedQuantity,
            remainingToRestock
        );

        remainingToRestock -= restockedQuantity;

        return {
            ...allocation,
            restockedQuantity,
            disposedQuantity: allocatedQuantity - restockedQuantity,
        };
    });
};

// ----------------------------------
// Process Sale Return
// ----------------------------------

export const processSaleReturn =
    (payload: ProcessSaleReturnPayload) =>
        (dispatch: AppDispatch, getState: () => RootState) => {
            const state = getState();

            const sale = state.sales.items.find(
                (item) => item.id === payload.saleId
            );

            if (!sale) {
                throw new Error("Original sale was not found.");
            }

            const activeShift = getOpenShift(state.shifts.items);

            if (!activeShift) {
                throw new Error("An open shift is required to process a return.");
            }

            if (!payload.reason.trim()) {
                throw new Error("Please provide a return reason.");
            }

            if (!payload.items.length) {
                throw new Error("Select at least one item to return.");
            }

            // ----------------------------------
            // Validate request
            // ----------------------------------

            const selectedIndexes = new Set<number>();

            for (const draft of payload.items) {
                if (selectedIndexes.has(draft.saleItemIndex)) {
                    throw new Error("An item cannot appear more than once.");
                }

                selectedIndexes.add(draft.saleItemIndex);

                if (
                    !Number.isInteger(draft.saleItemIndex) ||
                    draft.saleItemIndex < 0 ||
                    draft.saleItemIndex >= sale.items.length
                ) {
                    throw new Error("Invalid sale item.");
                }

                if (!isValidQuantity(draft.quantity)) {
                    throw new Error("Return quantities must be positive whole numbers.");
                }

                if (
                    !Number.isInteger(draft.restockedBaseQuantity) ||
                    draft.restockedBaseQuantity < 0
                ) {
                    throw new Error("Invalid restock quantity.");
                }
            }

            // ----------------------------------
            // Calculate return items
            // ----------------------------------

            const preparedItems: SaleReturnItem[] = [];
            let totalRefundCents = 0;

            for (const draft of payload.items) {
                const saleItem = sale.items[draft.saleItemIndex];

                if (
                    !Number.isInteger(saleItem.baseUnitsPerItem) ||
                    saleItem.baseUnitsPerItem <= 0
                ) {
                    throw new Error(
                        `Invalid unit configuration for ${saleItem.medicineName}.`
                    );
                }

                const remainingQuantity = getRemainingReturnableQuantity(
                    sale,
                    draft.saleItemIndex,
                    state.returns.items
                );

                if (draft.quantity > remainingQuantity) {
                    throw new Error(
                        `Only ${remainingQuantity} ${saleItem.unitLabel} can still be returned for ${saleItem.medicineName}.`
                    );
                }

                const baseQuantity =
                    draft.quantity * saleItem.baseUnitsPerItem;

                if (draft.restockedBaseQuantity > baseQuantity) {
                    throw new Error(
                        `Restocked quantity cannot exceed the returned quantity for ${saleItem.medicineName}.`
                    );
                }

                const originalAllocations = allocateReturnToOriginalBatches(
                    sale.id,
                    draft.saleItemIndex,
                    saleItem,
                    baseQuantity,
                    state.returns.items
                );

                if (!originalAllocations) {
                    throw new Error(
                        `Could not allocate the returned quantity to its original batches for ${saleItem.medicineName}.`
                    );
                }

                const batchAllocations = applyRestockQuantity(
                    originalAllocations,
                    draft.restockedBaseQuantity
                );

                const refundAmount = calculateReturnRefundAmount(
                    sale,
                    draft.saleItemIndex,
                    draft.quantity,
                    state.returns.items
                );

                if (
                    refundAmount === null ||
                    !Number.isFinite(refundAmount) ||
                    refundAmount < 0
                ) {
                    throw new Error(
                        `Invalid refund amount for ${saleItem.medicineName}.`
                    );
                }

                totalRefundCents += toCents(refundAmount);

                preparedItems.push({
                    saleItemIndex: draft.saleItemIndex,
                    medicineId: saleItem.medicineId,
                    medicineName: saleItem.medicineName,
                    sellingUnit: saleItem.sellingUnit,
                    unitLabel: saleItem.unitLabel,
                    quantity: draft.quantity,
                    baseQuantity,
                    unitPrice: saleItem.unitPrice,
                    refundAmount,
                    batchAllocations,
                });
            }

            const totalRefund = fromCents(totalRefundCents);

            // ----------------------------------
            // Validate original batches and costs
            // ----------------------------------

            for (const item of preparedItems) {
                const saleItem = sale.items[item.saleItemIndex];

                for (const allocation of item.batchAllocations) {
                    const batch = state.medicines.stockBatches.find(
                        (stockBatch) => stockBatch.id === allocation.batchId
                    );

                    if (!batch || batch.medicineId !== item.medicineId) {
                        throw new Error(
                            `Original stock batch was not found for ${item.medicineName}.`
                        );
                    }

                    const originalDeduction = saleItem.batchDeductions.find(
                        (deduction) => deduction.batchId === allocation.batchId
                    );

                    if (!originalDeduction) {
                        throw new Error(
                            `Invalid original batch allocation for ${item.medicineName}.`
                        );
                    }

                    const allocatedQuantity =
                        allocation.restockedQuantity +
                        allocation.disposedQuantity;

                    if (
                        !Number.isInteger(allocatedQuantity) ||
                        allocatedQuantity <= 0 ||
                        allocatedQuantity > originalDeduction.quantity
                    ) {
                        throw new Error(
                            `Invalid returned batch quantity for ${item.medicineName}.`
                        );
                    }

                    if (
                        allocation.restockedQuantity > 0 &&
                        batch.expiryDate < new Date().toISOString().slice(0, 10)
                    ) {
                        throw new Error(
                            `Expired stock from ${item.medicineName} cannot be restocked.`
                        );
                    }

                    // Validate historical disposal cost.
                    if (allocation.disposedQuantity > 0) {
                        if (
                            !Number.isFinite(originalDeduction.costPerBaseUnit) ||
                            originalDeduction.costPerBaseUnit < 0
                        ) {
                            throw new Error(
                                `Invalid historical purchase cost for ${item.medicineName}.`
                            );
                        }
                    }
                }
            }

            // ----------------------------------
            // Calculate customer debt adjustment
            // ----------------------------------

            let debtCreditAmount = 0;

            if (sale.customerId) {
                const customerBalance = calculateCustomerBalance(
                    sale.customerId,
                    state.customerTransactions.items
                );

                debtCreditAmount = Math.min(
                    totalRefund,
                    Math.max(0, customerBalance)
                );
            }

            const cashRefundAmount = fromCents(
                toCents(totalRefund) - toCents(debtCreditAmount)
            );

            // ----------------------------------
            // Create return record
            // ----------------------------------

            const returnId = `return-${Date.now()}`;

            const returnNumber = createReturnNumber(
                state.returns.items
            );

            const createdAt = new Date().toISOString();

            const saleReturn: SaleReturn = {
                id: returnId,
                returnNumber,
                saleId: sale.id,
                invoiceNumber: sale.invoiceNumber,
                customerId: sale.customerId,
                customerName: sale.customerName,
                items: preparedItems,
                totalRefund,
                debtCreditAmount,
                cashRefundAmount,
                shiftId: activeShift.id,
                employeeName: activeShift.employeeName,
                reason: payload.reason.trim(),
                createdAt,
            };

            // ----------------------------------
            // Apply inventory changes
            // ----------------------------------

            for (const item of preparedItems) {
                const restockAllocations = item.batchAllocations
                    .filter((allocation) => allocation.restockedQuantity > 0)
                    .map((allocation) => ({
                        batchId: allocation.batchId,
                        restockedQuantity: allocation.restockedQuantity,
                    }));

                if (restockAllocations.length > 0) {
                    dispatch(
                        restoreReturnedStock({
                            medicineId: item.medicineId,
                            allocations: restockAllocations,
                        })
                    );
                }
            }

            // ----------------------------------
            // Record disposed returned quantities
            // ----------------------------------

            for (const item of preparedItems) {
                const saleItem = sale.items[item.saleItemIndex];

                for (const allocation of item.batchAllocations) {
                    if (allocation.disposedQuantity <= 0) continue;

                    const batch = state.medicines.stockBatches.find(
                        (stockBatch) =>
                            stockBatch.id === allocation.batchId &&
                            stockBatch.medicineId === item.medicineId
                    );

                    if (!batch) {
                        throw new Error(
                            `Original stock batch was not found for ${item.medicineName}.`
                        );
                    }

                    const originalDeduction = saleItem.batchDeductions.find(
                        (deduction) => deduction.batchId === allocation.batchId
                    );

                    if (!originalDeduction) {
                        throw new Error(
                            `Original batch cost was not found for ${item.medicineName}.`
                        );
                    }

                    // Use the historical purchase cost saved at sale time.
                    const costPerBaseUnit =
                        originalDeduction.costPerBaseUnit;

                    const totalCost =
                        costPerBaseUnit * allocation.disposedQuantity;

                    dispatch(
                        addDisposal({
                            id: crypto.randomUUID(),

                            medicineId: item.medicineId,
                            medicineName: item.medicineName,

                            batchId: batch.id,
                            invoiceId: batch.invoiceId,

                            quantity: allocation.disposedQuantity,

                            purchasePrice: costPerBaseUnit,
                            totalCost,

                            expiryDate: batch.expiryDate,

                            reason: payload.reason.trim() as DisposalReason,
                            notes: `Returned through ${returnNumber}. Return reason: ${payload.reason.trim()}`,

                            createdAt,
                            employeeName: activeShift.employeeName,
                        })
                    );
                }
            }

            // ----------------------------------
            // Apply customer debt adjustment
            // ----------------------------------

            if (sale.customerId && debtCreditAmount > 0) {
                dispatch(
                    addTransaction({
                        id: `transaction-${Date.now()}-return`,
                        customerId: sale.customerId,
                        type: "return-credit",
                        amount: debtCreditAmount,
                        description: `Return ${returnNumber} - Invoice ${sale.invoiceNumber}`,
                        invoiceId: sale.id,
                        createdAt,
                    })
                );
            }

            // ----------------------------------
            // Record cash refund
            // ----------------------------------

            if (cashRefundAmount > 0) {
                dispatch(
                    addPayment({
                        id: `payment-${Date.now()}-return`,
                        amount: cashRefundAmount,
                        method: "cash",
                        source: "return-refund",
                        saleId: sale.id,
                        invoiceNumber: sale.invoiceNumber,
                        customerId: sale.customerId ?? undefined,
                        customerName: sale.customerName ?? undefined,
                        returnId,
                        returnNumber,
                        shiftId: activeShift.id,
                        employeeName: activeShift.employeeName,
                        createdAt,
                    })
                );

                dispatch(
                    recordCashRefund({
                        shiftId: activeShift.id,
                        amount: cashRefundAmount,
                    })
                );
            }

            // ----------------------------------
            // Save return
            // ----------------------------------

            dispatch(addReturn(saleReturn));

            return saleReturn;
        };