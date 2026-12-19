import type { CustomerTransaction } from "../../types/customerTransaction";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type CustomerDebtSummary = {
    customerId: string;

    creditSales: number;
    payments: number;
    returnCredits: number;

    outstandingBalance: number;
};

export type CustomerDebtReport = {
    totalOutstandingDebt: number;

    customersWithDebt: number;

    periodCreditSales: number;
    periodPayments: number;
    periodReturnCredits: number;

    periodDebtChange: number;

    customerBalances: CustomerDebtSummary[];
};

// ============================================
// CUSTOMER DEBT CALCULATIONS
// ============================================

export const calculateCustomerDebtReport = (
    transactions: CustomerTransaction[],
    startDate?: string,
    endDate?: string
): CustomerDebtReport => {
    const customerMap = new Map<
        string,
        CustomerDebtSummary
    >();

    let periodCreditSales = 0;
    let periodPayments = 0;
    let periodReturnCredits = 0;

    // ========================================
    // 1. PROCESS ALL HISTORICAL TRANSACTIONS
    // ========================================

    transactions.forEach((transaction) => {
        if (
            !Number.isFinite(transaction.amount) ||
            transaction.amount < 0
        ) {
            return;
        }

        const amount = transaction.amount;

        let customer = customerMap.get(
            transaction.customerId
        );

        if (!customer) {
            customer = {
                customerId: transaction.customerId,
                creditSales: 0,
                payments: 0,
                returnCredits: 0,
                outstandingBalance: 0,
            };

            customerMap.set(
                transaction.customerId,
                customer
            );
        }

        // ====================================
        // 2. UPDATE CUSTOMER BALANCE
        // ====================================

        switch (transaction.type) {
            case "credit-sale":
                customer.creditSales += amount;
                break;

            case "payment":
                customer.payments += amount;
                break;

            case "return-credit":
                customer.returnCredits += amount;
                break;
        }

        // ====================================
        // 3. PERIOD TRANSACTION TOTALS
        // ====================================

        if (
            !isWithinDateRange(
                transaction.createdAt,
                startDate,
                endDate
            )
        ) {
            return;
        }

        switch (transaction.type) {
            case "credit-sale":
                periodCreditSales += amount;
                break;

            case "payment":
                periodPayments += amount;
                break;

            case "return-credit":
                periodReturnCredits += amount;
                break;
        }
    });

    // ========================================
    // 4. CALCULATE CURRENT CUSTOMER BALANCES
    // ========================================

    const customerBalances = Array.from(
        customerMap.values()
    )
        .map((customer) => ({
            ...customer,

            outstandingBalance: roundMoney(
                customer.creditSales -
                customer.payments -
                customer.returnCredits
            ),

            creditSales: roundMoney(customer.creditSales),
            payments: roundMoney(customer.payments),
            returnCredits: roundMoney(customer.returnCredits),
        }))
        .filter(
            (customer) => customer.outstandingBalance > 0
        )
        .sort(
            (a, b) =>
                b.outstandingBalance - a.outstandingBalance
        );

    // ========================================
    // 5. CALCULATE TOTAL DEBT
    // ========================================

    const totalOutstandingDebt = customerBalances.reduce(
        (total, customer) =>
            total + customer.outstandingBalance,
        0
    );

    const periodDebtChange =
        periodCreditSales -
        periodPayments -
        periodReturnCredits;

    // ========================================
    // 6. RETURN REPORT
    // ========================================

    return {
        totalOutstandingDebt: roundMoney(
            totalOutstandingDebt
        ),

        customersWithDebt: customerBalances.length,

        periodCreditSales: roundMoney(periodCreditSales),
        periodPayments: roundMoney(periodPayments),
        periodReturnCredits: roundMoney(periodReturnCredits),

        periodDebtChange: roundMoney(periodDebtChange),

        customerBalances,
    };
};