export type CustomerTransactionType =
    | "credit-sale"
    | "payment"
    | "return-credit";

export type CustomerTransaction = {
    id: string;
    customerId: string;
    type: CustomerTransactionType;
    amount: number;
    description: string;
    invoiceId?: string;
    createdAt: string;
};