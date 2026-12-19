import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useRef, useState } from "react";
import { Search, Package, Plus } from "lucide-react";

import { parsePharmacyBarcode } from "../../utils/barcodeScanner";
import type { Medicine } from "../../types/medicine";

type MedicineSearchProps = {
  searchQuery: string;
  selectedMedicineId: string;
  medicines: Medicine[];
  onSearchChange: (value: string) => void;
  onSelectMedicine: (
    medicineId: string,
    medicineName: string
  ) => void;
  onRegisterNewMedicine: () => void;
};

function MedicineSearch({
  searchQuery,
  selectedMedicineId,
  medicines,
  onSearchChange,
  onSelectMedicine,
  onRegisterNewMedicine,
}: MedicineSearchProps) {
  const { t } = useLanguage();
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const lastKeyTimeRef = useRef<number>(0);
  const rapidKeyCountRef = useRef<number>(0);

  const query = searchQuery.trim().toLowerCase();

  const matchingMedicines = medicines
    .filter((medicine) => {
      if (!query || selectedMedicineId) return false;

      return (
        medicine.name.toLowerCase().includes(query) ||
        medicine.barcode.toLowerCase().includes(query) ||
        medicine.manufacturer?.toLowerCase().includes(query) ||
        medicine.activeIngredients?.some((ingredient) =>
          ingredient.toLowerCase().includes(query)
        )
      );
    })
    .slice(0, 8);

  if (selectedMedicineId) {
    return null;
  }

  const handleSelect = (medicine: Medicine) => {
    onSelectMedicine(medicine.id, medicine.name);
    setHighlightedIndex(0);
  };

  const commitScanOrSearch = (rawValue: string, isRapidScan: boolean) => {
    const parsed = parsePharmacyBarcode(rawValue, isRapidScan);
    const normalizedCode = parsed.barcode || rawValue.trim();

    if (!normalizedCode) return;

    onSearchChange(normalizedCode);
    setHighlightedIndex(0);
    rapidKeyCountRef.current = 0;

    // If a barcode was scanned and matches an existing medicine directly, select it
    if (isRapidScan || parsed.barcode !== rawValue.trim()) {
      const exactMatch = medicines.find(
        (medicine) =>
          medicine.barcode.trim().toLowerCase() ===
          normalizedCode.toLowerCase()
      );

      if (exactMatch) {
        handleSelect(exactMatch);
      }
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    const now = performance.now();
    const delta =
      lastKeyTimeRef.current > 0
        ? now - lastKeyTimeRef.current
        : 999;
    lastKeyTimeRef.current = now;

    // Hardware keyboard-wedge scanners send characters rapidly (< 55ms apart)
    if (event.key.length === 1 && delta < 55) {
      rapidKeyCountRef.current += 1;
    } else if (delta >= 55 && event.key !== "Enter") {
      rapidKeyCountRef.current = 0;
    }

    if (event.key === "ArrowDown" && query && matchingMedicines.length > 0) {
      event.preventDefault();
      setHighlightedIndex((current) =>
        Math.min(current + 1, matchingMedicines.length - 1)
      );
      return;
    }

    if (event.key === "ArrowUp" && query && matchingMedicines.length > 0) {
      event.preventDefault();
      setHighlightedIndex((current) =>
        Math.max(current - 1, 0)
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const wasRapidScan = rapidKeyCountRef.current >= 3;

      if (wasRapidScan || event.currentTarget.value.includes("(")) {
        commitScanOrSearch(event.currentTarget.value, wasRapidScan);
        return;
      }

      const medicine = matchingMedicines[highlightedIndex];
      if (medicine) {
        handleSelect(medicine);
      } else {
        commitScanOrSearch(event.currentTarget.value, false);
      }
      return;
    }

    if (event.key === "Escape") {
      onSearchChange("");
      setHighlightedIndex(0);
      rapidKeyCountRef.current = 0;
    }
  };

  return (
    <div className="relative mt-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        {/* Search Input */}
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(event) => {
              onSearchChange(event.target.value);
              setHighlightedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text");
              if (pasted) {
                event.preventDefault();
                commitScanOrSearch(pasted, true);
              }
            }}
            placeholder={t("Search by medicine name, barcode or manufacturer...")}
            role="combobox"
            aria-expanded={Boolean(query)}
            aria-controls="medicine-search-results"
            aria-autocomplete="list"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 ps-10 pe-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />

          {/* Search Results */}
          {query && (
            <div
              id="medicine-search-results"
              role="listbox"
              className="absolute inset-x-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
            >
              {matchingMedicines.length > 0 ? (
                matchingMedicines.map((medicine, index) => (
                  <button
                    key={medicine.id}
                    type="button"
                    role="option"
                    aria-selected={highlightedIndex === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => handleSelect(medicine)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition ${
                      highlightedIndex === index
                        ? "bg-emerald-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Package size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {medicine.name}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {medicine.manufacturer ||
                            "Manufacturer not specified"}
                          {" · "}
                          Barcode: {medicine.barcode}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                      Stock: {medicine.quantity}
                    </span>
                  </button>
                ))
              ) : (
                <div className="px-4 py-5 text-center">
                  <Package
                    size={22}
                    className="mx-auto mb-2 text-slate-300"
                  />

                  <p className="text-sm font-medium text-slate-700">
                    <T text="No medicine found" />
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    <T text="Try another search or register a new medicine." />
                  </p>

                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={onRegisterNewMedicine}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <Plus size={14} />
                    <T text="Register new medicine" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Register New Medicine */}
        <button
          type="button"
          onClick={onRegisterNewMedicine}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
        >
          <Plus size={17} />
          <T text="Register New Medicine" />
        </button>
      </div>
    </div>
  );
}

export default MedicineSearch;