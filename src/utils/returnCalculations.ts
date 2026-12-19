import type { Sale, SaleItem } from "../types/sale";
import type {
    SaleReturn,
    ReturnBatchAllocation,
} from "../types/saleReturn";

// Calculate how many selling units have already been returned.
export const getReturnedQuantity = (
    saleId: string,
    saleItemIndex: number,
    returns: SaleReturn[]
): number => {
    return returns
        .filter((saleReturn) => saleReturn.saleId === saleId)
        .reduce((total, saleReturn) => {
            const returnedQuantity = saleReturn.items
                .filter((item) => item.saleItemIndex === saleItemIndex)
                .reduce((sum, item) => sum + item.quantity, 0);

            return total + returnedQuantity;
        }, 0);
};

// Calculate how many selling units can still be returned.
export const getRemainingReturnableQuantity = (
    sale: Sale,
    saleItemIndex: number,
    returns: SaleReturn[]
): number => {
    const saleItem = sale.items[saleItemIndex];

    if (!saleItem) return 0;

    const alreadyReturned = getReturnedQuantity(
        sale.id,
        saleItemIndex,
        returns
    );

    return Math.max(0, saleItem.quantity - alreadyReturned);
};

// Calculate how many base units have already been allocated
// from a particular original batch.
const getPreviouslyAllocatedFromBatch = (
    saleId: string,
    saleItemIndex: number,
    batchId: string,
    returns: SaleReturn[]
): number => {
    return returns
        .filter((saleReturn) => saleReturn.saleId === saleId)
        .reduce((total, saleReturn) => {
            const itemAllocations = saleReturn.items
                .filter((item) => item.saleItemIndex === saleItemIndex)
                .flatMap((item) => item.batchAllocations);

            const batchQuantity = itemAllocations
                .filter((allocation) => allocation.batchId === batchId)
                .reduce(
                    (sum, allocation) =>
                        sum +
                        allocation.restockedQuantity +
                        allocation.disposedQuantity,
                    0
                );

            return total + batchQuantity;
        }, 0);
};

// Allocate returned base units to their original batches.
export const allocateReturnToOriginalBatches = (
    saleId: string,
    saleItemIndex: number,
    saleItem: SaleItem,
    baseQuantity: number,
    returns: SaleReturn[]
): ReturnBatchAllocation[] | null => {
    if (
        !Number.isInteger(baseQuantity) ||
        baseQuantity <= 0
    ) {
        return null;
    }

    const allocations: ReturnBatchAllocation[] = [];
    let remainingQuantity = baseQuantity;

    for (const deduction of saleItem.batchDeductions) {
        if (remainingQuantity === 0) break;

        const previouslyAllocated = getPreviouslyAllocatedFromBatch(
            saleId,
            saleItemIndex,
            deduction.batchId,
            returns
        );

        const availableQuantity =
            deduction.quantity - previouslyAllocated;

        if (availableQuantity <= 0) continue;

        const quantityToAllocate = Math.min(
            availableQuantity,
            remainingQuantity
        );

        allocations.push({
            batchId: deduction.batchId,
            expiryDate: deduction.expiryDate,
            restockedQuantity: quantityToAllocate,
            disposedQuantity: 0,
        });

        remainingQuantity -= quantityToAllocate;
    }

    if (remainingQuantity > 0) return null;

    return allocations;
};

// Calculate the remaining returnable quantity in base units.
export const getRemainingReturnableBaseQuantity = (
    sale: Sale,
    saleItemIndex: number,
    returns: SaleReturn[]
): number => {
    const saleItem = sale.items[saleItemIndex];

    if (!saleItem) return 0;

    const remainingSellingQuantity = getRemainingReturnableQuantity(
        sale,
        saleItemIndex,
        returns
    );

    return remainingSellingQuantity * saleItem.baseUnitsPerItem;
};

// Convert money to integer cents to avoid floating-point
// rounding errors during calculations.
export const toCents = (amount: number) =>
    Math.round((amount + Number.EPSILON) * 100);

export const fromCents = (cents: number) => cents / 100;

// Distribute the invoice discount proportionally across
// sale items while ensuring the allocated amounts add up
// to the exact invoice discount.
const getInvoiceDiscountAllocations = (
    sale: Sale
): number[] | null => {
    const itemTotals = sale.items.map((item) =>
        toCents(item.totalAfterDiscount)
    );

    if (
        itemTotals.some(
            (amount) => !Number.isSafeInteger(amount) || amount < 0
        )
    ) {
        return null;
    }

    const totalAfterMedicineDiscount = itemTotals.reduce(
        (total, amount) => total + amount,
        0
    );

    const invoiceDiscount = toCents(sale.invoiceDiscountAmount);

    if (
        !Number.isSafeInteger(invoiceDiscount) ||
        invoiceDiscount < 0 ||
        invoiceDiscount > totalAfterMedicineDiscount
    ) {
        return null;
    }

    if (totalAfterMedicineDiscount === 0) {
        return invoiceDiscount === 0
            ? itemTotals.map(() => 0)
            : null;
    }

    const allocations = itemTotals.map((itemTotal) => {
        const exactShare =
            (invoiceDiscount * itemTotal) /
            totalAfterMedicineDiscount;

        return {
            cents: Math.floor(exactShare),
            remainder: exactShare - Math.floor(exactShare),
        };
    });

    const allocatedCents = allocations.reduce(
        (total, allocation) => total + allocation.cents,
        0
    );

    let remainingCents = invoiceDiscount - allocatedCents;

    // Distribute leftover cents to the items with the
    // largest fractional remainders.
    const sortedIndexes = allocations
        .map((allocation, index) => ({
            index,
            remainder: allocation.remainder,
        }))
        .sort((a, b) => b.remainder - a.remainder);

    for (const entry of sortedIndexes) {
        if (remainingCents <= 0) break;

        allocations[entry.index].cents += 1;
        remainingCents -= 1;
    }

    return allocations.map((allocation) => allocation.cents);
};

// Calculate the final refundable value of an original
// sale item after both discount levels.
const getFinalSaleItemValue = (
    sale: Sale,
    saleItemIndex: number
): number | null => {
    const saleItem = sale.items[saleItemIndex];

    if (!saleItem) return null;

    const allocations = getInvoiceDiscountAllocations(sale);

    if (!allocations) return null;

    const itemValue = toCents(saleItem.totalAfterDiscount);
    const invoiceDiscount = allocations[saleItemIndex];

    return itemValue - invoiceDiscount;
};

// Calculate the refund for a new partial or complete return.
export const calculateReturnRefundAmount = (
    sale: Sale,
    saleItemIndex: number,
    returnQuantity: number,
    returns: SaleReturn[]
): number | null => {
    const saleItem = sale.items[saleItemIndex];

    if (
        !saleItem ||
        !Number.isInteger(returnQuantity) ||
        returnQuantity <= 0 ||
        !Number.isInteger(saleItem.quantity) ||
        saleItem.quantity <= 0
    ) {
        return null;
    }

    const remainingQuantity = getRemainingReturnableQuantity(
        sale,
        saleItemIndex,
        returns
    );

    if (returnQuantity > remainingQuantity) {
        return null;
    }

    const finalItemValue = getFinalSaleItemValue(
        sale,
        saleItemIndex
    );

    if (finalItemValue === null) return null;

    const previouslyReturnedQuantity = getReturnedQuantity(
        sale.id,
        saleItemIndex,
        returns
    );

    const previouslyRefundedCents = returns
        .filter((saleReturn) => saleReturn.saleId === sale.id)
        .flatMap((saleReturn) => saleReturn.items)
        .filter((item) => item.saleItemIndex === saleItemIndex)
        .reduce(
            (total, item) => total + toCents(item.refundAmount),
            0
        );

    const cumulativeReturnedQuantity =
        previouslyReturnedQuantity + returnQuantity;

    // Calculate the cumulative amount the customer is
    // entitled to receive, rounded to the nearest cent.
    const cumulativeRefundCents = Math.round(
        (finalItemValue * cumulativeReturnedQuantity) /
        saleItem.quantity
    );

    const currentRefundCents =
        cumulativeRefundCents - previouslyRefundedCents;

    if (
        currentRefundCents < 0 ||
        !Number.isSafeInteger(currentRefundCents)
    ) {
        return null;
    }

    return fromCents(currentRefundCents);
};

export type SaleReturnStatus =
    | "none"
    | "partial"
    | "full";

// Determine the return status of an invoice.
export const getSaleReturnStatus = (
    sale: Sale,
    returns: SaleReturn[]
): SaleReturnStatus => {
    const returnedQuantities = sale.items.map((_, index) =>
        getReturnedQuantity(sale.id, index, returns)
    );

    const totalSoldQuantity = sale.items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalReturnedQuantity = returnedQuantities.reduce(
        (total, quantity) => total + quantity,
        0
    );

    if (totalReturnedQuantity === 0) return "none";

    if (totalReturnedQuantity >= totalSoldQuantity) return "full";

    return "partial";
};