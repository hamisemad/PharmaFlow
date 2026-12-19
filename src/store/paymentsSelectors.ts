import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./store";

// ================================
// Base Selectors
// ================================

const selectPayments = (state: RootState) =>
    state.payments.items;

const selectShifts = (state: RootState) =>
    state.shifts.items;

const selectCustomerTransactions = (state: RootState) =>
    state.customerTransactions.items;

const roundMoney = (amount: number) =>
    Number(amount.toFixed(2));


// ================================
// Payment Summary
// ================================

export const selectPaymentSummary = createSelector(
    [selectPayments],
    (payments) => {
        const totalReceived = payments
            .filter((payment) => payment.source !== "return-refund")
            .reduce((total, payment) => total + payment.amount, 0);

        const cashTotal = payments
            .filter(
                (payment) =>
                    payment.method === "cash" &&
                    payment.source !== "return-refund"
            )
            .reduce((total, payment) => total + payment.amount, 0);

        const electronicTotal = payments
            .filter(
                (payment) =>
                    payment.method === "electronic" &&
                    payment.source !== "return-refund"
            )
            .reduce((total, payment) => total + payment.amount, 0);

        const salesPayments = payments
            .filter((payment) => payment.source === "sale")
            .reduce((total, payment) => total + payment.amount, 0);

        const customerCollections = payments
            .filter((payment) => payment.source === "customer-payment")
            .reduce((total, payment) => total + payment.amount, 0);

        return {
            totalReceived: roundMoney(totalReceived),
            cashTotal: roundMoney(cashTotal),
            electronicTotal: roundMoney(electronicTotal),
            salesPayments: roundMoney(salesPayments),
            customerCollections: roundMoney(customerCollections),
            transactionCount: payments.length,
        };
    }
);


// ================================
// Shift Cash & Electronic Reconciliation
// ================================

export const selectShiftReconciliationById = (
    shiftId: string,
    actualCountedCash?: number
) =>
    createSelector(
        [selectShifts, selectPayments],
        (shifts, payments) => {
            const shift = shifts.find((item) => item.id === shiftId);

            if (!shift) {
                return null;
            }

            const shiftPayments = payments.filter(
                (payment) => payment.shiftId === shiftId
            );

            // Only physical cash movements affect expected drawer cash.
            const cashIn = shiftPayments
                .filter(
                    (payment) =>
                        payment.method === "cash" &&
                        payment.source !== "return-refund"
                )
                .reduce((total, payment) => total + payment.amount, 0);

            const cashRefunds = shiftPayments
                .filter(
                    (payment) =>
                        payment.method === "cash" &&
                        payment.source === "return-refund"
                )
                .reduce((total, payment) => total + payment.amount, 0);

            // Electronic sales/payments are tracked separately and never added to drawer cash.
            const electronicSales = shiftPayments
                .filter(
                    (payment) =>
                        payment.method === "electronic" &&
                        payment.source !== "return-refund"
                )
                .reduce((total, payment) => total + payment.amount, 0);

            const expectedDrawerCash = roundMoney(
                shift.openingCash + cashIn - cashRefunds
            );

            const countedCash =
                typeof actualCountedCash === "number" &&
                Number.isFinite(actualCountedCash)
                    ? actualCountedCash
                    : shift.closingCash;

            const cashVariance =
                typeof countedCash === "number" &&
                Number.isFinite(countedCash)
                    ? roundMoney(countedCash - expectedDrawerCash)
                    : null;

            return {
                shiftId: shift.id,
                openingCash: roundMoney(shift.openingCash),
                cashIn: roundMoney(cashIn),
                cashRefunds: roundMoney(cashRefunds),
                electronicSales: roundMoney(electronicSales),
                expectedDrawerCash,
                countedCash:
                    typeof countedCash === "number" &&
                    Number.isFinite(countedCash)
                        ? roundMoney(countedCash)
                        : null,
                cashVariance,
            };
        }
    );


// ================================
// Customer Debt Summary
// ================================

export const selectCustomerDebtSummary = createSelector(
    [selectCustomerTransactions],
    (transactions) => {
        const customerBalances = new Map<string, number>();

        transactions.forEach((transaction) => {
            const currentBalance =
                customerBalances.get(transaction.customerId) ?? 0;

            const updatedBalance =
                transaction.type === "credit-sale"
                    ? currentBalance + transaction.amount
                    : currentBalance - transaction.amount;

            customerBalances.set(
                transaction.customerId,
                updatedBalance
            );
        });

        let totalOutstandingDebt = 0;
        let customersWithOutstandingBalance = 0;

        customerBalances.forEach((balance) => {
            if (balance > 0) {
                totalOutstandingDebt += balance;
                customersWithOutstandingBalance++;
            }
        });

        return {
            totalOutstandingDebt: roundMoney(totalOutstandingDebt),
            customersWithOutstandingBalance,
        };
    }
);