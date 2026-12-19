export type PaymentType = "cash" | "electronic" | "partial";

export type SaleBatchDeduction = {
  batchId: string;
  quantity: number; // Deducted in base units
  expiryDate: string;
  costPerBaseUnit: number; // Historical cost per base unit at the time of sale
};

export type SaleItem = {
  medicineId: string;
  medicineName: string;
  sellingUnit: "package" | "base";
  unitLabel: string;
  quantity: number;
  unitPrice: number;
  baseUnitsPerItem: number;
  discountPercentage: number;
  discountAmount: number;
  subtotal: number;
  totalAfterDiscount: number;
  batchDeductions: SaleBatchDeduction[];
};

export type Sale = {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  shiftId: string;
  employeeName: string;
  customerId: string | null;
  customerName: string | null;
  items: SaleItem[];
  subtotal: number;
  medicineDiscountTotal: number;
  invoiceDiscountPercentage: number;
  invoiceDiscountAmount: number;
  total: number;
  paymentType: PaymentType;
  paymentReference?: string;
  amountReceived: number;
  remainingBalance: number;
};