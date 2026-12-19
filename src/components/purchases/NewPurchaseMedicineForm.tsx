import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useRef, useState } from "react";
import { ScanBarcode } from "lucide-react";

import {
  parsePharmacyBarcode,
  type ParsedScanPayload,
} from "../../utils/barcodeScanner";

import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
  UseFormSetValue,
} from "react-hook-form";

import type { NewPurchaseMedicineFormData } from "../../features/purchases/validation/newPurchaseMedicineSchema";

import Input from "../common/Input";

type NewPurchaseMedicineFormProps = {
  register: UseFormRegister<NewPurchaseMedicineFormData>;
  errors: FieldErrors<NewPurchaseMedicineFormData>;
  watch: UseFormWatch<NewPurchaseMedicineFormData>;
  setValue: UseFormSetValue<NewPurchaseMedicineFormData>;
  manufacturers: string[];
  activeIngredientOptions: string[];
  onBarcodeScanned?: (payload: ParsedScanPayload) => void;
};

const baseUnits = [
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

function NewPurchaseMedicineForm({
  register,
  errors,
  watch,
  setValue,
  manufacturers,
  activeIngredientOptions,
  onBarcodeScanned,
}: NewPurchaseMedicineFormProps) {
  const { t } = useLanguage();

  const barcodeWrapperRef = useRef<HTMLDivElement | null>(null);
  const lastKeyTimeRef = useRef<number>(0);
  const rapidKeyCountRef = useRef<number>(0);

  const [ingredientDraft, setIngredientDraft] = useState("");
  const [ingredientsOpen, setIngredientsOpen] = useState(false);
  const [ingredientIndex, setIngredientIndex] = useState(0);

  const [manufacturerOpen, setManufacturerOpen] = useState(false);
  const [manufacturerIndex, setManufacturerIndex] = useState(0);

  const selectedIngredients = (watch("activeIngredients") ?? "")
    .split(",")
    .map((ingredient) => ingredient.trim())
    .filter(Boolean);

  const manufacturerValue = watch("manufacturer") ?? "";

  const focusBarcodeInput = () => {
    const input =
      barcodeWrapperRef.current?.querySelector<HTMLInputElement>(
        "input"
      );
    input?.focus();
    input?.select();
  };

  const commitBarcodeScan = (rawValue: string, isRapidScan: boolean) => {
    const parsed = parsePharmacyBarcode(rawValue, isRapidScan);
    if (!parsed.barcode) return;

    setValue("barcode", parsed.barcode, {
      shouldDirty: true,
      shouldValidate: true,
    });

    rapidKeyCountRef.current = 0;
    onBarcodeScanned?.(parsed);
  };

  const filteredIngredients = activeIngredientOptions.filter(
    (ingredient) =>
      !selectedIngredients.some(
        (selected) =>
          selected.toLowerCase() === ingredient.toLowerCase()
      ) &&
      ingredient
        .toLowerCase()
        .includes(ingredientDraft.trim().toLowerCase())
  );

  const filteredManufacturers = manufacturers
    .filter((manufacturer) =>
      manufacturer
        .toLowerCase()
        .includes(manufacturerValue.trim().toLowerCase())
    )
    .slice(0, 8);

  const addIngredient = (value: string) => {
    const ingredient = value.trim().replace(/,+$/, "").trim();

    if (!ingredient) return;

    const alreadyExists = selectedIngredients.some(
      (item) => item.toLowerCase() === ingredient.toLowerCase()
    );

    if (!alreadyExists) {
      setValue(
        "activeIngredients",
        [...selectedIngredients, ingredient].join(", "),
        {
          shouldDirty: true,
          shouldValidate: true,
        }
      );
    }

    setIngredientDraft("");
    setIngredientsOpen(false);
    setIngredientIndex(0);
  };

  const removeIngredient = (ingredientToRemove: string) => {
    setValue(
      "activeIngredients",
      selectedIngredients
        .filter((item) => item !== ingredientToRemove)
        .join(", "),
      {
        shouldDirty: true,
        shouldValidate: true,
      }
    );
  };

  const selectManufacturer = (manufacturer: string) => {
    setValue("manufacturer", manufacturer, {
      shouldDirty: true,
      shouldValidate: true,
    });

    setManufacturerOpen(false);
    setManufacturerIndex(0);
  };

  const manufacturerField = register("manufacturer");
  const barcodeField = register("barcode");

  return (
    <>
      {/* Medicine Name */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Medicine Name" />
        </label>

        <Input
          placeholder={t("e.g. Panadol Extra")}
          {...register("name")}
        />

        {errors.name?.message && (
          <p className="mt-1 text-xs text-red-500">
            {t(errors.name.message)}
          </p>
        )}
      </div>

      {/* Barcode + Scan Button */}
      <div ref={barcodeWrapperRef}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label className="block text-sm font-medium text-slate-700">
            <T text="Barcode" />
          </label>

          <button
            type="button"
            onClick={focusBarcodeInput}
            title={t("Focus barcode input for scanner")}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <ScanBarcode size={14} />
            <span>
              <T text="Scan" />
            </span>
          </button>
        </div>

        <Input
          placeholder={t("Scan or enter barcode")}
          {...barcodeField}
          onKeyDown={(event) => {
            const now = performance.now();
            const delta =
              lastKeyTimeRef.current > 0
                ? now - lastKeyTimeRef.current
                : 999;
            lastKeyTimeRef.current = now;

            if (event.key.length === 1 && delta < 55) {
              rapidKeyCountRef.current += 1;
            } else if (delta >= 55 && event.key !== "Enter") {
              rapidKeyCountRef.current = 0;
            }

            if (event.key === "Enter") {
              event.preventDefault();
              commitBarcodeScan(
                event.currentTarget.value,
                rapidKeyCountRef.current >= 3
              );
            }
          }}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text");
            if (pasted) {
              event.preventDefault();
              commitBarcodeScan(pasted, true);
            }
          }}
          onBlur={(event) => {
            barcodeField.onBlur(event);
            if (event.target.value.trim()) {
              const parsed = parsePharmacyBarcode(
                event.target.value,
                rapidKeyCountRef.current >= 3
              );
              if (parsed.barcode !== event.target.value.trim()) {
                setValue("barcode", parsed.barcode, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }
          }}
        />

        {errors.barcode?.message && (
          <p className="mt-1 text-xs text-red-500">
            {t(errors.barcode.message)}
          </p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Category" />
        </label>

        <Input
          placeholder={t("e.g. Pain Relief")}
          {...register("category")}
        />

        {errors.category?.message && (
          <p className="mt-1 text-xs text-red-500">
            {t(errors.category.message)}
          </p>
        )}
      </div>

      {/* Active Ingredients */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Active Ingredients" />
        </label>

        <div className="relative">
          <Input
            placeholder={t("Search ingredients...")}
            value={ingredientDraft}
            onFocus={() => setIngredientsOpen(true)}
            onBlur={() =>
              window.setTimeout(() => setIngredientsOpen(false), 150)
            }
            onChange={(event) => {
              setIngredientDraft(event.target.value);
              setIngredientIndex(0);
              setIngredientsOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && ingredientsOpen) {
                event.preventDefault();
                setIngredientIndex((current) =>
                  Math.min(
                    current + 1,
                    filteredIngredients.length - 1
                  )
                );
              }

              if (event.key === "ArrowUp" && ingredientsOpen) {
                event.preventDefault();
                setIngredientIndex((current) =>
                  Math.max(current - 1, 0)
                );
              }

              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();

                const suggestion =
                  filteredIngredients[ingredientIndex];

                if (ingredientsOpen && suggestion) {
                  addIngredient(suggestion);
                } else {
                  addIngredient(ingredientDraft);
                }
              }

              if (event.key === "Escape") {
                setIngredientsOpen(false);
              }
            }}
          />

          {ingredientsOpen && (
            <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              {filteredIngredients.length > 0 ? (
                filteredIngredients.map((ingredient, index) => (
                  <button
                    key={ingredient}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => addIngredient(ingredient)}
                    className={`w-full rounded-lg px-3 py-2.5 text-start text-sm transition ${
                      ingredientIndex === index
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {ingredient}
                  </button>
                ))
              ) : (
                <p className="px-3 py-3 text-sm text-slate-500">
                  <T text="No matching ingredients. Press Enter to add your own." />
                </p>
              )}
            </div>
          )}
        </div>

        {selectedIngredients.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedIngredients.map((ingredient) => (
              <span
                key={ingredient}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700"
              >
                {ingredient}

                <button
                  type="button"
                  onClick={() => removeIngredient(ingredient)}
                  className="font-medium text-emerald-600 hover:text-red-600"
                  aria-label={`${t("Remove")} ${ingredient}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <p className="mt-2 text-xs text-slate-500">
          <T text="Select one or more ingredients, or enter your own." />
        </p>
      </div>

      {/* Manufacturer */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Manufacturer" />
        </label>

        <div className="relative">
          <Input
            placeholder={t("Search or enter manufacturer...")}
            {...manufacturerField}
            onFocus={() => {
              setManufacturerOpen(true);
              setManufacturerIndex(0);
            }}
            onBlur={() =>
              window.setTimeout(() => setManufacturerOpen(false), 150)
            }
            onChange={(event) => {
              manufacturerField.onChange(event);
              setManufacturerIndex(0);
              setManufacturerOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && manufacturerOpen) {
                event.preventDefault();
                setManufacturerIndex((current) =>
                  Math.min(
                    current + 1,
                    filteredManufacturers.length - 1
                  )
                );
              }

              if (event.key === "ArrowUp" && manufacturerOpen) {
                event.preventDefault();
                setManufacturerIndex((current) =>
                  Math.max(current - 1, 0)
                );
              }

              if (event.key === "Enter" && manufacturerOpen) {
                const suggestion =
                  filteredManufacturers[manufacturerIndex];

                if (suggestion) {
                  event.preventDefault();
                  selectManufacturer(suggestion);
                }
              }

              if (event.key === "Escape") {
                setManufacturerOpen(false);
              }
            }}
          />

          {manufacturerOpen &&
            filteredManufacturers.length > 0 && (
              <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                {filteredManufacturers.map(
                  (manufacturer, index) => (
                    <button
                      key={manufacturer}
                      type="button"
                      onMouseDown={(event) =>
                        event.preventDefault()
                      }
                      onClick={() => selectManufacturer(manufacturer)}
                      className={`w-full rounded-lg px-3 py-2.5 text-start text-sm transition ${
                        manufacturerIndex === index
                          ? "bg-emerald-50 text-emerald-700"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {manufacturer}
                    </button>
                  )
                )}
              </div>
            )}
        </div>
      </div>

      {/* Internal Package Unit */}
      <input
        type="hidden"
        {...register("packageUnit")}
        value="Package"
      />

      {/* Base Unit */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Base Unit" />
        </label>

        <select
          {...register("baseUnit")}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        >
          <option value="">
            <T text="Select base unit" />
          </option>

          {baseUnits.map((item) => (
            <option key={item} value={item}>
              {t(item)}
            </option>
          ))}
        </select>

        {errors.baseUnit?.message && (
          <p className="mt-1 text-xs text-red-500">
            {t(errors.baseUnit.message)}
          </p>
        )}
      </div>

      {/* Units Per Package */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Base Units per Package" />
        </label>

        <Input
          type="number"
          min="1"
          step="1"
          placeholder={t("e.g. 3")}
          {...register("unitsPerPackage")}
        />

        {errors.unitsPerPackage?.message && (
          <p className="mt-1 text-xs text-red-500">
            {t(errors.unitsPerPackage.message)}
          </p>
        )}
      </div>

      {/* Package Selling Price */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <T text="Package Selling Price" />
        </label>

        <Input
          type="number"
          min="0"
          step="0.01"
          placeholder={t("0.00")}
          {...register("sellingPrice")}
        />

        {errors.sellingPrice?.message && (
          <p className="mt-1 text-xs text-red-500">
            {t(errors.sellingPrice.message)}
          </p>
        )}
      </div>
    </>
  );
}

export default NewPurchaseMedicineForm;