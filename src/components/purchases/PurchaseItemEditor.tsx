import { T, useLanguage } from "../../i18n/LanguageProvider";
import { Plus } from "lucide-react";

type PurchaseItemEditorProps = {
  medicineName: string;
  packageQuantity: string;
  purchasePrice: string;
  discount: string;
  expiryDate: string;
  onChange: (field: string, value: string) => void;
  onChangeMedicine: () => void;
  onAddItem: () => void;
  isEditing: boolean;
  onCancelEdit: () => void;
};

function PurchaseItemEditor({
  medicineName,
  packageQuantity,
  purchasePrice,
  discount,
  expiryDate,
  onChange,
  onChangeMedicine,
  onAddItem,
  isEditing,
  onCancelEdit,
}: PurchaseItemEditorProps) {
    const { t } = useLanguage();
  const isValid =
    packageQuantity.trim() !== "" &&
    Number.isInteger(Number(packageQuantity)) &&
    Number(packageQuantity) > 0 &&
    purchasePrice.trim() !== "" &&
    Number.isFinite(Number(purchasePrice)) &&
    Number(purchasePrice) >= 0 &&
    Number(discount) >= 0 &&
    Number(discount) <= 100 &&
    expiryDate !== "";

  return (
    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            <T text="Selected Medicine" />
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-900">
            {medicineName}
          </p>
        </div>

        <button
          type="button"
          onClick={onChangeMedicine}
          className="text-xs font-medium text-slate-500 hover:text-slate-700"
        >
          <T text="Change" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Package Quantity */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            <T text="Quantity (Packages)" />
          </label>

          <input
            type="number"
            min="1"
            step="1"
            value={packageQuantity}
            onChange={(event) =>
              onChange("packageQuantity", event.target.value)
            }
            placeholder={t("e.g. 10")}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Purchase Price */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            <T text="Purchase Price / Package" />
          </label>

          <input
            type="number"
            min="0"
            step="0.01"
            value={purchasePrice}
            onChange={(event) =>
              onChange("purchasePrice", event.target.value)
            }
            placeholder={t("e.g. 20")}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Discount */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            <T text="Discount (%)" />
          </label>

          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={discount}
            onChange={(event) =>
              onChange("discount", event.target.value)
            }
            placeholder={t("0")}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Expiry Date */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            <T text="Expiry Date" />
          </label>

          <input
            type="date"
            value={expiryDate}
            onChange={(event) =>
              onChange("expiryDate", event.target.value)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <T text="Cancel" />
          </button>
        )}

        <button
          type="button"
          onClick={onAddItem}
          disabled={!isValid}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          {t(isEditing ? "Save Changes" : "Add to Invoice")}
        </button>
      </div>
    </div>
  );
}

export default PurchaseItemEditor;