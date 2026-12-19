import { PackageCheck } from "lucide-react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
} from "react-hook-form";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import { translateUnitText } from "../../i18n/alertTranslations";
import type { MedicineFormData } from "../../features/medicines/validation/medicineSchema";
import Input from "../common/Input";
import {
  baseUnits,
  labelClass,
  sectionCardClass,
  sectionHeaderClass,
  selectClass,
  singleUnits,
} from "./medicineFormConfig";

type PackagingStockSectionProps = {
  register: UseFormRegister<MedicineFormData>;
  errors: FieldErrors<MedicineFormData>;
  watch: UseFormWatch<MedicineFormData>;
  mode: "inventory" | "purchase";
  isEditing: boolean;
  stockUnit: string;
};

function PackagingStockSection({
  register,
  errors,
  watch,
  mode,
  isEditing,
  stockUnit,
}: PackagingStockSectionProps) {
  const { t } = useLanguage();

  const productType = watch("productType");
  const quantityVal = Number(watch("quantity") || 0);
  const unitsPerPkgVal = Math.max(1, Number(watch("unitsPerPackage") || 1));
  const totalBaseUnits =
    productType === "packaged"
      ? Math.max(0, quantityVal) * unitsPerPkgVal
      : Math.max(0, quantityVal);

  return (
    <div
      className={`${sectionCardClass} dark:border-slate-800 dark:bg-[#0f172a]`}
    >
      <div
        className={`${sectionHeaderClass} dark:text-slate-100`}
      >
        <PackageCheck
          size={17}
          className="text-emerald-600 dark:text-[#5EE9B5]"
        />
        <span>
          <T text="Packaging & Stock" />
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Product Type" />
          </label>
          <select
            {...register("productType")}
            className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
          >
            <option value="single">{t("Single Unit")}</option>
            <option value="packaged">{t("Packaged Product")}</option>
          </select>
          {errors.productType?.message && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {t(errors.productType.message)}
            </p>
          )}
        </div>

        {productType === "single" ? (
          <div className="sm:col-span-2">
            <label className={`${labelClass} dark:text-slate-200`}>
              <T text="Unit" />
            </label>
            <select
              {...register("unit")}
              className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
            >
              <option value="">{t("Select unit")}</option>
              {singleUnits.map((item) => (
                <option key={item} value={item}>
                  {t(item)}
                </option>
              ))}
            </select>
            {errors.unit?.message && (
              <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                {t(errors.unit.message)}
              </p>
            )}
          </div>
        ) : (
          <>
            <div>
              <label className={`${labelClass} dark:text-slate-200`}>
                <T text="Base Unit" />
              </label>
              <select
                {...register("baseUnit")}
                className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
              >
                <option value="">{t("Select base unit")}</option>
                {baseUnits.map((item) => (
                  <option key={item} value={item}>
                    {t(item)}
                  </option>
                ))}
              </select>
              {errors.baseUnit?.message && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                  {t(errors.baseUnit.message)}
                </p>
              )}
            </div>

            <div>
              <label className={`${labelClass} dark:text-slate-200`}>
                <T text="Units Per Package" />
              </label>
              <Input
                type="number"
                min="1"
                step="1"
                placeholder={t("e.g. 3")}
                {...register("unitsPerPackage")}
                className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
              />
              {errors.unitsPerPackage?.message && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                  {t(errors.unitsPerPackage.message)}
                </p>
              )}
            </div>
          </>
        )}

        {mode === "inventory" && !isEditing && (
          <>
            <div>
              <label className={`${labelClass} dark:text-slate-200`}>
                <T text="Opening Stock" /> ({stockUnit})
              </label>
              <Input
                type="number"
                min="0"
                step="1"
                placeholder={t("0")}
                {...register("quantity")}
                className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
              />
              {errors.quantity?.message && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                  {t(errors.quantity.message)}
                </p>
              )}
            </div>

            <div>
              <label className={`${labelClass} dark:text-slate-200`}>
                <T text="Expiry Date" />
              </label>
              <Input
                type="date"
                {...register("expiryDate")}
                className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]"
              />
              {errors.expiryDate?.message && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                  {t(errors.expiryDate.message)}
                </p>
              )}
            </div>

            {productType === "packaged" && (
              <div className="flex items-end">
                <div className="w-full rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-900 dark:border-[#5EE9B5]/35 dark:bg-[#062e24] dark:text-[#5EE9B5]">
                  <span className="font-semibold">
                    <T text="Total base stock:" />
                  </span>{" "}
                  {totalBaseUnits}{" "}
                  {translateUnitText(watch("baseUnit") || "Units", t)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default PackagingStockSection;