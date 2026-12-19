import { T, useLanguage } from "../i18n/LanguageProvider";
import { translateAlertMessage } from "../i18n/alertTranslations";

import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PackageX, AlertTriangle } from "lucide-react";

import type { AppDispatch, RootState } from "../store/store";
import { markAlertsAsViewed } from "../store/notificationsSlice";

import { getMedicineAlerts } from "../utils/medicineAlerts";
import { getCustomerAlerts } from "../utils/customerAlerts";
import type { MedicineAlert } from "../utils/medicineAlerts";

import PaginationFooter from "../components/common/PaginationFooter";
import DisposeStockModal from "../components/medicines/DisposeStockModal";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

const panelClass =
  "min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition dark:border-slate-800/90 dark:bg-[#0f172a] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_14px_32px_-16px_rgba(0,0,0,0.85)]";

function AlertsPage() {
  const { t } = useLanguage();

  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedDisposal, setSelectedDisposal] =
    useState<MedicineAlert | null>(null);
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const dispatch = useDispatch<AppDispatch>();

  const filterOptions = [
    "All",
    "Low Stock",
    "Out of Stock",
    "Expiring Soon",
    "Expired",
    "Payment Due Soon",
    "Payment Overdue",
  ];

  const medicines = useSelector(
    (state: RootState) => state.medicines.items
  );

  const stockBatches = useSelector(
    (state: RootState) => state.medicines.stockBatches
  );

  const customers = useSelector(
    (state: RootState) => state.customers.items
  );

  const customerTransactions = useSelector(
    (state: RootState) => state.customerTransactions.items
  );

  // Get the currently open shift
  const activeShift = useSelector((state: RootState) =>
    state.shifts.items.find(
      (shift) => String(shift.status ?? "").toLowerCase() === "open"
    )
  );

  const employeeName = activeShift?.employeeName ?? "";
  const hasOpenShift = employeeName.trim().length > 0;

  // Generate and combine medicine and customer alerts
  const alerts = useMemo(() => {
    const medicineAlerts = getMedicineAlerts(medicines, stockBatches);
    const customerAlerts = getCustomerAlerts(customers, customerTransactions);

    return [...medicineAlerts, ...customerAlerts];
  }, [medicines, stockBatches, customers, customerTransactions]);

  // Mark all currently active alerts as viewed
  useEffect(() => {
    if (alerts.length === 0) return;

    dispatch(markAlertsAsViewed(alerts.map((alert) => alert.id)));
  }, [dispatch, alerts]);

  // Apply selected filter
  const filteredAlerts = useMemo(
    () =>
      activeFilter === "All"
        ? alerts
        : alerts.filter(
            (alert) =>
              String(alert.status ?? "").toLowerCase() ===
              activeFilter.toLowerCase()
          ),
    [alerts, activeFilter]
  );

  const totalItems = filteredAlerts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, totalItems, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedAlerts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAlerts.slice(startIndex, startIndex + pageSize);
  }, [filteredAlerts, currentPage, pageSize]);

  // Find the medicine and non-empty batches for the selected disposal
  const disposalMedicine = selectedDisposal
    ? medicines.find(
        (medicine) => medicine.id === selectedDisposal.medicineId
      )
    : undefined;

  const disposalBatches = selectedDisposal
    ? stockBatches.filter(
        (batch) =>
          batch.medicineId === selectedDisposal.medicineId &&
          batch.remainingQuantity > 0
      )
    : [];

  const handleDisposeSuccess = () => {
    setSelectedDisposal(null);
  };

  return (
    <section className="min-w-0 space-y-4 text-start sm:space-y-6">
      {/* Alert Summary */}
      <div className={`${panelClass} p-4 sm:p-5`}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-300">
              <T text="Active Alerts" />
            </p>

            <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl dark:text-slate-100">
              {filteredAlerts.length}
            </p>
          </div>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 sm:h-11 sm:w-11 dark:bg-red-950/70 dark:text-red-300">
            <AlertTriangle size={20} className="sm:w-5.5 sm:h-5.5" />
          </div>
        </div>
      </div>

      {/* No Open Shift Notice */}
      {!hasOpenShift && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 sm:text-sm dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle size={18} className="shrink-0" />
          <span className="min-w-0 wrap-break-word">
            <T text="Open a shift to enable stock disposal actions." />
          </span>
        </div>
      )}

      {/* Alerts List */}
      <div className={panelClass}>
        <div className="border-b border-slate-100 p-4 sm:p-6 dark:border-slate-800/90">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            <T text="All Alerts" />
          </h2>

          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
            <T text="Review medicines with stock or expiry issues, and customer payment deadlines" />
          </p>

          {/* Filters */}
          <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto overscroll-x-contain px-1 pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {filterOptions.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 sm:text-sm ${
                  activeFilter === filter
                    ? "bg-emerald-600 text-white dark:bg-[#062e24] dark:text-[#5EE9B5]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {t(filter)}
              </button>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="max-h-136 min-w-0 space-y-2.5 overflow-y-auto overscroll-contain p-4 scrollbar-none [&::-webkit-scrollbar]:hidden sm:space-y-3 sm:p-6">
          {paginatedAlerts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-800">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-100">
                <T text="No alerts" />
              </p>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
                <T text="Everything looks good right now." />
              </p>
            </div>
          ) : (
            paginatedAlerts.map((alert) => {
              const normalizedStatus = String(alert.status ?? "")
                .trim()
                .toLowerCase();

              const isExpiredAlert = normalizedStatus === "expired";
              const isExpiringSoonAlert =
                normalizedStatus === "expiring soon" ||
                normalizedStatus === "expiring_soon";

              const statusClassName =
                isExpiredAlert ||
                normalizedStatus === "out of stock" ||
                normalizedStatus === "payment overdue"
                  ? "bg-red-50 text-red-700 border border-red-200/70 dark:bg-red-950/75 dark:text-red-300 dark:border-red-500/30"
                  : isExpiringSoonAlert ||
                      normalizedStatus === "payment due soon"
                    ? "bg-orange-50 text-orange-700 border border-orange-200/70 dark:bg-orange-950/75 dark:text-orange-300 dark:border-orange-500/30"
                    : "bg-amber-50 text-amber-700 border border-amber-200/70 dark:bg-amber-950/75 dark:text-amber-300 dark:border-amber-500/30";

              const hasMedicine =
                "medicineId" in alert && Boolean(alert.medicineId);

              const alertBatchId =
                "batchId" in alert && alert.batchId
                  ? alert.batchId
                  : undefined;

              const targetBatch = alertBatchId
                ? stockBatches.find((batch) => batch.id === alertBatchId)
                : undefined;

              const hasMedicineStock = hasMedicine
                ? stockBatches.some(
                    (batch) =>
                      batch.medicineId === alert.medicineId &&
                      batch.remainingQuantity > 0
                  )
                : false;

              const hasRemainingStock = targetBatch
                ? targetBatch.remainingQuantity > 0
                : hasMedicineStock;

              const canDispose =
                hasMedicine && isExpiredAlert && hasRemainingStock;

              return (
                <article
                  key={alert.id}
                  className="flex min-w-0 max-w-full flex-col items-start justify-between gap-2.5 overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3 transition hover:border-emerald-200 sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-3.5 dark:border-slate-800/80 dark:bg-[#131d33] dark:hover:border-[#5EE9B5]/35 dark:hover:bg-[#192642]"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word font-medium text-slate-900 dark:text-slate-100">
                      {"medicine" in alert ? alert.medicine : alert.customer}
                    </h3>

                    <p className="mt-1 wrap-break-word text-xs text-slate-500 sm:text-sm dark:text-slate-300">
                      {translateAlertMessage(alert.message, t)}
                    </p>
                  </div>

                  <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
                    <span
                      className={`max-w-full shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusClassName}`}
                    >
                      {t(alert.status)}
                    </span>

                    {canDispose && (
                      <button
                        type="button"
                        disabled={!hasOpenShift}
                        onClick={() => setSelectedDisposal(alert)}
                        title={
                          !hasOpenShift
                            ? t("Open a shift to dispose stock")
                            : t("Dispose expired stock")
                        }
                        aria-label={t("Dispose expired stock")}
                        className="action-btn-danger inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <PackageX size={14} />
                        <T text="Dispose" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        <PaginationFooter
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Disposal Modal */}
      {selectedDisposal && disposalMedicine && (
        <DisposeStockModal
          key={selectedDisposal.batchId ?? selectedDisposal.medicineId}
          medicine={disposalMedicine}
          batches={disposalBatches}
          employeeName={employeeName}
          initialBatchId={selectedDisposal.batchId}
          defaultReason="expired"
          onClose={() => setSelectedDisposal(null)}
          onSuccess={handleDisposeSuccess}
        />
      )}
    </section>
  );
}

export default AlertsPage;