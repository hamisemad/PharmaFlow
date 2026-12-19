import { useRef, useState } from "react";
import { Search, ScanBarcode, X } from "lucide-react";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import { medicineCategories } from "../../data/medicineCategories";
import { parsePharmacyBarcode } from "../../utils/barcodeScanner";
import Input from "../common/Input";

type InventorySearchBarProps = {
  searchQuery: string;
  selectedCategory: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
};

function InventorySearchBar({
  searchQuery,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
}: InventorySearchBarProps) {
  const { t } = useLanguage();

  const searchWrapperRef = useRef<HTMLDivElement | null>(null);
  const lastKeyRef = useRef<number>(0);
  const rapidCountRef = useRef<number>(0);
  const [searchScanned, setSearchScanned] = useState(false);

  const focusSearchInput = () => {
    const input =
      searchWrapperRef.current?.querySelector<HTMLInputElement>("input");
    input?.focus();
  };

  const applySearchScan = (rawValue: string, isRapid: boolean) => {
    const parsed = parsePharmacyBarcode(rawValue, isRapid);
    const normalized = parsed.barcode || rawValue.trim();

    onSearchChange(normalized);
    setSearchScanned(
      parsed.isRapidScan ||
        Boolean(parsed.expiryDate) ||
        Boolean(parsed.lotNumber) ||
        parsed.barcode !== rawValue.trim()
    );
    rapidCountRef.current = 0;
  };

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 text-start shadow-sm sm:p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
        <div className="flex w-full items-center gap-2 sm:max-w-lg">
          <div
            ref={searchWrapperRef}
            className="relative flex h-9 flex-1 items-center sm:h-10"
          >
            <Search
              size={17}
              className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <Input
              placeholder={t("Search name, ingredient, or scan barcode...")}
              value={searchQuery}
              onChange={(event) => {
                onSearchChange(event.target.value);
                if (!event.target.value.trim()) {
                  setSearchScanned(false);
                }
              }}
              onKeyDown={(event) => {
                const now = performance.now();
                const delta =
                  lastKeyRef.current > 0 ? now - lastKeyRef.current : 999;

                lastKeyRef.current = now;

                if (event.key.length === 1 && delta < 55) {
                  rapidCountRef.current += 1;
                } else if (delta >= 55 && event.key !== "Enter") {
                  rapidCountRef.current = 0;
                }

                if (event.key === "Enter") {
                  event.preventDefault();
                  applySearchScan(
                    event.currentTarget.value,
                    rapidCountRef.current >= 3
                  );
                }
              }}
              onPaste={(event) => {
                const pasted = event.clipboardData.getData("text");
                if (pasted) {
                  event.preventDefault();
                  applySearchScan(pasted, true);
                }
              }}
              className="h-full w-full ps-9 pe-8 text-xs leading-5 sm:ps-10 sm:text-sm"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                  setSearchScanned(false);
                }}
                aria-label={t("Clear search")}
                className="absolute inset-e-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={focusSearchInput}
            title={t("Focus search bar for barcode scan")}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 sm:h-10 sm:px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#5EE9B5] dark:hover:bg-[#062e24] dark:hover:text-[#5EE9B5]"
          >
            <ScanBarcode size={16} />
            <span>
              <T text="Scan" />
            </span>
          </button>
        </div>

        <select
          value={selectedCategory}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 sm:h-10 sm:w-52 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
        >
          <option value="all">{t("All Categories")}</option>

          {medicineCategories.map((category) => (
            <option key={category} value={category}>
              {t(category)}
            </option>
          ))}
        </select>
      </div>

      {searchScanned && searchQuery && (
        <p className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-[#5EE9B5]">
          <ScanBarcode size={14} />
          <span>
            <T text="Filtered by scanned barcode:" />{" "}
            <strong dir="ltr" className="font-mono">
              {searchQuery}
            </strong>
          </span>
        </p>
      )}
    </div>
  );
}

export default InventorySearchBar;