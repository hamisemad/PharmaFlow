import { T, useLanguage } from "../i18n/LanguageProvider";
import { translateUnitText } from "../i18n/alertTranslations";
import {
  ArrowLeft,
  Package,
  Barcode,
  Tag,
  CalendarDays,
  FileText,
  Building2,
  FlaskConical,
  Pill,
  Route,
  Layers,
  Box,
} from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "../store/store";
import type { Medicine } from "../types/medicine";
import type { Supplier } from "../types/supplier";

// -----------------------------
// Helper functions
// -----------------------------

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) => {
  if (!date) return "—";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const pluralizeUnit = (unit: string) => {
  const plurals: Record<string, string> = {
    Box: "Boxes",
    Pack: "Packs",
    Package: "Packages",
    Strip: "Strips",
    Ampoule: "Ampoules",
    Vial: "Vials",
    Suppository: "Suppositories",
    Sachet: "Sachets",
    Bottle: "Bottles",
    Tube: "Tubes",
    Inhaler: "Inhalers",
    Patch: "Patches",
  };

  if (!unit) return "Units";

  return plurals[unit] ?? `${unit}s`;
};

const formatStockQuantity = (
  quantity: number,
  baseUnit?: string,
  packageUnit?: string,
  unitsPerPackage?: number
) => {
  const base = baseUnit || "Units";
  const pack = packageUnit || base;
  const conversion = Math.max(1, unitsPerPackage ?? 1);

  if (conversion === 1 || pack === base) {
    return `${quantity} ${pluralizeUnit(base)}`;
  }

  if (quantity === 0) {
    return `0 ${pluralizeUnit(base)}`;
  }

  const fullPackages = Math.floor(quantity / conversion);
  const remainingUnits = quantity % conversion;

  const parts: string[] = [];

  if (fullPackages > 0) {
    parts.push(`${fullPackages} ${pluralizeUnit(pack)}`);
  }

  if (remainingUnits > 0) {
    parts.push(`${remainingUnits} ${pluralizeUnit(base)}`);
  }

  return `${parts.join(" + ")} (${quantity} ${pluralizeUnit(base)})`;
};

const formatLabel = (value?: string) => {
  if (!value) return "";
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

const formatIngredientBreakdown = (
  medicine: Medicine,
  t: (key: string) => string
) => {
  const details = medicine.ingredientDetails ?? [];
  const names = medicine.activeIngredients ?? [];

  if (details.length > 0) {
    return details.map((detail) => {
      const strengthPart =
        detail.strength !== undefined && detail.strength !== null
          ? `${detail.strength}${detail.strengthUnit ? ` ${t(detail.strengthUnit)}` : ""}`
          : "";

      const basisPart =
        detail.perAmount !== undefined && detail.perAmount !== null
          ? ` / ${detail.perAmount}${detail.perUnit ? ` ${t(detail.perUnit)}` : ""}`
          : detail.perUnit
            ? ` / ${t(detail.perUnit)}`
            : "";

      return {
        name: detail.name,
        dosage: `${strengthPart}${basisPart}`.trim(),
      };
    });
  }

  return names.map((name) => ({
    name,
    dosage: "",
  }));
};

// -----------------------------
// Medicine Details Page
// -----------------------------

function MedicineDetailsPage() {
  const { t } = useLanguage();
  const { medicineId } = useParams();
  const navigate = useNavigate();

  const medicine = useSelector((state: RootState) =>
    state.medicines.items.find((item) => item.id === medicineId)
  );

  const stockBatches = useSelector(
    (state: RootState) => state.medicines.stockBatches
  );

  const purchases = useSelector(
    (state: RootState) => state.purchases.items
  );

  const lowStockThreshold = useSelector(
    (state: RootState) => state.medicines.lowStockThreshold
  );

  const suppliers = useSelector(
    (state: RootState) => state.suppliers.items
  );

  if (!medicine) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Package
          className="mx-auto mb-4 text-slate-400 dark:text-slate-500"
          size={40}
        />

        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          <T text="Medicine Not Found" />
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          <T text="The medicine you're looking for doesn't exist or may have been deleted." />
        </p>

        <button
          type="button"
          onClick={() => navigate("/inventory")}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          <ArrowLeft size={16} className="rtl:rotate-180" />
          <T text="Back to Inventory" />
        </button>
      </section>
    );
  }

  const medicineBatches = stockBatches.filter(
    (batch) => batch.medicineId === medicine.id
  );

  const availableBatches = medicineBatches.filter(
    (batch) => batch.remainingQuantity > 0
  );

  const totalStock = availableBatches.reduce(
    (total, batch) => total + batch.remainingQuantity,
    0
  );

  const isPackaged = Boolean(medicine.packageUnit);
  const unitsPerPackage = isPackaged
    ? Math.max(1, medicine.unitsPerPackage ?? 1)
    : 1;

  const thresholdInBaseUnits = lowStockThreshold * unitsPerPackage;

  const ingredientItems = formatIngredientBreakdown(medicine, t);

  const packagingSummary = isPackaged
    ? `${t("Packaged")} (${unitsPerPackage} ${translateUnitText(
        pluralizeUnit(medicine.baseUnit || "Units"),
        t
      )} / ${t("Package")})`
    : `${t("Single Unit")} (${translateUnitText(
        medicine.baseUnit || "Unit",
        t
      )})`;

  const medicinePurchases = purchases
    .filter((invoice) =>
      invoice.items.some((item) => item.medicineId === medicine.id)
    )
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

  return (
    <section className="space-y-6 text-start">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate("/inventory")}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-[#5EE9B5]"
      >
        <ArrowLeft size={18} className="rtl:rotate-180" />
        <T text="Back to Inventory" />
      </button>

      {/* Page Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-[#062e24] dark:text-[#5EE9B5]">
            <Package size={28} />
          </div>

          <div>
            <p className="text-sm font-medium text-emerald-600 dark:text-[#5EE9B5]">
              <T text="Medicine Details" />
            </p>

            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {medicine.name}
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              <T text={medicine.category} />
            </p>
          </div>
        </div>

        {(medicine.dosageForm || medicine.releaseType) && (
          <div className="flex flex-wrap gap-2">
            {medicine.dosageForm && (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-[#5EE9B5]/30 dark:bg-[#062e24] dark:text-[#5EE9B5]">
                {t(formatLabel(medicine.dosageForm))}
              </span>
            )}
            {medicine.releaseType && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {t(formatLabel(medicine.releaseType))}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Medicine Overview */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          <T text="Medicine Overview" />
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Barcode */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
                <Barcode size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Barcode" />
                </p>
                <p
                  dir="ltr"
                  className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100"
                >
                  {medicine.barcode || "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Category */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-2.5 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300">
                <Tag size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Category" />
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {medicine.category ? <T text={medicine.category} /> : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Dosage Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-teal-50 p-2.5 text-teal-600 dark:bg-teal-950/60 dark:text-teal-300">
                <Pill size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Dosage Form" />
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {medicine.dosageForm
                    ? t(formatLabel(medicine.dosageForm))
                    : t("Not specified")}
                </p>
              </div>
            </div>
          </div>

          {/* Route */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-300">
                <Route size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Route" />
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {medicine.route
                    ? t(formatLabel(medicine.route))
                    : t("Not specified")}
                </p>
              </div>
            </div>
          </div>

          {/* Release Type */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300">
                <Layers size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Release Type" />
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {medicine.releaseType
                    ? t(formatLabel(medicine.releaseType))
                    : t("Not specified")}
                </p>
              </div>
            </div>
          </div>

          {/* Packaging */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300">
                <Box size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Packaging" />
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {packagingSummary}
                </p>
              </div>
            </div>
          </div>

          {/* Active Ingredients */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                <FlaskConical size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Active Ingredients" />
                </p>

                {ingredientItems.length > 0 ? (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {ingredientItems.map((item, idx) => (
                      <span
                        key={`${item.name}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
                      >
                        <span>{item.name}</span>
                        {item.dosage && (
                          <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-slate-900 dark:text-amber-300">
                            {item.dosage}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                    {t("Not specified")}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Manufacturer */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Building2 size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Manufacturer" />
                </p>

                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {medicine.manufacturer?.trim() || t("Not specified")}
                </p>
              </div>
            </div>
          </div>

          {/* Selling Price */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-[#062e24] dark:text-[#5EE9B5]">
                <Package size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <T text="Selling Price" />
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(medicine.sellingPrice)} <T text="EGP" />
                  {isPackaged ? ` / ${t("Package")}` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Low Stock Alert Threshold */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <T text="Low Stock Alert Threshold" />
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {translateUnitText(
                formatStockQuantity(
                  thresholdInBaseUnits,
                  medicine.baseUnit,
                  medicine.packageUnit,
                  medicine.unitsPerPackage
                ),
                t
              )}
            </p>
          </div>

          {/* Available Stock */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <T text="Available Stock" />
            </p>

            <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-[#5EE9B5]">
              {translateUnitText(
                formatStockQuantity(
                  totalStock,
                  medicine.baseUnit,
                  medicine.packageUnit,
                  medicine.unitsPerPackage
                ),
                t
              )}
            </p>
          </div>

          {/* Active Stock Batches */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <T text="Active Stock Batches" />
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {availableBatches.length}
            </p>
          </div>
        </div>
      </div>

      {/* Stock Batches */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Package
              className="shrink-0 text-emerald-600 dark:text-[#5EE9B5]"
              size={21}
            />

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                <T text="Stock Batches" />
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                <T text="Available quantities and expiry dates for each batch." />
              </p>
            </div>
          </div>
        </div>

        {availableBatches.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Expiry Date" />
                  </th>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Received Qty" />
                  </th>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Remaining Qty" />
                  </th>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Purchase Price" />
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {availableBatches
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(a.expiryDate).getTime() -
                      new Date(b.expiryDate).getTime()
                  )
                  .map((batch) => (
                    <tr
                      key={batch.id}
                      className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-start text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={16}
                            className="shrink-0 text-slate-400"
                          />
                          <span>{formatDate(batch.expiryDate)}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-start text-slate-700 dark:text-slate-300">
                        {translateUnitText(
                          formatStockQuantity(
                            batch.quantity,
                            batch.baseUnit,
                            batch.packageUnit,
                            batch.unitsPerPackage
                          ),
                          t
                        )}
                      </td>

                      <td className="px-6 py-4 text-start">
                        <span className="font-semibold text-emerald-600 dark:text-[#5EE9B5]">
                          {translateUnitText(
                            formatStockQuantity(
                              batch.remainingQuantity,
                              batch.baseUnit,
                              batch.packageUnit,
                              batch.unitsPerPackage
                            ),
                            t
                          )}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-start text-slate-700 dark:text-slate-300">
                        {formatCurrency(batch.purchasePrice)}{" "}
                        <T text="EGP" />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <Package
              className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
              size={36}
            />

            <p className="font-medium text-slate-700 dark:text-slate-300">
              <T text="No available stock batches" />
            </p>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              <T text="There are currently no remaining quantities for this medicine." />
            </p>
          </div>
        )}
      </div>

      {/* Purchase History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <FileText
              className="shrink-0 text-emerald-600 dark:text-[#5EE9B5]"
              size={21}
            />

            <div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                <T text="Purchase History" />
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                <T text="Previous invoices containing this medicine." />
              </p>
            </div>
          </div>
        </div>

        {medicinePurchases.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Invoice Number" />
                  </th>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Supplier" />
                  </th>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Date" />
                  </th>
                  <th className="px-6 py-4 text-start font-semibold">
                    <T text="Purchased Qty" />
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {medicinePurchases.map((invoice) => {
                  const matchingItems = invoice.items.filter(
                    (item) => item.medicineId === medicine.id
                  );

                  return (
                    <tr
                      key={invoice.id}
                      className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-start font-medium text-slate-900 dark:text-slate-100">
                        {invoice.invoiceNumber}
                      </td>

                      <td className="px-6 py-4 text-start text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-2">
                          <Building2
                            size={16}
                            className="shrink-0 text-slate-400"
                          />
                          <span>
                            {suppliers.find(
                              (supplier: Supplier) =>
                                supplier.id === invoice.supplierId
                            )?.name ?? t("Unknown supplier")}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-start text-slate-700 dark:text-slate-300">
                        {formatDate(invoice.date)}
                      </td>

                      <td className="px-6 py-4 text-start font-semibold text-slate-900 dark:text-slate-100">
                        <div className="space-y-1">
                          {matchingItems.map((item) => (
                            <p key={item.id}>
                              {item.packageQuantity}{" "}
                              {translateUnitText(
                                pluralizeUnit(item.packageUnit),
                                t
                              )}
                            </p>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <FileText
              className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
              size={36}
            />

            <p className="font-medium text-slate-700 dark:text-slate-300">
              <T text="No purchase history" />
            </p>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              <T text="No purchase invoices have been recorded for this medicine yet." />
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default MedicineDetailsPage;