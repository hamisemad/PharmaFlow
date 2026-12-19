import { z } from "zod";

const ingredientDetailSchema = z
  .object({
    name: z.string().trim().min(1, "Ingredient name is required"),

    // Kept as strings because HTML number inputs return strings
    strength: z.string().optional(),
    strengthUnit: z
      .enum(["mcg", "mg", "g", "IU", "%"])
      .or(z.literal(""))
      .optional(),

    // Concentration denominator, e.g. 250 mg per 5 mL
    perAmount: z.string().optional(),
    perUnit: z
      .enum(["mL", "g"])
      .or(z.literal(""))
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.strength?.trim()) {
      if (
        !Number.isFinite(Number(data.strength)) ||
        Number(data.strength) <= 0
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["strength"],
          message: "Strength must be greater than 0",
        });
      }

      if (!data.strengthUnit) {
        ctx.addIssue({
          code: "custom",
          path: ["strengthUnit"],
          message: "Strength unit is required",
        });
      }
    }

    if (data.perAmount?.trim()) {
      if (
        !Number.isFinite(Number(data.perAmount)) ||
        Number(data.perAmount) <= 0
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["perAmount"],
          message: "Amount must be greater than 0",
        });
      }

      if (!data.perUnit) {
        ctx.addIssue({
          code: "custom",
          path: ["perUnit"],
          message: "Concentration unit is required",
        });
      }
    }

    if (data.perUnit && !data.perAmount?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["perAmount"],
        message: "Concentration amount is required",
      });
    }
  });

export const medicineSchema = z
  .object({
    name: z.string().trim().min(1, "Medicine name is required"),

    barcode: z.string().trim().min(1, "Barcode is required"),

    category: z.string().trim().min(1, "Category is required"),

    // Existing medicine information
    activeIngredients: z.string().trim().optional(),
    manufacturer: z.string().trim().optional(),

    // New pharmaceutical information
    ingredientDetails: z.array(ingredientDetailSchema).optional(),

    dosageForm: z
      .enum([
        "tablet",
        "capsule",
        "syrup",
        "suspension",
        "drops",
        "solution",
        "injection",
        "cream",
        "ointment",
        "gel",
        "suppository",
        "inhaler",
        "powder",
        "other",
      ])
      .or(z.literal(""))
      .optional(),

    route: z
      .enum([
        "oral",
        "topical",
        "intravenous",
        "intramuscular",
        "subcutaneous",
        "ophthalmic",
        "otic",
        "nasal",
        "inhalation",
        "rectal",
        "other",
      ])
      .or(z.literal(""))
      .optional(),

    releaseType: z
      .enum([
        "immediate-release",
        "extended-release",
        "delayed-release",
        "enteric-coated",
        "not-applicable",
      ])
      .or(z.literal(""))
      .optional(),

    // Existing packaging information
    productType: z.enum(["single", "packaged"]),

    unit: z.string().optional(),
    baseUnit: z.string().optional(),
    packageUnit: z.string().optional(),

    unitsPerPackage: z.string().optional(),

    quantity: z.string().optional(),
    purchasePrice: z.string().optional(),

    sellingPrice: z
      .string()
      .trim()
      .min(1, "Selling price is required")
      .refine(
        (value) =>
          Number.isFinite(Number(value)) && Number(value) >= 0,
        "Selling price cannot be negative"
      ),

    expiryDate: z.string().optional(),

    isEditing: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.productType === "single") {
      if (!data.unit?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["unit"],
          message: "Unit is required",
        });
      }
    }

    if (data.productType === "packaged") {
      if (!data.baseUnit?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["baseUnit"],
          message: "Base unit is required",
        });
      }

      if (
        !data.unitsPerPackage?.trim() ||
        !Number.isInteger(Number(data.unitsPerPackage)) ||
        Number(data.unitsPerPackage) < 1
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["unitsPerPackage"],
          message:
            "Units per package must be a whole number greater than 0",
        });
      }
    }

    if (!data.isEditing) {
      if (
        !data.quantity?.trim() ||
        !Number.isFinite(Number(data.quantity)) ||
        Number(data.quantity) < 0
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["quantity"],
          message: "Opening stock is required",
        });
      }

      if (
        !data.purchasePrice?.trim() ||
        !Number.isFinite(Number(data.purchasePrice)) ||
        Number(data.purchasePrice) < 0
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["purchasePrice"],
          message: "Purchase price is required",
        });
      }

      if (!data.expiryDate?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["expiryDate"],
          message: "Expiry date is required",
        });
      }
    }
  });

export type MedicineFormData = z.infer<typeof medicineSchema>;