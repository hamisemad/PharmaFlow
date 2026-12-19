import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { Medicine } from "../../types/medicine.ts";

type SellingUnit = "package" | "base";

type MedicineEntryProps = {
  medicine: Medicine;
  isDivisible: boolean;
  sellingUnit: SellingUnit;
  quantity: number;
  maxSellableQuantity: number;
  selectedUnitLabel: string;
  unitPrice: number;
  subtotal: number;
  isValidQuantity: boolean;
  quantityError: string;
  onSellingUnitChange: (unit: SellingUnit) => void;
  onQuantityChange: (quantity: number) => void;
  onCancel: () => void;
  onAddToCart: () => void;
};

function MedicineEntry({
  medicine,
  isDivisible,
  sellingUnit,
  quantity,
  maxSellableQuantity,
  selectedUnitLabel,
  unitPrice,
  subtotal,
  isValidQuantity,
  quantityError,
  onSellingUnitChange,
  onQuantityChange,
  onCancel,
  onAddToCart,
}: MedicineEntryProps) {
  const { t } = useLanguage();
  return (
    <div className="mt-4 rounded-xl border border-green-200 bg-green-50/50 p-4 text-start dark:border-slate-800 dark:bg-slate-900">
      {/* Medicine Information */}
      <div className="mb-4">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100">
          {medicine.name}
        </h3>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
          <T text="Configure this item before adding it to the sale." />
        </p>
      </div>

      {/* Selling Unit + Quantity */}
      <div
        className={`grid gap-4 ${isDivisible ? "grid-cols-2" : "grid-cols-1"}`}
      >
        {isDivisible && (
          <div>
            <label
              htmlFor="sellingUnit"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              <T text="Selling Unit" />
            </label>

            <select
              id="sellingUnit"
              value={sellingUnit}
              onChange={(event) =>
                onSellingUnitChange(event.target.value as SellingUnit)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
            >
              <option value="package">{medicine.packageUnit}</option>
              <option value="base">{medicine.baseUnit}</option>
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="quantity"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            <T text="Quantity" />
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={t("Decrease quantity")}
              onClick={() => onQuantityChange(Math.max(1, Math.floor(quantity) - 1))}
              disabled={quantity <= 1}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-lg font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              −
            </button>

            <input
              id="quantity"
              type="number"
              min="1"
              max={maxSellableQuantity}
              step="1"
              value={quantity}
              onChange={(event) =>
                onQuantityChange(event.target.value === "" ? 0 : Number(event.target.value))
              }
              className="w-20 shrink-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-center outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
            />

            <button
              type="button"
              aria-label={t("Increase quantity")}
              onClick={() =>
                onQuantityChange(
                  Math.min(maxSellableQuantity, Math.max(1, Math.floor(quantity) + 1))
                )
              }
              disabled={maxSellableQuantity <= 0 || quantity >= maxSellableQuantity}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-lg font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              +
            </button>
          </div>

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-300">
            <T text="Available" />: {maxSellableQuantity} {t(selectedUnitLabel)}
          </p>
        </div>
      </div>

      {/* Price Information */}
      <div className="mt-4 rounded-lg border border-green-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500 dark:text-slate-300"><T text="Unit Price" /></span>
          <span className="font-medium text-slate-700 dark:text-slate-100">
            {unitPrice.toFixed(2)} EGP
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-slate-500 dark:text-slate-300"><T text="Subtotal" /></span>
          <span className="text-lg font-semibold text-green-700 dark:text-emerald-400">
            {subtotal.toFixed(2)} EGP
          </span>
        </div>
      </div>

      {/* Quantity Validation */}
      {!isValidQuantity && (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400">
          {quantityError}
        </p>
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-slate-500 transition hover:text-slate-700 dark:text-slate-300 dark:hover:text-white"
        >
          <T text="Cancel" />
        </button>

        <button
          type="button"
          onClick={onAddToCart}
          disabled={!isValidQuantity}
          className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <T text="Add to Cart" />
        </button>
      </div>
    </div>
  );
}

export default MedicineEntry;