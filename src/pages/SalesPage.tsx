import { T, useLanguage } from "../i18n/LanguageProvider";
import { useEffect, useMemo, useState } from "react";
import { Search, FileText, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import PaginationFooter from "../components/common/PaginationFooter";

import type { RootState } from "../store/store";
import type { PaymentType, Sale } from "../types/sale";
import { getSaleReturnStatus } from "../utils/returnCalculations";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

type DateFilter = "all" | "today" | "last7days" | "thisMonth";

type PaymentMethodFilter = "all" | PaymentType;

type PaymentStatusFilter =
  | "all"
  | "paid"
  | "partial"
  | "unpaid";

type PaymentStatus = "paid" | "partial" | "unpaid";

// Determine the payment status from the invoice amounts.
function getPaymentStatus(sale: Sale): PaymentStatus {
  if (sale.remainingBalance <= 0) {
    return "paid";
  }

  if (sale.amountReceived <= 0) {
    return "unpaid";
  }

  return "partial";
}

function getPaymentMethodLabel(method: PaymentType) {
  switch (method) {
    case "cash":
      return "Cash";
    case "electronic":
      return "Electronic";
    case "partial":
      return "Partial";
  }
}

function getPaymentMethodStyle(method: PaymentType) {
  switch (method) {
    case "cash":
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    case "electronic":
      return "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300";
    case "partial":
      return "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";
  }
}

function SalesPage() {
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [methodFilter, setMethodFilter] =
    useState<PaymentMethodFilter>("all");
  const [paymentFilter, setPaymentFilter] =
    useState<PaymentStatusFilter>("all");
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const sales = useSelector(
    (state: RootState) => state.sales.items
  );

  const returns = useSelector(
    (state: RootState) => state.returns.items
  );

  const filteredSales = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const today = new Date();

    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const last7DaysStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 6
    );

    const monthStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );

    return sales
      .filter((sale) => {
        const matchesSearch =
          sale.invoiceNumber.toLowerCase().includes(query) ||
          (sale.customerName ?? "")
            .toLowerCase()
            .includes(query) ||
          (sale.paymentReference ?? "")
            .toLowerCase()
            .includes(query);

        const saleDate = new Date(sale.createdAt);

        if (Number.isNaN(saleDate.getTime())) {
          return false;
        }

        let matchesDate = true;

        if (dateFilter === "today") {
          matchesDate = saleDate >= todayStart && saleDate <= today;
        } else if (dateFilter === "last7days") {
          matchesDate =
            saleDate >= last7DaysStart && saleDate <= today;
        } else if (dateFilter === "thisMonth") {
          matchesDate =
            saleDate >= monthStart && saleDate <= today;
        }

        const matchesMethod =
          methodFilter === "all" ||
          sale.paymentType === methodFilter;

        const status = getPaymentStatus(sale);

        const matchesPayment =
          paymentFilter === "all" ||
          status === paymentFilter;

        return (
          matchesSearch &&
          matchesDate &&
          matchesMethod &&
          matchesPayment
        );
      })
      .slice()
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [sales, searchQuery, dateFilter, methodFilter, paymentFilter]);

  const totalItems = filteredSales.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    dateFilter,
    methodFilter,
    paymentFilter,
    totalItems,
    pageSize,
  ]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedSales = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredSales.slice(startIndex, startIndex + pageSize);
  }, [filteredSales, currentPage, pageSize]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-EG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  const formatDateTime = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date || "—";
    }

    const formattedDate = parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const formattedTime = parsedDate.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    return `${formattedDate} · ${formattedTime}`;
  };

  const getPaymentStatusStyle = (status: PaymentStatus) => {
    switch (status) {
      case "paid":
        return "bg-emerald-50 text-emerald-700 dark:bg-[#062e24] dark:text-[#5EE9B5]";

      case "partial":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";

      case "unpaid":
        return "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300";
    }
  };

  const getPaymentStatusLabel = (status: PaymentStatus) => {
    switch (status) {
      case "paid":
        return "Paid";

      case "partial":
        return "Partially Paid";

      case "unpaid":
        return "Unpaid";
    }
  };

  const getReturnStatusStyle = (
    status: "none" | "partial" | "full"
  ) => {
    switch (status) {
      case "none":
        return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";

      case "partial":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300";

      case "full":
        return "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300";
    }
  };

  const getReturnStatusLabel = (
    status: "none" | "partial" | "full"
  ) => {
    switch (status) {
      case "none":
        return "No Returns";

      case "partial":
        return "Partially Returned";

      case "full":
        return "Fully Returned";
    }
  };

  return (
    <div className="min-w-0 text-start">
      {/* Sales List */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center dark:border-slate-800">

          {/* Search */}
          <div className="relative w-full lg:max-w-md">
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
              placeholder={t("Search by invoice number or customer...")}
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 ps-10 pe-4 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value as DateFilter)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
            >
              <option value="all">
                <T text="All Dates" />
              </option>
              <option value="today">
                <T text="Today" />
              </option>
              <option value="last7days">
                <T text="Last 7 Days" />
              </option>
              <option value="thisMonth">
                <T text="This Month" />
              </option>
            </select>

            <select
              value={methodFilter}
              onChange={(event) =>
                setMethodFilter(
                  event.target.value as PaymentMethodFilter
                )
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
            >
              <option value="all">
                <T text="All Methods" />
              </option>
              <option value="cash">
                <T text="Cash" />
              </option>
              <option value="electronic">
                <T text="Electronic" />
              </option>
              <option value="partial">
                <T text="Partial" />
              </option>
            </select>

            <select
              value={paymentFilter}
              onChange={(event) =>
                setPaymentFilter(
                  event.target.value as PaymentStatusFilter
                )
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
            >
              <option value="all">
                <T text="All Payments" />
              </option>
              <option value="paid">
                <T text="Paid" />
              </option>
              <option value="partial">
                <T text="Partially Paid" />
              </option>
              <option value="unpaid">
                <T text="Unpaid" />
              </option>
            </select>

          </div>
        </div>

        {/* Table */}
        {filteredSales.length === 0 ? (
          <div className="px-6 py-16 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-400">
              <FileText size={23} />
            </div>

            <h2 className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-100">
              {sales.length === 0
                ? t("No sales yet")
                : t("No matching sales")}
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {sales.length === 0
                ? t("Completed sales will appear here.")
                : t("Try changing your search or filters.")}
            </p>

          </div>
        ) : (
          <div className="max-h-136 w-full overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden">

            <table className="w-full min-w-235 border-collapse text-start text-sm">

              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/95">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Invoice #" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Customer" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Date & Time" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Method" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Total" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Received" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Balance" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Status" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Return Status" />
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <T text="Actions" />
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                {paginatedSales.map((sale) => {
                  const returnStatus = getSaleReturnStatus(sale, returns);
                  const status = getPaymentStatus(sale);

                  return (
                    <tr
                      key={sale.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-[#192642]"
                    >

                      <td className="whitespace-nowrap px-5 py-3.5 text-start font-semibold text-slate-900 dark:text-slate-100">
                        <span dir="ltr" className="inline-block">
                          #{sale.invoiceNumber}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                        {sale.customerName || t("Walk-in Customer")}
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                        <span dir="ltr" className="inline-block">
                          {formatDateTime(sale.createdAt)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getPaymentMethodStyle(sale.paymentType)}`}
                        >
                          {t(getPaymentMethodLabel(sale.paymentType))}
                        </span>
                        {sale.paymentReference && (
                          <p
                            dir="ltr"
                            className="mt-1 max-w-36 truncate text-start text-xs text-slate-400 dark:text-slate-500"
                          >
                            {sale.paymentReference}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(sale.total)}
                        <span className="ms-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                          <T text="EGP" />
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                        {formatCurrency(sale.amountReceived)}
                        <span className="ms-1 text-xs text-slate-500 dark:text-slate-400">
                          <T text="EGP" />
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start font-medium text-slate-700 dark:text-slate-200">
                        {formatCurrency(sale.remainingBalance)}
                        <span className="ms-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                          <T text="EGP" />
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getPaymentStatusStyle(status)}`}
                        >
                          {t(getPaymentStatusLabel(status))}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getReturnStatusStyle(returnStatus)}`}
                        >
                          {t(getReturnStatusLabel(returnStatus))}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-start">
                        <Link
                          to={`/sales/${sale.id}`}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 dark:text-[#5EE9B5] dark:hover:bg-[#062e24]"
                        >
                          <Eye size={16} />
                          <T text="View" />
                        </Link>
                      </td>

                    </tr>
                  );
                })}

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
    </div>
  );
}

export default SalesPage;