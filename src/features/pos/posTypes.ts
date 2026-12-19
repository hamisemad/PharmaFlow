export type CartLine = {
  id: string;
  medicineId: string;
  medicineName: string;
  sellingUnit: "package" | "base";
  unitLabel: string;
  quantity: number;
  unitPrice: number;
  baseUnitsPerItem: number;
  discountPercentage?: number;
};

export type CustomerOption = {
  id: string;
  name: string;
  phone?: string;
};

export type PaymentType = "cash" | "electronic" | "partial";