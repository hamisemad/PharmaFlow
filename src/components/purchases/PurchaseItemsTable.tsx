import { T, useLanguage } from "../../i18n/LanguageProvider";
import { Pencil, Trash2 } from "lucide-react";
import type { PurchaseItemForm } from "../../features/purchases/types/purchaseItemForm";

type PurchaseItemsTableProps = {
  items: PurchaseItemForm[];
  onEditItem: (index: number) => void;
  onRemoveItem: (index: number) => void;
};

function PurchaseItemsTable({
  items,
  onEditItem,
  onRemoveItem,
}: PurchaseItemsTableProps) {
  const { t } = useLanguage();
  if (items.length === 0) {
    return (
      <div className="mt-4 flex min-h-32 w-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-sm text-slate-500 dark:text-slate-300">
          <T text="No medicines added to this invoice yet." />
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 text-start dark:border-slate-800">
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900">
            <tr>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Medicine" />
              </th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Quantity" />
              </th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Base Units" />
              </th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Price / Package" />
              </th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Discount" />
              </th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Expiry" />
              </th>
              <th className="px-4 py-3 font-medium text-slate-500 dark:text-slate-300">
                <T text="Actions" />
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item, index) => (
              <tr
                key={`${item.medicineId}-${index}`}
                className="bg-white dark:bg-slate-900/70 dark:hover:bg-slate-800/60"
              >
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {item.medicineName}
                </td>

                <td className="px-4 py-3 text-slate-600 dark:text-slate-200">
                  {item.packageQuantity} {t(item.packageUnit)}
                </td>

                <td className="px-4 py-3 text-slate-600 dark:text-slate-200">
                  {Number(item.packageQuantity) * item.unitsPerPackage}{" "}
                  {t(item.baseUnit)}
                </td>

                <td className="px-4 py-3 text-slate-600 dark:text-slate-200">
                  {item.purchasePrice}
                </td>

                <td className="px-4 py-3 text-slate-600 dark:text-slate-200">
                  {item.discount}%
                </td>

                <td className="px-4 py-3 text-slate-600 dark:text-slate-200">
                  {item.expiryDate}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditItem(index)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:text-slate-400 dark:hover:bg-emerald-950/80 dark:hover:text-emerald-300"
                      title={t("Edit item")}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(index)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:text-slate-400 dark:hover:bg-red-950/80 dark:hover:text-red-300"
                      title={t("Remove item")}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PurchaseItemsTable;