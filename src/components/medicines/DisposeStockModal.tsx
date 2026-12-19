import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { X, Trash2, Package, AlertCircle } from "lucide-react";

import { T, useLanguage } from "../../i18n/LanguageProvider";
import { translateUnitText } from "../../i18n/alertTranslations";
import type { Medicine, StockBatch } from "../../types/medicine";
import type { DisposalReason } from "../../types/disposalTypes";

import type { AppDispatch } from "../../store/store";
import { createDisposal } from "../../store/disposalsSlice";

import Button from "../common/Button";

type DisposeStockModalProps = {
  medicine: Medicine;
  batches: StockBatch[];
  employeeName: string;
  initialBatchId?: string;
  defaultReason?: DisposalReason;
  onClose: () => void;
  onSuccess: () => void;
};

const disposalReasons: {
  value: DisposalReason;
  label: string;
}[] = [
  { value: "expired", label: "Expired" },
  { value: "damaged", label: "Damaged" },
  { value: "broken", label: "Broken" },
  { value: "contaminated", label: "Contaminated" },
  { value: "recalled", label: "Recalled" },
  { value: "storage-issue", label: "Storage Issue" },
  { value: "quality-issue", label: "Quality Issue" },
  { value: "other", label: "Other" },
];

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB");
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function DisposeStockModal({
  medicine,
  batches,
  employeeName,
  initialBatchId,
  defaultReason = "expired",
  onClose,
  onSuccess,
}: DisposeStockModalProps) {
  const { t } = useLanguage();
  const dispatch = useDispatch<AppDispatch>();

  const availableBatches = batches.filter(
    (batch) => batch.remainingQuantity > 0
  );

  const [selectedBatchId, setSelectedBatchId] = useState(() => {
    if (
      initialBatchId &&
      availableBatches.some((batch) => batch.id === initialBatchId)
    ) {
      return initialBatchId;
    }

    return availableBatches[0]?.id ?? "";
  });

  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState<DisposalReason>(defaultReason);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedBatch = availableBatches.find(
    (batch) => batch.id === selectedBatchId
  );

  const parsedQuantity = Number(quantity);

  const unitsPerPackage = Math.max(
    1,
    selectedBatch?.unitsPerPackage ?? 1
  );

  const costPerBaseUnit = selectedBatch
    ? selectedBatch.purchasePrice / unitsPerPackage
    : 0;

  const disposalCost =
    parsedQuantity > 0 && Number.isFinite(parsedQuantity)
      ? parsedQuantity * costPerBaseUnit
      : 0;

  const isValidQuantity =
    Number.isInteger(parsedQuantity) &&
    parsedQuantity > 0 &&
    !!selectedBatch &&
    parsedQuantity <= selectedBatch.remainingQuantity;

  const hasEmployee = employeeName.trim().length > 0;

  const isValid =
    !!selectedBatch &&
    isValidQuantity &&
    !!reason &&
    hasEmployee &&
    (reason !== "other" || notes.trim().length > 0);

  const translatedUnit = medicine.baseUnit
    ? translateUnitText(medicine.baseUnit, t)
    : t("unit");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    if (!hasEmployee) {
      setError("An open shift is required to record stock disposal.");
      return;
    }

    if (!isValid || !selectedBatch) {
      setError("Please check the disposal information.");
      return;
    }

    try {
      setIsSubmitting(true);

      await dispatch(
        createDisposal({
          medicineId: medicine.id,
          batchId: selectedBatch.id,
          quantity: parsedQuantity,
          reason,
          notes: notes.trim() || undefined,
          employeeName: employeeName.trim(),
        })
      ).unwrap();

      onSuccess();
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : "Unable to complete stock disposal."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-[1px] sm:p-4">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Pinned Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/70 dark:text-red-400">
              <Trash2 size={18} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                <T text="Dispose Stock" />
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                <T text="Record damaged, expired, or unusable stock." />
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={t("Close modal")}
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Scrollable Body */}
          <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5 sm:px-5">
            {/* Missing Employee / Open Shift Warning */}
            {!hasEmployee && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>
                  <T text="An open shift is required to record stock disposal." />
                </span>
              </div>
            )}

            {/* Medicine Summary Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Package size={14} />
                  <T text="Medicine" />
                </div>

                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {medicine.name}
                </p>
              </div>

              <div className="text-end text-xs text-slate-500 dark:text-slate-400">
                <T text="Total stock" />
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  {medicine.quantity.toLocaleString("en-EG")} {translatedUnit}
                </p>
              </div>
            </div>

            {/* Batch Selection */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 sm:text-sm">
                  <T text="Select Stock Batch" />
                </label>

                {selectedBatch && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    <T text="Available" />:{" "}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {selectedBatch.remainingQuantity.toLocaleString("en-EG")}{" "}
                      {translatedUnit}
                    </strong>
                  </span>
                )}
              </div>

              <select
                value={selectedBatchId}
                onChange={(event) => {
                  setSelectedBatchId(event.target.value);
                  setQuantity("1");
                  setError("");
                }}
                disabled={isSubmitting || availableBatches.length === 0}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#5EE9B5]"
              >
                {availableBatches.length === 0 && (
                  <option value="">{t("No available batches")}</option>
                )}

                {availableBatches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {t("Expiry")}: {formatDate(batch.expiryDate)}
                    {" — "}
                    {batch.remainingQuantity.toLocaleString("en-EG")}{" "}
                    {translatedUnit} ({t("Remaining")})
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity + Reason Side by Side on sm+ */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 sm:text-sm">
                    <T text="Quantity to Dispose" />
                  </label>

                  {selectedBatch && selectedBatch.remainingQuantity > 1 && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setQuantity(String(selectedBatch.remainingQuantity));
                        setError("");
                      }}
                      className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      <T text="Dispose All" /> (
                      {selectedBatch.remainingQuantity.toLocaleString("en-EG")})
                    </button>
                  )}
                </div>

                <input
                  type="number"
                  dir="ltr"
                  min="1"
                  max={selectedBatch?.remainingQuantity ?? 0}
                  step="1"
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value);
                    setError("");
                  }}
                  disabled={!selectedBatch || isSubmitting}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-start text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#5EE9B5]"
                  placeholder={t("Enter quantity")}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200 sm:text-sm">
                  <T text="Disposal Reason" />
                </label>

                <select
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value as DisposalReason);
                    setError("");
                  }}
                  disabled={isSubmitting}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#5EE9B5]"
                >
                  {disposalReasons.map((item) => (
                    <option key={item.value} value={item.value}>
                      {t(item.label)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-200 sm:text-sm">
                <T text={reason === "other" ? "Description" : "Notes"} />
                {reason === "other" && (
                  <span className="ms-1 text-red-500">*</span>
                )}
              </label>

              <textarea
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setError("");
                }}
                disabled={isSubmitting}
                rows={2}
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-[#5EE9B5]"
                placeholder={t(
                  reason === "other"
                    ? "Describe the reason for disposal..."
                    : "Optional notes..."
                )}
              />
            </div>

            {/* Cost Summary */}
            {selectedBatch && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 dark:border-amber-900/60 dark:bg-amber-950/40">
                <div>
                  <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                    <T text="Estimated Disposal Cost" />
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300/80">
                    {formatCurrency(costPerBaseUnit)} <T text="per unit" />
                  </p>
                </div>

                <p className="text-lg font-bold text-amber-900 dark:text-amber-100">
                  {formatCurrency(disposalCost)} <T text="EGP" />
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 sm:text-sm">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{t(error)}</span>
              </div>
            )}
          </div>

          {/* Pinned Footer */}
          <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-5">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              <T text="Cancel" />
            </Button>

            <Button type="submit" disabled={!isValid || isSubmitting}>
              <Trash2 size={16} />

              <span className="ms-2">
                <T
                  text={
                    isSubmitting ? "Processing..." : "Confirm Disposal"
                  }
                />
              </span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DisposeStockModal;