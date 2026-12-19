import { useEffect, useRef, useState } from "react";
import { ScanBarcode } from "lucide-react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import { medicineCategories } from "../../data/medicineCategories";
import type { MedicineFormData } from "../../features/medicines/validation/medicineSchema";
import {
  parsePharmacyBarcode,
  type ParsedScanPayload,
} from "../../utils/barcodeScanner";
import Input from "../common/Input";
import {
  labelClass,
  sectionCardClass,
  selectClass,
} from "./medicineFormConfig";

type BarcodeIdentitySectionProps = {
  register: UseFormRegister<MedicineFormData>;
  errors: FieldErrors<MedicineFormData>;
  watch: UseFormWatch<MedicineFormData>;
  setValue: UseFormSetValue<MedicineFormData>;
  manufacturers: string[];
  isEditing: boolean;
  onBarcodeScanned?: (payload: ParsedScanPayload) => void;
};

function BarcodeIdentitySection({
  register,
  errors,
  watch,
  setValue,
  manufacturers,
  isEditing,
  onBarcodeScanned,
}: BarcodeIdentitySectionProps) {
  const { t } = useLanguage();

  const barcodeWrapperRef = useRef<HTMLDivElement | null>(null);
  const lastKeyTimeRef = useRef<number>(0);
  const rapidKeyCountRef = useRef<number>(0);

  const [scanStatus, setScanStatus] = useState<
    "ready" | "scanned" | "manual"
  >("ready");
  const [manufacturerOpen, setManufacturerOpen] = useState(false);
  const [manufacturerIndex, setManufacturerIndex] = useState(0);

  const manufacturerValue = watch("manufacturer") ?? "";

  const filteredManufacturers = manufacturers
    .filter((manufacturer) =>
      manufacturer
        .toLowerCase()
        .includes(manufacturerValue.trim().toLowerCase())
    )
    .slice(0, 8);

  const focusBarcodeInput = () => {
    const input =
      barcodeWrapperRef.current?.querySelector<HTMLInputElement>("input");
    input?.focus();
  };

  useEffect(() => {
    if (!isEditing) {
      const timer = window.setTimeout(() => {
        focusBarcodeInput();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [isEditing]);

  const applyBarcodeScan = (rawValue: string, isRapidScan: boolean) => {
    const parsed = parsePharmacyBarcode(rawValue, isRapidScan);
    if (!parsed.barcode) return;

    setValue("barcode", parsed.barcode, {
      shouldDirty: true,
      shouldValidate: true,
    });

    if (parsed.expiryDate && !isEditing) {
      setValue("expiryDate", parsed.expiryDate, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }

    setScanStatus(parsed.isRapidScan ? "scanned" : "manual");
    rapidKeyCountRef.current = 0;
    onBarcodeScanned?.(parsed);
  };

  const barcodeField = register("barcode");
  const manufacturerField = register("manufacturer");

  const selectManufacturer = (manufacturer: string) => {
    setValue("manufacturer", manufacturer, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setManufacturerOpen(false);
    setManufacturerIndex(0);
  };

  return (
    <div
      className={`${sectionCardClass} dark:border-slate-800 dark:bg-[#0f172a]`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <ScanBarcode
            size={17}
            className="text-emerald-600 dark:text-[#5EE9B5]"
          />
          <span>
            <T text="Scan & Product Identity" />
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            scanStatus === "scanned"
              ? "bg-emerald-100 text-emerald-800 dark:border dark:border-[#5EE9B5]/35 dark:bg-[#062e24] dark:text-[#5EE9B5]"
              : "bg-slate-200/70 text-slate-600 dark:border dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              scanStatus === "scanned"
                ? "bg-emerald-500 dark:bg-[#5EE9B5]"
                : "bg-emerald-500 dark:bg-[#5EE9B5]"
            }`}
          />
          {scanStatus === "scanned" ? (
            <T text="Hardware scan detected" />
          ) : (
            <T text="Scanner ready (Enter to parse)" />
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div ref={barcodeWrapperRef}>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              <T text="Barcode / GTIN" />
            </label>
            <button
              type="button"
              onClick={focusBarcodeInput}
              className="cursor-pointer text-xs font-medium text-emerald-600 transition hover:text-emerald-700 hover:underline dark:text-[#5EE9B5] dark:hover:text-[#86f3c9]"
            >
              <T text="Focus scanner" />
            </button>
          </div>

          <Input
            placeholder={t("Scan barcode or type code + Enter")}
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
                applyBarcodeScan(
                  event.currentTarget.value,
                  rapidKeyCountRef.current >= 3
                );
              }
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text");
              if (pasted) {
                event.preventDefault();
                applyBarcodeScan(pasted, true);
              }
            }}
            onBlur={(event) => {
              barcodeField.onBlur(event);
              if (event.target.value.trim()) {
                const parsed = parsePharmacyBarcode(
                  event.target.value,
                  rapidKeyCountRef.current >= 3
                );
                if (
                  parsed.barcode &&
                  parsed.barcode !== event.target.value.trim()
                ) {
                  setValue("barcode", parsed.barcode, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }
              }
            }}
            className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
          />

          {errors.barcode?.message && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {t(errors.barcode.message)}
            </p>
          )}
        </div>

        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Medicine Name" />
          </label>
          <Input
            placeholder={t("e.g. Panadol Extra 500mg")}
            {...register("name")}
            className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
          />
          {errors.name?.message && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {t(errors.name.message)}
            </p>
          )}
        </div>

        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Category" />
          </label>
          <select
            {...register("category")}
            className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
          >
            <option value="">{t("Select category")}</option>
            {medicineCategories.map((category) => (
              <option key={category} value={category}>
                {t(category)}
              </option>
            ))}
          </select>
          {errors.category?.message && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-400">
              {t(errors.category.message)}
            </p>
          )}
        </div>

        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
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
              onBlur={(event) => {
                manufacturerField.onBlur(event);
                window.setTimeout(() => setManufacturerOpen(false), 150);
              }}
              onChange={(event) => {
                manufacturerField.onChange(event);
                setManufacturerIndex(0);
                setManufacturerOpen(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" && manufacturerOpen) {
                  event.preventDefault();
                  setManufacturerIndex((current) =>
                    Math.min(current + 1, filteredManufacturers.length - 1)
                  );
                }
                if (event.key === "ArrowUp" && manufacturerOpen) {
                  event.preventDefault();
                  setManufacturerIndex((current) => Math.max(current - 1, 0));
                }
                if (event.key === "Enter" && manufacturerOpen) {
                  const selected = filteredManufacturers[manufacturerIndex];
                  if (selected) {
                    event.preventDefault();
                    selectManufacturer(selected);
                  }
                }
                if (event.key === "Escape") {
                  setManufacturerOpen(false);
                }
              }}
              className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
            />

            {manufacturerOpen && filteredManufacturers.length > 0 && (
              <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-[#131d33] dark:shadow-2xl">
                {filteredManufacturers.map((manufacturer, index) => (
                  <button
                    key={manufacturer}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectManufacturer(manufacturer)}
                    className={`w-full cursor-pointer rounded-md px-3 py-2 text-start text-sm transition ${
                      manufacturerIndex === index
                        ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-[#062e24] dark:text-[#5EE9B5]"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#192642] dark:hover:text-[#5EE9B5]"
                    }`}
                  >
                    {manufacturer}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BarcodeIdentitySection;