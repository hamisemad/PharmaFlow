import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useEffect, useMemo, useState } from "react";
import { Search, Eye, RotateCcw } from "lucide-react";

import type { SaleReturn } from "../../types/saleReturn";

import PaginationFooter from "../common/PaginationFooter";
import ReturnSummaryCards from "./ReturnSummaryCards";
import ReturnDetailsModal from "./ReturnDetailsModal";

import {
    formatCurrency,
    formatDate,
} from "../../utils/returnFormatting";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

type ReturnsHistoryProps = {
    returns: SaleReturn[];
};

function ReturnsHistory({ returns }: ReturnsHistoryProps) {
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedReturn, setSelectedReturn] =
        useState<SaleReturn | null>(null);
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const filteredReturns = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return [...returns]
            .filter(
                (item) =>
                    item.returnNumber.toLowerCase().includes(query) ||
                    item.invoiceNumber.toLowerCase().includes(query) ||
                    (item.customerName ?? "").toLowerCase().includes(query)
            )
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            );
    }, [returns, searchQuery]);

    const totalItems = filteredReturns.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, totalItems, pageSize]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedReturns = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredReturns.slice(startIndex, startIndex + pageSize);
    }, [filteredReturns, currentPage, pageSize]);

    const totalRefunded = returns.reduce(
        (total, item) => total + item.totalRefund,
        0
    );

    const totalCashRefunds = returns.reduce(
        (total, item) => total + item.cashRefundAmount,
        0
    );

    return (
        <div className="min-w-0 space-y-6 text-start">

            {/* Summary Cards */}

            <ReturnSummaryCards
                totalReturns={returns.length}
                totalRefunded={totalRefunded}
                totalCashRefunds={totalCashRefunds}
            />

            {/* Returns History */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

                {/* Header and Search */}

                <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-slate-800">
                    <div>
                        <h2 className="font-semibold text-slate-800 dark:text-slate-100">
                            <T text="Returns History" />
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            <T text="View and track processed returns." />
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-md">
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
                            placeholder={t("Search by return, invoice or customer...")}
                            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 ps-10 pe-4 text-start text-sm leading-5 text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                        />
                    </div>
                </div>

                {/* Empty State */}

                {filteredReturns.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-400">
                            <RotateCcw size={23} />
                        </div>

                        <h2 className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-100">
                            <T
                                text={
                                    returns.length === 0
                                        ? "No returns yet"
                                        : "No matching returns"
                                }
                            />
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            <T
                                text={
                                    returns.length === 0
                                        ? "Processed returns will appear here."
                                        : "Try a different search term."
                                }
                            />
                        </p>
                    </div>
                ) : (

                    /* Returns Table */

                    <div className="max-h-136 w-full overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden">
                        <table className="w-full min-w-180 border-collapse text-start text-sm">
                            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/95">
                                <tr>
                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Return #" />
                                    </th>

                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Invoice #" />
                                    </th>

                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Customer" />
                                    </th>

                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Date" />
                                    </th>

                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Total Refund" />
                                    </th>

                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Cash Refund" />
                                    </th>

                                    <th className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        <T text="Actions" />
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {paginatedReturns.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition hover:bg-slate-50/70 dark:hover:bg-[#192642]"
                                    >
                                        <td className="whitespace-nowrap px-5 py-3.5 text-start font-semibold text-slate-900 dark:text-slate-100">
                                            <span dir="ltr" className="inline-block">
                                                #{item.returnNumber}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                                            <span dir="ltr" className="inline-block">
                                                #{item.invoiceNumber}
                                            </span>
                                        </td>

                                        <td className="px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                                            {item.customerName || t("Walk-in Customer")}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                                            <span dir="ltr" className="inline-block">
                                                {formatDate(item.createdAt)}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-3.5 text-start font-semibold text-slate-900 dark:text-slate-100">
                                            {formatCurrency(item.totalRefund)}{" "}
                                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                                <T text="EGP" />
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-3.5 text-start text-slate-600 dark:text-slate-300">
                                            {formatCurrency(item.cashRefundAmount)}{" "}
                                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                                <T text="EGP" />
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-3.5 text-start">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedReturn(item)
                                                }
                                                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 dark:text-[#5EE9B5] dark:hover:bg-[#062e24]"
                                            >
                                                <Eye size={16} />
                                                <T text="View" />
                                            </button>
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

            {/* Return Details Modal */}

            <ReturnDetailsModal
                selectedReturn={selectedReturn}
                onClose={() => setSelectedReturn(null)}
            />

        </div>
    );
}

export default ReturnsHistory;