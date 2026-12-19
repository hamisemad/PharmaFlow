export type PurchaseItemForm = {
  medicineId: string;
  medicineName: string;
  searchQuery: string;

  packageQuantity: string;
  purchasePrice: string;
  discount: string;
  expiryDate: string;

  baseUnit: string;
  packageUnit: string;
  unitsPerPackage: number;
};