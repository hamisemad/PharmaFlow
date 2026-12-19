import type { Payment } from "../../types/payment";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type MonthlyCashFlow = {
    month: string;
    cashIn: number;
    cashOut: number;
    netCashFlow: number;
};

export type CashFlowReport = {
    transactionCount: number;

    cashSales: number;
    customerCollections: number;
    cashRefunds: number;

    totalCashIn: number;
    totalCashOut: number;

    netCashFlow: number;

    monthlyCashFlow: MonthlyCashFlow[];
};

// ============================================
// CASH FLOW CALCULATIONS
// ============================================

export const calculateCashFlowReport = (
    payments: Payment[],
    startDate?: string,
    endDate?: string
): CashFlowReport => {
    const filteredPayments = payments.filter((payment) =>
        isWithinDateRange(
            payment.createdAt,
            startDate,
            endDate
        )
    );

    let cashSales = 0;
    let customerCollections = 0;
    let cashRefunds = 0;

    const monthlyMap = new Map<string, MonthlyCashFlow>();

    // ========================================
    // 1. PROCESS CASH TRANSACTIONS
    // ========================================

    filteredPayments.forEach((payment) => {
        // Ignore invalid amounts.
        if (
            !Number.isFinite(payment.amount) ||
            payment.amount < 0
        ) {
            return;
        }

        const amount = payment.amount;

        const month = payment.createdAt.slice(0, 7);

        let cashIn = 0;
        let cashOut = 0;

        switch (payment.source) {
            case "sale":
                cashSales += amount;
                cashIn = amount;
                break;

            case "customer-collection":
                customerCollections += amount;
                cashIn = amount;
                break;

            case "return-refund":
                cashRefunds += amount;
                cashOut = amount;
                break;
        }

        // ====================================
        // 2. MONTHLY CASH FLOW
        // ====================================

        const existingMonth = monthlyMap.get(month);

        if (existingMonth) {
            existingMonth.cashIn += cashIn;
            existingMonth.cashOut += cashOut;
            existingMonth.netCashFlow += cashIn - cashOut;
        } else {
            monthlyMap.set(month, {
                month,
                cashIn,
                cashOut,
                netCashFlow: cashIn - cashOut,
            });
        }
    });

    // ========================================
    // 3. TOTAL CASH MOVEMENT
    // ========================================

    const totalCashIn =
        cashSales + customerCollections;

    const totalCashOut = cashRefunds;

    const netCashFlow =
        totalCashIn - totalCashOut;

    // ========================================
    // 4. FORMAT MONTHLY RESULTS
    // ========================================

    const monthlyCashFlow = Array.from(
        monthlyMap.values()
    )
        .map((month) => ({
            ...month,
            cashIn: roundMoney(month.cashIn),
            cashOut: roundMoney(month.cashOut),
            netCashFlow: roundMoney(month.netCashFlow),
        }))
        .sort(
            (a, b) => a.month.localeCompare(b.month)
        );

    // ========================================
    // 5. RETURN REPORT
    // ========================================

    return {
        transactionCount: filteredPayments.length,

        cashSales: roundMoney(cashSales),
        customerCollections: roundMoney(customerCollections),
        cashRefunds: roundMoney(cashRefunds),

        totalCashIn: roundMoney(totalCashIn),
        totalCashOut: roundMoney(totalCashOut),

        netCashFlow: roundMoney(netCashFlow),

        monthlyCashFlow,
    };
};