import { z } from "zod";

const ingredientDetailSchema = z
  .object({
    name: z.string().trim().min(1, "Ingredient name is required"),
    strength: z.string().optional(),
    strengthUnit: z
      .enum(["mcg", "mg", "g", "IU", "%"])
      .or(z.literal(""))
      .optional(),
    perAmount: z.string().optional(),
    perUnit: z.enum(["mL", "g"]).or(z.literal("")).optional(),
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
  });

export const newPurchaseMedicineSchema = z.object({
  name: z.string().trim().min(1, "Medicine name is required"),
  barcode: z.string().trim().min(1, "Barcode is required"),
  category: z.string().trim().min(1, "Category is required"),
  activeIngredients: z.string().trim().optional(),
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
  manufacturer: z.string().trim().optional(),
  productType: z.enum(["single", "packaged"]).optional(),
  unit: z.string().optional(),
  baseUnit: z.string().trim().min(1, "Base unit is required"),
  packageUnit: z.string().optional(),
  unitsPerPackage: z
    .string()
    .trim()
    .min(1, "Base units per package is required")
    .refine(
      (value) => Number.isInteger(Number(value)) && Number(value) >= 1,
      "Units per package must be a whole number greater than 0"
    ),
  sellingPrice: z
    .string()
    .trim()
    .min(1, "Selling price is required")
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
      "Selling price cannot be negative"
    ),
  quantity: z.string().optional(),
  purchasePrice: z.string().optional(),
  expiryDate: z.string().optional(),
  isEditing: z.boolean().optional(),
});

export type NewPurchaseMedicineFormData = z.infer<
  typeof newPurchaseMedicineSchema
>;