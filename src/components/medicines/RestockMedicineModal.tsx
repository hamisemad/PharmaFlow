import { useState } from "react";
import { PackagePlus, X } from "lucide-react";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import { pluralizeUnit } from "../../utils/inventoryHelpers";
import type { Medicine } from "../../types/medicine";
import Button from "../common/Button";
import Input from "../common/Input";

type RestockMedicineModalProps = {
  medicine: Medicine;
  onClose: () => void;
  onConfirm: (payload: {
    medicineId: string;
    baseQuantity: number;
    purchasePrice: number;
    expiryDate: string;
    baseUnit: string;
    packageUnit: string;
    unitsPerPackage: number;
  }) => void;
};

function RestockMedicineModal({
  medicine,
  onClose,
  onConfirm,
}: RestockMedicineModalProps) {
  const { t } = useLanguage();

  const [quantity, setQuantity] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [purchasePrice, setPurchasePrice] = useState(
    medicine.purchasePrice ? String(medicine.purchasePrice) : ""
  );
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const enteredQty = Number(quantity);
    const price = Number(purchasePrice);

    if (
      !quantity.trim() ||
      !Number.isInteger(enteredQty) ||
      enteredQty <= 0
    ) {
      setError(t("Please enter a valid positive quantity."));
      return;
    }

    if (!expiryDate) {
      setError(t("Please select an expiry date."));
      return;
    }

    if (!purchasePrice.trim() || !Number.isFinite(price) || price < 0) {
      setError(t("Please enter a valid purchase price."));
      return;
    }

    const isPackaged = Boolean(medicine.packageUnit);
    const unitsPerPackage = isPackaged
      ? Math.max(1, medicine.unitsPerPackage ?? 1)
      : 1;
    const baseQuantity = isPackaged
      ? enteredQty * unitsPerPackage
      : enteredQty;

    onConfirm({
      medicineId: medicine.id,
      baseQuantity,
      purchasePrice: price,
      expiryDate,
      baseUnit: medicine.baseUnit ?? "",
      packageUnit: medicine.packageUnit ?? "",
      unitsPerPackage,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <PackagePlus size={20} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                <T text="Restock Medicine" />
              </h2>
              <p className="text-xs text-slate-500">{medicine.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600"
            aria-label={t("Close modal")}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 text-start">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              <T
                text={
                  medicine.packageUnit
                    ? "Quantity (Packages)"
                    : `Quantity (${pluralizeUnit(medicine.baseUnit || "Units")})`
                }
              />
            </label>
            <Input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                setError("");
              }}
              placeholder={t("e.g. 10")}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              <T text="Expiry Date" />
            </label>
            <input
              type="date"
              value={expiryDate}
              onChange={(event) => {
                setExpiryDate(event.target.value);
                setError("");
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              <T text="Purchase Price" /> (<T text="EGP" />)
            </label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={purchasePrice}
              onChange={(event) => {
                setPurchasePrice(event.target.value);
                setError("");
              }}
              placeholder="0.00"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              <T text="Cancel" />
            </Button>
            <Button type="submit">
              <T text="Add Stock Batch" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RestockMedicineModal;