import { T, useLanguage } from "../i18n/LanguageProvider";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, FileText, Eye, Pencil, Trash2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";

import type { RootState, AppDispatch } from "../store/store";
import type { PurchaseInvoice } from "../types/purchase";
import { deletePurchaseInvoice } from "../store/purchaseThunks";

import PaginationFooter from "../components/common/PaginationFooter";
import PurchaseInvoiceModal from "../components/purchases/PurchaseInvoiceModal";
import PurchaseInvoiceDetails from "../components/purchases/PurchaseInvoiceDetails";
import DeleteConfirmationModal from "../components/common/DeleteConfirmationModal";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

function PurchasesPage() {
  const { t, language } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] =
    useState<PurchaseInvoice | null>(null);

  const [editingInvoice, setEditingInvoice] =
    useState<PurchaseInvoice | null>(null);
  const [invoiceToDelete, setInvoiceToDelete] =
    useState<PurchaseInvoice | null>(null);

  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const dispatch = useDispatch<AppDispatch>();

  const purchases = useSelector(
    (state: RootState) => state.purchases.items
  );

  const medicines = useSelector(
    (state: RootState) => state.medicines.items
  );

  const filteredPurchases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return purchases
      .filter(
        (invoice) =>
          invoice.invoiceNumber.toLowerCase().includes(query) ||
          invoice.supplierName.toLowerCase().includes(query)
      )
      .slice()
      .sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime()
      );
  }, [purchases, searchQuery]);

  const totalItems = filteredPurchases.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, totalItems, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedPurchases = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredPurchases.slice(startIndex, startIndex + pageSize);
  }, [filteredPurchases, currentPage, pageSize]);

  const calculateInvoiceTotal = (
    invoice: PurchaseInvoice
  ) => {
    return invoice.items.reduce((total, item) => {
      const itemTotal =
        item.packageQuantity *
        item.purchasePrice *
        (1 - item.discount / 100);

      return total + itemTotal;
    }, 0);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-EG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  const formatDate = (date: string) => {
    if (!date) return "—";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString(
      language === "ar" ? "ar-EG" : "en-GB"
    );
  };

  const handleDeleteInvoice = (invoice: PurchaseInvoice) => {
    try {
      dispatch(deletePurchaseInvoice(invoice.id));

      // Close the details modal if this invoice is currently open.
      if (selectedInvoice?.id === invoice.id) {
        setSelectedInvoice(null);
      }

      // Close the edit modal if this invoice is currently being edited.
      if (editingInvoice?.id === invoice.id) {
        setEditingInvoice(null);
        setIsModalOpen(false);
      }
    } catch (error) {
      alert(
        error instanceof Error
          ? t(error.message)
          : t("Failed to delete the purchase invoice.")
      );
    }
  };

  return (
    <div className="min-w-0 text-start">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
            <T text="Purchase Invoices" />
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingInvoice(null);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 dark:bg-[#062e24] dark:text-[#5EE9B5] dark:ring-1 dark:ring-[#5EE9B5]/30 dark:hover:bg-[#0a3c2f]"
        >
          <Plus size={17} />
          <T text="New Invoice" />
        </button>
      </div>

      {/* Invoice List */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Search */}
        <div className="border-b border-slate-100 p-4 sm:p-5 dark:border-slate-800">
          <div className="relative max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder={t("Search by invoice number or supplier...")}
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 ps-10 pe-4 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
            />
          </div>
        </div>

        {/* Table */}
        {filteredPurchases.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-400">
              <FileText size={23} />
            </div>

            <h2 className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-100">
              {t(
                purchases.length === 0
                  ? "No purchase invoices yet"
                  : "No matching invoices"
              )}
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t(
                purchases.length === 0
                  ? "Create your first purchase invoice to record incoming stock."
                  : "Try searching with another invoice number or supplier."
              )}
            </p>
          </div>
        ) : (
          <div className="max-h-136 w-full overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden">
            <table className="w-full min-w-180 border-collapse text-start text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/95">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Invoice #" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Supplier" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Date" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Total Amount" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Items" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Actions" />
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedPurchases.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-[#192642]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                      <span dir="ltr" className="inline-block">
                        #{invoice.invoiceNumber}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {invoice.supplierName || t("Unknown Supplier")}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      <span dir="ltr" className="inline-block">
                        {formatDate(invoice.date)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(
                        calculateInvoiceTotal(invoice)
                      )}{" "}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        <T text="EGP" />
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {invoice.items.length}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(invoice)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 dark:text-[#5EE9B5] dark:hover:bg-[#062e24]"
                        >
                          <Eye size={16} />
                          <T text="View" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingInvoice(invoice);
                            setIsModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Pencil size={16} />
                          <T text="Edit" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setInvoiceToDelete(invoice)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                        >
                          <Trash2 size={16} />
                          <T text="Delete" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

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

      {/* New Purchase Modal */}
      {isModalOpen && (
        <PurchaseInvoiceModal
          onClose={() => {
            setIsModalOpen(false);
            setEditingInvoice(null);
          }}
          invoice={editingInvoice ?? undefined}
        />
      )}

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <PurchaseInvoiceDetails
          invoice={selectedInvoice}
          medicines={medicines}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {invoiceToDelete && (
        <DeleteConfirmationModal
          title={t("Delete purchase invoice?")}
          message={t(
            "Are you sure you want to delete invoice #{invoiceNumber}? The remaining stock received from this invoice will also be removed from inventory."
          ).replace("{invoiceNumber}", invoiceToDelete.invoiceNumber)}
          onCancel={() => setInvoiceToDelete(null)}
          onConfirm={() => {
            handleDeleteInvoice(invoiceToDelete);
            setInvoiceToDelete(null);
          }}
        />
      )}
    </div>
  );
}

export default PurchasesPage;