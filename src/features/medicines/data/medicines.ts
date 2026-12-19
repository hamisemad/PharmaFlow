import type { Medicine } from "../../../types/medicine";

const baseMedicines: Medicine[] = [
  {
    id: "med-001",
    name: "Panadol Extra",
    barcode: "6223001234567",
    category: "Pain Relief",
    activeIngredients: ["Paracetamol", "Caffeine"],
    manufacturer: "Unknown",

    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 1,

    quantity: 43,
    purchasePrice: 35,
    sellingPrice: 45,
    expiryDate: "2027-08-15",
    stockStatus: "in-stock",
    expiryStatus: "normal",
  },
  {
    id: "med-002",
    name: "Augmentin 1g",
    barcode: "6223007654321",
    category: "Antibiotic",
    activeIngredients: ["Amoxicillin", "Clavulanic acid"],
    manufacturer: "Unknown",

    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 1,

    quantity: 3,
    purchasePrice: 100,
    sellingPrice: 120,
    expiryDate: "2026-08-25",
    stockStatus: "low-stock",
    expiryStatus: "expiring-soon",
  },
  {
    id: "med-003",
    name: "Brufen 600",
    barcode: "6223009876543",
    category: "Pain Relief",
    activeIngredients: ["Ibuprofen"],
    manufacturer: "Unknown",

    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 1,

    quantity: 3,
    purchasePrice: 42,
    sellingPrice: 55,
    expiryDate: "2026-07-20",
    stockStatus: "in-stock",
    expiryStatus: "expired",
  },
  {
    id: "med-004",
    name: "Vitamin D3",
    barcode: "6223002468135",
    category: "Vitamins",
    activeIngredients: ["Cholecalciferol"],
    manufacturer: "Unknown",

    baseUnit: "Bottle",
    packageUnit: "Bottle",
    unitsPerPackage: 1,

    quantity: 28,
    purchasePrice: 70,
    sellingPrice: 85,
    expiryDate: "2027-02-10",
    stockStatus: "in-stock",
    expiryStatus: "normal",
  },
  {
    id: "med-005",
    name: "Cataflam 50mg",
    barcode: "6223001357924",
    category: "Pain Relief",
    activeIngredients: ["Diclofenac potassium"],
    manufacturer: "Unknown",

    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 1,

    quantity: 18,
    purchasePrice: 30,
    sellingPrice: 40,
    expiryDate: "2027-11-05",
    stockStatus: "in-stock",
    expiryStatus: "normal",
  },
];

const testTemplates: Array<{
  name: string;
  category: string;
  activeIngredients: string[];
  baseUnit: string;
  packageUnit: string;
  unitsPerPackage: number;
  purchasePrice: number;
  sellingPrice: number;
}> = [
  {
    name: "Panadol Advance",
    category: "Pain Relief",
    activeIngredients: ["Paracetamol"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 2,
    purchasePrice: 28,
    sellingPrice: 36,
  },
  {
    name: "Hibiotic 1g",
    category: "Antibiotic",
    activeIngredients: ["Amoxicillin", "Clavulanic acid"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 2,
    purchasePrice: 88,
    sellingPrice: 110,
  },
  {
    name: "Voltaren 75mg",
    category: "Pain Relief",
    activeIngredients: ["Diclofenac sodium"],
    baseUnit: "Ampoule",
    packageUnit: "Box",
    unitsPerPackage: 5,
    purchasePrice: 60,
    sellingPrice: 78,
  },
  {
    name: "Neurovit",
    category: "Vitamins",
    activeIngredients: ["Thiamine", "Pyridoxine", "Cyanocobalamin"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 3,
    purchasePrice: 45,
    sellingPrice: 58,
  },
  {
    name: "Zithromax 500mg",
    category: "Antibiotic",
    activeIngredients: ["Azithromycin"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 1,
    purchasePrice: 95,
    sellingPrice: 125,
  },
  {
    name: "Concor 5mg",
    category: "Cardiovascular",
    activeIngredients: ["Bisoprolol fumarate"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 3,
    purchasePrice: 52,
    sellingPrice: 68,
  },
  {
    name: "Controloc 40mg",
    category: "Gastrointestinal",
    activeIngredients: ["Pantoprazole"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 2,
    purchasePrice: 65,
    sellingPrice: 82,
  },
  {
    name: "Claritin 10mg",
    category: "Allergy",
    activeIngredients: ["Loratadine"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 2,
    purchasePrice: 38,
    sellingPrice: 50,
  },
  {
    name: "Ventolin Inhaler",
    category: "Respiratory",
    activeIngredients: ["Salbutamol"],
    baseUnit: "Inhaler",
    packageUnit: "Inhaler",
    unitsPerPackage: 1,
    purchasePrice: 75,
    sellingPrice: 95,
  },
  {
    name: "Glucophage 1000mg",
    category: "Diabetes",
    activeIngredients: ["Metformin hydrochloride"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 3,
    purchasePrice: 40,
    sellingPrice: 52,
  },
  {
    name: "Omega 3 Plus",
    category: "Vitamins",
    activeIngredients: ["Omega-3 fatty acids"],
    baseUnit: "Bottle",
    packageUnit: "Bottle",
    unitsPerPackage: 1,
    purchasePrice: 110,
    sellingPrice: 140,
  },
  {
    name: "Antinal 200mg",
    category: "Gastrointestinal",
    activeIngredients: ["Nifuroxazide"],
    baseUnit: "Strip",
    packageUnit: "Box",
    unitsPerPackage: 2,
    purchasePrice: 24,
    sellingPrice: 32,
  },
];

const generatedMedicines: Medicine[] = Array.from(
  { length: 95 },
  (_, index) => {
    const seq = index + 6;
    const id = `med-${String(seq).padStart(3, "0")}`;
    const template = testTemplates[index % testTemplates.length];
    const variantNumber = Math.floor(index / testTemplates.length) + 1;

    const statusCycle = index % 5;
    const quantity =
      statusCycle === 0
        ? 0
        : statusCycle === 1
          ? 2
          : ((index * 7) % 45) + 8;

    const stockStatus: Medicine["stockStatus"] =
      quantity === 0
        ? "out-of-stock"
        : quantity <= 4
          ? "low-stock"
          : "in-stock";

    const expiryCycle = index % 4;
    const expiryStatus: Medicine["expiryStatus"] =
      expiryCycle === 0
        ? "expired"
        : expiryCycle === 1
          ? "expiring-soon"
          : "normal";

    const expiryDate =
      expiryStatus === "expired"
        ? `2026-${String(((index % 11) + 1)).padStart(2, "0")}-15`
        : expiryStatus === "expiring-soon"
          ? "2027-01-05"
          : `2027-${String(((index % 11) + 2)).padStart(2, "0")}-20`;

    const purchasePrice = template.purchasePrice + (index % 12) * 3;
    const sellingPrice = Math.max(
      purchasePrice + 8,
      template.sellingPrice + (index % 12) * 4
    );

    return {
      id,
      name:
        variantNumber === 1
          ? `${template.name} #${seq}`
          : `${template.name} v${variantNumber} #${seq}`,
      barcode: String(6223000000000 + seq * 137),
      category: template.category,
      activeIngredients: template.activeIngredients,
      manufacturer: "Unknown",

      baseUnit: template.baseUnit,
      packageUnit: template.packageUnit,
      unitsPerPackage: template.unitsPerPackage,

      quantity,
      purchasePrice,
      sellingPrice,
      expiryDate,
      stockStatus,
      expiryStatus,
    };
  }
);

export const medicines: Medicine[] = [...baseMedicines, ...generatedMedicines];