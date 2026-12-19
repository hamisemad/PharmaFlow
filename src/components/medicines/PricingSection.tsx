import { Calculator } from "lucide-react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
} from "react-hook-form";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { MedicineFormData } from "../../features/medicines/validation/medicineSchema";
import Input from "../common/Input";
import {
  labelClass,
  sectionCardClass,
  sectionHeaderClass,
} from "./medicineFormConfig";

type PricingSectionProps = {
  register: UseFormRegister<MedicineFormData>;
  errors: FieldErrors<MedicineFormData>;
  watch: UseFormWatch<MedicineFormData>;
  mode: "inventory" | "purchase";
  isEditing: boolean;
  stockUnit: string;
};

function PricingSection({
  register,
  errors,
  watch,
  mode,
  isEditing,
  stockUnit,
}: PricingSectionProps) {
  const { t } = useLanguage();

  const purchaseVal = Number(watch("purchasePrice") || 0);
  const sellingVal = Number(watch("sellingPrice") || 0);
  const marginAmount = sellingVal - purchaseVal;
  const marginPercent =
    purchaseVal > 0 ? ((marginAmount / purchaseVal) * 100).toFixed(1) : null;

  return (
    <div
      className={`${sectionCardClass} dark:border-slate-800 dark:bg-[#0f172a]`}
    >
      <div className={`${sectionHeaderClass} dark:text-slate-100`}>
        <Calculator
          size={17}
          className="text-emerald-600 dark:text-[#5EE9B5]"
        />
        <span>
          <T text="Pricing" />
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {mode === "inventory" && !isEditing && (
          <div>
            <label className={`${labelClass} dark:text-slate-200`}>
              <T text="Purchase Price" /> ({stockUnit})
            </label>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder={t("0.00")}
              {...register("purchasePrice")}
              className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
            />
            {errors.purchasePrice?.message && (
              <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                {t(errors.purchasePrice.message)}
              </p>
            )}
          </div>
        )}

        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Selling Price" /> ({stockUnit})
          </label>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder={t("0.00")}
            {...register("sellingPrice")}
            className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
          />
          {errors.sellingPrice?.message && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {t(errors.sellingPrice.message)}
            </p>
          )}
        </div>
      </div>

      {mode === "inventory" &&
        !isEditing &&
        (purchaseVal > 0 || sellingVal > 0) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#111b30] dark:text-slate-200">
            <span>
              <T text="Estimated margin" /> ({stockUnit}):{" "}
              <strong
                className={
                  marginAmount >= 0
                    ? "text-emerald-700 dark:text-[#5EE9B5]"
                    : "text-red-600 dark:text-red-400"
                }
              >
                {marginAmount.toFixed(2)} <T text="EGP" />
              </strong>
            </span>
            {marginPercent !== null && (
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {marginPercent}% <T text="markup" />
              </span>
            )}
          </div>
        )}
    </div>
  );
}

export default PricingSection;