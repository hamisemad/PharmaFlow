export type StockStatus =
  | "in-stock"
  | "low-stock"
  | "out-of-stock";

export type ExpiryStatus =
  | "normal"
  | "expiring-soon"
  | "expired";

// Pharmaceutical information

export type IngredientStrength = {
  name: string;

  // Amount of active ingredient
  strength?: number;

  strengthUnit?: "mcg" | "mg" | "g" | "IU" | "%";

  // Used for concentrations, e.g. 250 mg per 5 mL
  perAmount?: number;

  perUnit?: "mL" | "g";
};

export type DosageForm =
  | "tablet"
  | "capsule"
  | "syrup"
  | "suspension"
  | "drops"
  | "solution"
  | "injection"
  | "cream"
  | "ointment"
  | "gel"
  | "suppository"
  | "inhaler"
  | "powder"
  | "other";

export type AdministrationRoute =
  | "oral"
  | "topical"
  | "intravenous"
  | "intramuscular"
  | "subcutaneous"
  | "ophthalmic"
  | "otic"
  | "nasal"
  | "inhalation"
  | "rectal"
  | "other";

export type ReleaseType =
  | "immediate-release"
  | "extended-release"
  | "delayed-release"
  | "enteric-coated"
  | "not-applicable";

// Medicine

export type Medicine = {
  id: string;
  name: string;
  barcode: string;
  category: string;

  // Existing ingredient names (kept for compatibility)
  activeIngredients: string[];

  // New structured pharmaceutical information
  ingredientDetails?: IngredientStrength[];
  dosageForm?: DosageForm;
  route?: AdministrationRoute;
  releaseType?: ReleaseType;

  manufacturer: string;

  // Packaging configuration
  // Example: Box contains 3 strips
  baseUnit?: string;
  packageUnit?: string;
  unitsPerPackage?: number;

  // Stock is stored in base units
  quantity: number;

  // Prices are entered for the full package
  purchasePrice: number;
  sellingPrice: number;

  expiryDate: string;
  stockStatus: StockStatus;
  expiryStatus: ExpiryStatus;
};

// Stock batches

export type StockBatch = {
  id: string;
  medicineId: string;
  invoiceId: string;
  quantity: number;
  remainingQuantity: number;
  expiryDate: string;
  purchasePrice: number;

  // Packaging snapshot for this batch
  baseUnit?: string;
  packageUnit?: string;
  unitsPerPackage?: number;
};