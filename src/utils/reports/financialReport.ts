import type { Sale } from "../../types/sale";
import type { SaleReturn } from "../../types/saleReturn";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type FinancialReport = {
    totalSales: number;
    totalReturns: number;

    netSales: number;

    costOfGoodsSold: number | null;
    returnedStockCost: number | null;
    netCostOfGoodsSold: number | null;

    grossProfit: number | null;
    grossProfitMargin: number | null;

    cashRefunds: number;
    customerDebtCredits: number;

    totalDiscounts: number;

    missingHistoricalCostUnits: number;
};

// ============================================
// HELPERS
// ============================================

const isValidHistoricalCost = (
    cost: unknown
): cost is number => {
    return (
        typeof cost === "number" &&
        Number.isFinite(cost) &&
        cost >= 0
    );
};

const isValidQuantity = (
    quantity: unknown
): quantity is number => {
    return (
        typeof quantity === "number" &&
        Number.isFinite(quantity) &&
        quantity > 0
    );
};

const getReturnDeductionKey = (
    saleId: string,
    saleItemIndex: number,
    batchId: string
): string => {
    return JSON.stringify([
        saleId,
        saleItemIndex,
        batchId,
    ]);
};

// ============================================
// FINANCIAL CALCULATIONS
// ============================================

export const calculateFinancialReport = (
    sales: Sale[],
    returns: SaleReturn[],
    startDate?: string,
    endDate?: string
): FinancialReport => {
    const filteredSales = sales.filter((sale) =>
        isWithinDateRange(
            sale.createdAt,
            startDate,
            endDate
        )
    );

    const filteredReturns = returns.filter((saleReturn) =>
        isWithinDateRange(
            saleReturn.createdAt,
            startDate,
            endDate
        )
    );

    const salesById = new Map(
        sales.map((sale) => [sale.id, sale])
    );

    let totalSales = 0;
    let totalReturns = 0;

    let cashRefunds = 0;
    let customerDebtCredits = 0;

    let totalDiscounts = 0;

    let costOfGoodsSold = 0;
    let returnedStockCost = 0;

    let missingHistoricalCostUnits = 0;

    // ========================================
    // 1. CALCULATE ORIGINAL COGS
    // ========================================

    filteredSales.forEach((sale) => {
        totalSales += sale.total;

        totalDiscounts +=
            sale.medicineDiscountTotal +
            sale.invoiceDiscountAmount;

        sale.items.forEach((item) => {
            item.batchDeductions.forEach((deduction) => {
                if (
                    !isValidQuantity(deduction.quantity) ||
                    !isValidHistoricalCost(
                        deduction.costPerBaseUnit
                    )
                ) {
                    missingHistoricalCostUnits +=
                        isValidQuantity(deduction.quantity)
                            ? deduction.quantity
                            : 0;

                    return;
                }

                costOfGoodsSold +=
                    deduction.quantity *
                    deduction.costPerBaseUnit;
            });
        });
    });

    // ========================================
    // 2. TRACK CUMULATIVE RESTOCKED QUANTITIES
    // ========================================

    // This includes ALL historical returns, even those
    // outside the selected reporting period.

    const cumulativeRestockedQuantities = new Map<
        string,
        number
    >();

    returns.forEach((saleReturn) => {
        saleReturn.items.forEach((returnedItem) => {
            returnedItem.batchAllocations.forEach(
                (allocation) => {
                    const quantity =
                        allocation.restockedQuantity;

                    if (
                        typeof quantity !== "number" ||
                        !Number.isFinite(quantity) ||
                        quantity <= 0
                    ) {
                        return;
                    }

                    const key = getReturnDeductionKey(
                        saleReturn.saleId,
                        returnedItem.saleItemIndex,
                        allocation.batchId
                    );

                    const existing =
                        cumulativeRestockedQuantities.get(key) ?? 0;

                    cumulativeRestockedQuantities.set(
                        key,
                        existing + quantity
                    );
                }
            );
        });
    });

    // ========================================
    // 3. PROCESS RETURNS IN SELECTED PERIOD
    // ========================================

    filteredReturns.forEach((saleReturn) => {
        totalReturns += saleReturn.totalRefund;

        cashRefunds += saleReturn.cashRefundAmount;
        customerDebtCredits += saleReturn.debtCreditAmount;

        const originalSale = salesById.get(
            saleReturn.saleId
        );

        if (!originalSale) {
            saleReturn.items.forEach((item) => {
                item.batchAllocations.forEach((allocation) => {
                    if (
                        isValidQuantity(
                            allocation.restockedQuantity
                        )
                    ) {
                        missingHistoricalCostUnits +=
                            allocation.restockedQuantity;
                    }
                });
            });

            return;
        }

        saleReturn.items.forEach((returnedItem) => {
            const originalItem =
                originalSale.items[
                    returnedItem.saleItemIndex
                ];

            if (!originalItem) {
                returnedItem.batchAllocations.forEach(
                    (allocation) => {
                        if (
                            isValidQuantity(
                                allocation.restockedQuantity
                            )
                        ) {
                            missingHistoricalCostUnits +=
                                allocation.restockedQuantity;
                        }
                    }
                );

                return;
            }

            returnedItem.batchAllocations.forEach(
                (allocation) => {
                    const restockedQuantity =
                        allocation.restockedQuantity;

                    // Discarded quantities do not reverse COGS.
                    if (
                        !isValidQuantity(restockedQuantity)
                    ) {
                        return;
                    }

                    const originalDeduction =
                        originalItem.batchDeductions.find(
                            (deduction) =>
                                deduction.batchId ===
                                allocation.batchId
                        );

                    if (!originalDeduction) {
                        missingHistoricalCostUnits +=
                            restockedQuantity;

                        return;
                    }

                    const key = getReturnDeductionKey(
                        saleReturn.saleId,
                        returnedItem.saleItemIndex,
                        allocation.batchId
                    );

                    const cumulativeReturned =
                        cumulativeRestockedQuantities.get(key) ?? 0;

                    // Reject the entire deduction if historical
                    // return quantities exceed the original sale.
                    if (
                        !isValidQuantity(
                            originalDeduction.quantity
                        ) ||
                        cumulativeReturned >
                            originalDeduction.quantity ||
                        !isValidHistoricalCost(
                            originalDeduction.costPerBaseUnit
                        )
                    ) {
                        missingHistoricalCostUnits +=
                            restockedQuantity;

                        return;
                    }

                    returnedStockCost +=
                        restockedQuantity *
                        originalDeduction.costPerBaseUnit;
                }
            );
        });
    });

    // ========================================
    // 4. CALCULATE NET FINANCIAL VALUES
    // ========================================

    const netSales = roundMoney(
        totalSales - totalReturns
    );

    const roundedCostOfGoodsSold =
        roundMoney(costOfGoodsSold);

    const roundedReturnedStockCost =
        roundMoney(returnedStockCost);

    const netCostOfGoodsSold = roundMoney(
        costOfGoodsSold - returnedStockCost
    );

    const hasCompleteCostHistory =
        missingHistoricalCostUnits === 0;

    const grossProfit = hasCompleteCostHistory
        ? roundMoney(
            netSales - netCostOfGoodsSold
        )
        : null;

    const grossProfitMargin =
        grossProfit !== null && netSales > 0
            ? roundMoney(
                (grossProfit / netSales) * 100
            )
            : null;

    // ========================================
    // 5. RETURN REPORT
    // ========================================

    return {
        totalSales: roundMoney(totalSales),
        totalReturns: roundMoney(totalReturns),

        netSales,

        costOfGoodsSold: hasCompleteCostHistory
            ? roundedCostOfGoodsSold
            : null,

        returnedStockCost: hasCompleteCostHistory
            ? roundedReturnedStockCost
            : null,

        netCostOfGoodsSold: hasCompleteCostHistory
            ? netCostOfGoodsSold
            : null,

        grossProfit,
        grossProfitMargin,

        cashRefunds: roundMoney(cashRefunds),
        customerDebtCredits: roundMoney(
            customerDebtCredits
        ),

        totalDiscounts: roundMoney(totalDiscounts),

        missingHistoricalCostUnits,
    };
};