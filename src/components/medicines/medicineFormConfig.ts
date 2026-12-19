import type { MedicineFormData } from "../../features/medicines/validation/medicineSchema";

export type IngredientDetailForm = NonNullable<
  MedicineFormData["ingredientDetails"]
>[number];

export const singleUnits = [
  "Bottle",
  "Tube",
  "Ampoule",
  "Vial",
  "Sachet",
  "Suppository",
  "Inhaler",
  "Patch",
];

export const baseUnits = [
  "Strip",
  "Ampoule",
  "Vial",
  "Sachet",
  "Suppository",
  "Bottle",
  "Tube",
  "Inhaler",
  "Patch",
];

export const strengthUnits = ["mcg", "mg", "g", "IU", "%"] as const;

export const dosageForms = [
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
] as const;

export const administrationRoutes = [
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
] as const;

export const releaseTypes = [
  "immediate-release",
  "extended-release",
  "delayed-release",
  "enteric-coated",
  "not-applicable",
] as const;

export const suggestedRouteByForm: Partial<
  Record<
    NonNullable<MedicineFormData["dosageForm"]>,
    NonNullable<MedicineFormData["route"]>
  >
> = {
  tablet: "oral",
  capsule: "oral",
  syrup: "oral",
  suspension: "oral",
  drops: "ophthalmic",
  cream: "topical",
  ointment: "topical",
  gel: "topical",
  suppository: "rectal",
  inhaler: "inhalation",
};

export const sectionCardClass =
  "rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 sm:col-span-2";

export const sectionHeaderClass =
  "mb-3.5 flex items-center gap-2 border-b border-slate-200/80 pb-2.5 text-sm font-semibold text-slate-800";

export const selectClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

export const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600";

export const formatEnumLabel = (value: string) =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");