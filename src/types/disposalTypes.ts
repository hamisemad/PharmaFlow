export type DisposalReason =
  | "expired"
  | "damaged"
  | "broken"
  | "contaminated"
  | "recalled"
  | "storage-issue"
  | "quality-issue"
  | "other";

export type StockDisposal = {
  id: string;

  medicineId: string;
  medicineName: string;

  batchId: string;
  invoiceId: string;

  quantity: number;

  purchasePrice: number;
  totalCost: number;

  expiryDate: string;

  reason: DisposalReason;
  notes?: string;

  createdAt: string;
  employeeName: string;
};