import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

import {
    Trash2,
    Package,
    Wallet,
    Search,
    Calendar,
    FileText,
    RotateCcw,
    Filter,
    X,
} from "lucide-react";

import { T, useLanguage } from "../i18n/LanguageProvider";
import PaginationFooter from "../components/common/PaginationFooter";

import type { RootState } from "../store/store";
import type {
    StockDisposal,
    DisposalReason,
} from "../types/disposalTypes";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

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

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatDate(date: string) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatDateTime(date: string) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getReasonLabel(reason: DisposalReason) {
    return (
        disposalReasons.find((item) => item.value === reason)?.label ??
        reason
    );
}

function getReasonStyles(reason: DisposalReason) {
    switch (reason) {
        case "expired":
            return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400";

        case "damaged":
        case "broken":
            return "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400";

        case "recalled":
        case "contaminated":
            return "bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400";

        case "storage-issue":
        case "quality-issue":
            return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400";

        default:
            return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
}

function DisposalPage() {
    const { t } = useLanguage();

    const disposals = useSelector(
        (state: RootState) => state.disposals.items
    );

    const [search, setSearch] = useState("");
    const [selectedReason, setSelectedReason] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const sortedDisposals = useMemo(() => {
        return [...disposals].sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        );
    }, [disposals]);

    const filteredDisposals = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return sortedDisposals.filter((disposal) => {
            const matchesSearch =
                !normalizedSearch ||
                disposal.medicineName
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                disposal.invoiceId
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                disposal.employeeName
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                disposal.notes?.toLowerCase().includes(normalizedSearch);

            const matchesReason =
                selectedReason === "all" ||
                disposal.reason === selectedReason;

            const disposalDate = disposal.createdAt.slice(0, 10);

            const matchesStartDate =
                !startDate || disposalDate >= startDate;

            const matchesEndDate =
                !endDate || disposalDate <= endDate;

            return (
                matchesSearch &&
                matchesReason &&
                matchesStartDate &&
                matchesEndDate
            );
        });
    }, [
        sortedDisposals,
        search,
        selectedReason,
        startDate,
        endDate,
    ]);

    const totalItems = filteredDisposals.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    useEffect(() => {
        setCurrentPage(1);
    }, [
        search,
        selectedReason,
        startDate,
        endDate,
        totalItems,
        pageSize,
    ]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedDisposals = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredDisposals.slice(startIndex, startIndex + pageSize);
    }, [filteredDisposals, currentPage, pageSize]);

    const totalRecords = disposals.length;

    const totalUnitsDisposed = disposals.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalDisposalCost = disposals.reduce(
        (total, item) => total + item.totalCost,
        0
    );

    const hasActiveFilters =
        search.trim() !== "" ||
        selectedReason !== "all" ||
        startDate !== "" ||
        endDate !== "";

    const clearFilters = () => {
        setSearch("");
        setSelectedReason("all");
        setStartDate("");
        setEndDate("");
    };

    return (
        <div className="min-w-0 space-y-6 text-start">

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {/* Total Records */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                <T text="Total Disposal Records" />
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                {totalRecords.toLocaleString("en-EG")}
                            </h3>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                            <FileText size={22} />
                        </div>
                    </div>
                </div>

                {/* Total Units */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                <T text="Total Units Disposed" />
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                {totalUnitsDisposed.toLocaleString("en-EG")}
                            </h3>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                            <Package size={22} />
                        </div>
                    </div>
                </div>

                {/* Total Cost */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                <T text="Total Disposal Cost" />
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                {formatCurrency(totalDisposalCost)}
                                <span className="ms-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                                    <T text="EGP" />
                                </span>
                            </h3>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                            <Wallet size={22} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                        <Filter size={17} />
                        <T text="Filters" />
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 transition hover:text-emerald-700 dark:text-[#5EE9B5] dark:hover:opacity-85"
                        >
                            <RotateCcw size={13} />
                            <T text="Clear Filters" />
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                    {/* Search */}
                    <div className="relative">
                        <Search
                            size={17}
                            className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder={t(
                                "Search medicine, invoice, employee..."
                            )}
                            className="h-11 w-full rounded-lg border border-slate-200 bg-white ps-10 pe-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                        />
                    </div>

                    {/* Reason Filter */}
                    <select
                        value={selectedReason}
                        onChange={(event) =>
                            setSelectedReason(event.target.value)
                        }
                        className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                    >
                        <option value="all">{t("All Reasons")}</option>

                        {disposalReasons.map((item) => (
                            <option key={item.value} value={item.value}>
                                {t(item.label)}
                            </option>
                        ))}
                    </select>

                    {/* Start Date */}
                    <div className="relative">
                        <Calendar
                            size={16}
                            className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="date"
                            dir="ltr"
                            value={startDate}
                            max={endDate || undefined}
                            onChange={(event) =>
                                setStartDate(event.target.value)
                            }
                            aria-label={t("Start date")}
                            className="h-11 w-full rounded-lg border border-slate-200 bg-white ps-10 pe-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                        />
                    </div>

                    {/* End Date */}
                    <div className="relative">
                        <Calendar
                            size={16}
                            className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="date"
                            dir="ltr"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(event) =>
                                setEndDate(event.target.value)
                            }
                            aria-label={t("End date")}
                            className="h-11 w-full rounded-lg border border-slate-200 bg-white ps-10 pe-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                        />
                    </div>
                </div>
            </div>

            {/* Disposal History Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                    <div>
                        <h2 className="font-semibold text-slate-900 dark:text-white">
                            <T text="Disposal Records" />
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {filteredDisposals.length.toLocaleString("en-EG")}{" "}
                            <T text="records found" />
                        </p>
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                            aria-label={t("Clear filters")}
                        >
                            <X size={17} />
                        </button>
                    )}
                </div>

                {filteredDisposals.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                            <Trash2 size={28} />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-800 dark:text-white">
                            <T
                                text={
                                    disposals.length === 0
                                        ? "No Disposal Records Yet"
                                        : "No Matching Records"
                                }
                            />
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                            <T
                                text={
                                    disposals.length === 0
                                        ? "Disposal records will appear here when stock is disposed of from inventory."
                                        : "Try changing your search or filters to find disposal records."
                                }
                            />
                        </p>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 dark:bg-[#062e24] dark:text-[#5EE9B5] dark:ring-1 dark:ring-[#5EE9B5]/40"
                            >
                                <T text="Clear Filters" />
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="max-h-136 w-full overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden">
                        <table className="w-full min-w-262.5 border-collapse text-start text-sm">
                            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-300">
                                <tr>
                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Medicine" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Batch / Invoice" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Quantity" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Reason" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Expiry Date" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Disposal Cost" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Employee" />
                                    </th>

                                    <th className="px-5 py-4 text-start font-semibold">
                                        <T text="Date" />
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {paginatedDisposals.map((disposal) => (
                                    <DisposalTableRow
                                        key={disposal.id}
                                        disposal={disposal}
                                    />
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
        </div>
    );
}

type DisposalTableRowProps = {
    disposal: StockDisposal;
};

function DisposalTableRow({ disposal }: DisposalTableRowProps) {
    return (
        <tr className="transition hover:bg-slate-50/80 dark:hover:bg-[#192642]">
            {/* Medicine */}
            <td className="px-5 py-4 text-start">
                <p className="font-semibold text-slate-800 dark:text-white">
                    {disposal.medicineName}
                </p>

                {disposal.notes && (
                    <p className="mt-1 max-w-45 truncate text-start text-xs text-slate-500 dark:text-slate-400">
                        {disposal.notes}
                    </p>
                )}
            </td>

            {/* Batch / Invoice */}
            <td className="px-5 py-4 text-start">
                <p
                    dir="ltr"
                    className="w-fit font-medium text-slate-700 dark:text-slate-300"
                >
                    {disposal.invoiceId}
                </p>

                <p
                    dir="ltr"
                    className="mt-1 w-fit font-mono text-xs text-slate-500 dark:text-slate-400"
                >
                    {disposal.batchId.slice(0, 8)}
                </p>
            </td>

            {/* Quantity */}
            <td className="px-5 py-4 text-start">
                <span className="font-semibold text-slate-800 dark:text-white">
                    {disposal.quantity.toLocaleString("en-EG")}
                </span>
            </td>

            {/* Reason */}
            <td className="px-5 py-4 text-start">
                <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getReasonStyles(disposal.reason)}`}
                >
                    <T text={getReasonLabel(disposal.reason)} />
                </span>
            </td>

            {/* Expiry Date */}
            <td className="whitespace-nowrap px-5 py-4 text-start text-slate-600 dark:text-slate-300">
                <span dir="ltr" className="inline-block">
                    {formatDate(disposal.expiryDate)}
                </span>
            </td>

            {/* Disposal Cost */}
            <td className="whitespace-nowrap px-5 py-4 text-start">
                <span className="font-semibold text-slate-800 dark:text-white">
                    {formatCurrency(disposal.totalCost)}
                </span>

                <span className="ms-1 text-xs text-slate-500 dark:text-slate-400">
                    <T text="EGP" />
                </span>
            </td>

            {/* Employee */}
            <td className="px-5 py-4 text-start text-slate-600 dark:text-slate-300">
                {disposal.employeeName}
            </td>

            {/* Date */}
            <td className="whitespace-nowrap px-5 py-4 text-start text-slate-600 dark:text-slate-300">
                <span dir="ltr" className="inline-block whitespace-nowrap">
                    {formatDateTime(disposal.createdAt)}
                </span>
            </td>
        </tr>
    );
}

export default DisposalPage;