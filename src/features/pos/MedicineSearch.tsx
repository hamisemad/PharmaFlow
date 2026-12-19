import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useRef } from "react";
import type { Medicine } from "../../types/medicine.ts";
import { parsePharmacyBarcode } from "../../utils/barcodeScanner";
import { Search, ScanBarcode, Package } from "lucide-react";

type MedicineSearchProps = {
  medicines: Medicine[];
  searchTerm: string;
  selectedMedicineId: string | null;
  getAvailableQuantity: (medicineId: string) => number;
  getExpiredQuantity: (medicineId: string) => number;
  onSearchChange: (value: string) => void;
  onSelectMedicine: (medicine: Medicine) => void;
};

function MedicineSearch({
  medicines,
  searchTerm,
  selectedMedicineId,
  getAvailableQuantity,
  getExpiredQuantity,
  onSearchChange,
  onSelectMedicine,
}: MedicineSearchProps) {
  const { t } = useLanguage();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastKeyTimeRef = useRef<number>(0);
  const rapidKeyCountRef = useRef<number>(0);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredMedicines = normalizedSearch
    ? medicines.filter(
      (medicine) =>
        medicine.name.toLowerCase().includes(normalizedSearch) ||
        medicine.barcode.toLowerCase().includes(normalizedSearch)
    )
    : [];

  const focusScannerInput = () => {
    searchInputRef.current?.focus();
    searchInputRef.current?.select();
  };

  const commitScanOrSearch = (
    rawValue: string,
    isRapidScan: boolean
  ) => {
    const parsed = parsePharmacyBarcode(rawValue, isRapidScan);
    const normalizedCode = parsed.barcode || rawValue.trim();

    if (!normalizedCode) return;

    onSearchChange(normalizedCode);
    rapidKeyCountRef.current = 0;

    if (isRapidScan || parsed.barcode !== rawValue.trim()) {
      const exactMatch = medicines.find(
        (medicine) =>
          medicine.barcode.trim().toLowerCase() ===
          normalizedCode.toLowerCase()
      );

      // Allow selecting unavailable medicines too.
      // POSPage will handle the substitute finder.
      if (exactMatch) {
        onSelectMedicine(exactMatch);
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

    if (event.key.length === 1 && delta < 55) {
      rapidKeyCountRef.current += 1;
    } else if (delta >= 55 && event.key !== "Enter") {
      rapidKeyCountRef.current = 0;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const wasRapidScan = rapidKeyCountRef.current >= 3;

      commitScanOrSearch(
        event.currentTarget.value,
        wasRapidScan || event.currentTarget.value.includes("(")
      );

      return;
    }

    if (event.key === "Escape") {
      onSearchChange("");
      rapidKeyCountRef.current = 0;
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="p-5">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-slate-800">
            <T text="Add Medicine" />
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            <T text="Find medicines by name or barcode." />
          </p>
        </div>

        {/* Search Input + Scan Button */}
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={20}
              className="absolute inset-s-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={(event) => {
                const pasted = event.clipboardData.getData("text");

                if (pasted) {
                  event.preventDefault();
                  commitScanOrSearch(pasted, true);
                }
              }}
              placeholder={t("Search medicine or scan barcode...")}
              autoComplete="off"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 ps-12 pe-16 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-50"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute inset-e-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <T text="Clear" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={focusScannerInput}
            title={t("Focus search input for barcode scan")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700"
          >
            <ScanBarcode size={18} />

            <span>
              <T text="Scan" />
            </span>
          </button>
        </div>

        {/* Search Results */}
        {normalizedSearch && !selectedMedicineId && (
          <div className="mt-4 space-y-2">
            {filteredMedicines.length > 0 ? (
              filteredMedicines.map((medicine) => {
                const availableQuantity = getAvailableQuantity(medicine.id);
                const expiredQuantity = getExpiredQuantity(medicine.id);

                const isAvailable = availableQuantity > 0;
                const isExpired = !isAvailable && expiredQuantity > 0;

                const isSelected = selectedMedicineId === medicine.id;

                return (
                  <button
                    key={medicine.id}
                    type="button"
                    onClick={() => onSelectMedicine(medicine)}
                    className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${isSelected
                        ? "border-teal-500 bg-teal-50 ring-1 ring-teal-500"
                        : "border-slate-200 hover:border-teal-300 hover:bg-slate-50"
                      }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isSelected
                            ? "bg-teal-100 text-teal-700"
                            : "bg-slate-100 text-slate-500"
                          }`}
                      >
                        <Package size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {medicine.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Barcode: {medicine.barcode}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${isAvailable
                            ? "bg-emerald-50 text-emerald-700"
                            : isExpired
                              ? "bg-red-50 text-red-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                      >
                        {isAvailable
                          ? `${availableQuantity} ${t("available")}`
                          : isExpired
                            ? "Expired"
                            : "Out of stock"}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
                <Package
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm font-medium text-slate-600">
                  <T text="No medicines found" />
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  <T text="Try another name or barcode." />
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MedicineSearch;