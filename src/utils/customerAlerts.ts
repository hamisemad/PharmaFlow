import type { Customer } from "../types/customer";
import type { CustomerTransaction } from "../types/customerTransaction";

export type CustomerAlertStatus =
  | "Payment Due Soon"
  | "Payment Overdue";

export type CustomerAlert = {
  id: string;
  customerId: string;
  customer: string;
  message: string;
  status: CustomerAlertStatus;
  priority: number;
};

const PAYMENT_WARNING_DAYS = 7;

const getDateValue = (dateString: string): number | null => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) return null;

  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
};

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

      if (transaction.type === "payment") {
        return balance - transaction.amount;
      }

      return balance;
    }, 0);
};

export const getCustomerAlerts = (
  customers: Customer[],
  transactions: CustomerTransaction[],
  currentDate = new Date()
): CustomerAlert[] => {
  const today = Date.UTC(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate()
  );

  const alerts: CustomerAlert[] = [];

  customers.forEach((customer) => {
    const customerTransactions = transactions.filter(
      (transaction) => transaction.customerId === customer.id
    );

    const balance = calculateCustomerBalance(
      customer.id,
      transactions
    );

    // No outstanding debt = no payment alert.
    if (balance <= 0) return;

    const creditSales = customerTransactions.filter(
      (transaction) => transaction.type === "credit-sale"
    );

    if (creditSales.length === 0) return;

    // The payment deadline is based on the first credit sale.
    const firstCreditSale = creditSales.reduce(
      (earliest, transaction) =>
        transaction.createdAt < earliest.createdAt
          ? transaction
          : earliest
    );

    const saleDate = getDateValue(firstCreditSale.createdAt);

    if (saleDate === null) return;

    const deadline = saleDate +
      customer.paymentPeriodDays * 24 * 60 * 60 * 1000;

    const daysUntilDeadline = Math.round(
      (deadline - today) / (24 * 60 * 60 * 1000)
    );

    if (daysUntilDeadline < 0) {
      alerts.push({
        id: `${customer.id}-payment-overdue`,
        customerId: customer.id,
        customer: customer.name,
        message: `Outstanding balance: ${balance.toLocaleString()} EGP. Payment was due ${Math.abs(daysUntilDeadline)} days ago.`,
        status: "Payment Overdue",
        priority: 1,
      });
    } else if (daysUntilDeadline <= PAYMENT_WARNING_DAYS) {
      alerts.push({
        id: `${customer.id}-payment-due-soon`,
        customerId: customer.id,
        customer: customer.name,
        message: `Outstanding balance: ${balance.toLocaleString()} EGP. Payment is due in ${daysUntilDeadline} days.`,
        status: "Payment Due Soon",
        priority: 2,
      });
    }
  });

  return alerts.sort((a, b) => a.priority - b.priority);
};

