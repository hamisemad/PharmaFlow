import { z } from "zod";

export const purchaseSchema = z.object({
  invoiceNumber: z.string().trim().min(1, "Invoice number is required"),
  supplierId: z.string().min(1, "Please select a supplier"),
  date: z.string().min(1, "Date is required"),
});

export type PurchaseFormData = z.infer<typeof purchaseSchema>;