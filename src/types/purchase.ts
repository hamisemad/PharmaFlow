export type PurchaseItem = {
  id: string;
  medicineId: string;

  // Quantity purchased, expressed in packages
  packageQuantity: number;

  // Packaging snapshot at the time of purchase
  baseUnit: string;
  packageUnit: string;
  unitsPerPackage: number;

  // Converted inventory quantity
  baseQuantity: number;

  // Price per package
  purchasePrice: number;

  discount: number;
  expiryDate: string;
};

export type PurchaseInvoice = {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  date: string;
  items: PurchaseItem[];
};