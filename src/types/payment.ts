export type PaymentMethod = "cash" | "electronic" | "non-cash";

export type Payment = {
  id: string;
  amount: number;
  method: PaymentMethod;
  source: "sale" | "customer-payment" | "return-refund";
  reference?: string;
  saleId?: string;
  invoiceNumber?: string;
  customerId?: string;
  customerName?: string;
  returnId?: string;
  returnNumber?: string;
  shiftId: string;
  employeeName: string;
  createdAt: string;
};