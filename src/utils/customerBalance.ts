import type { CustomerTransaction } from "../types/customerTransaction";

export const calculateCustomerBalance = (
    customerId: string,
    transactions: CustomerTransaction[]
): number => {
    return transactions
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
};