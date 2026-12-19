import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

import Badge from "../common/Badge";
import PaginationFooter from "../common/PaginationFooter";

import type { Payment } from "../../types/payment";
import type { RootState } from "../../store/store";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

function PaymentsTable() {
    const { t } = useLanguage();

    const payments = useSelector(
        (state: RootState) => state.payments.items
    );

    const shifts = useSelector(
        (state: RootState) => state.shifts.items
    );

    const [searchTerm, setSearchTerm] = useState("");
    const [sourceFilter, setSourceFilter] = useState("all");
    const [methodFilter, setMethodFilter] = useState("all");
    const [employeeFilter, setEmployeeFilter] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(1);

    // Create a lookup map so we can find a shift by its ID.
    const shiftsMap = useMemo(
        () => new Map(shifts.map((shift) => [shift.id, shift])),
        [shifts]
    );

    // Get the shift name instead of displaying its ID.
    const getShiftLabel = (shiftId: string) => {
        const shift = shiftsMap.get(shiftId);

        if (!shift) return "—";

        return t(shift.shiftType === "morning" ? "Morning" : "Evening");
    };

    // Get unique employee names for the filter.
    const employees = useMemo(
        () =>
            [...new Set(payments.map((payment) => payment.employeeName))]
                .sort(),
        [payments]
    );

    // Apply search and filters.
    const filteredPayments = useMemo(() => {
        return payments
            .filter((payment) => {
                const search = searchTerm.toLowerCase().trim();

                const matchesSearch =
                    !search ||
                    payment.invoiceNumber?.toLowerCase().includes(search) ||
                    payment.customerName?.toLowerCase().includes(search) ||
                    payment.employeeName.toLowerCase().includes(search) ||
                    payment.reference?.toLowerCase().includes(search);

                const matchesSource =
                    sourceFilter === "all" ||
                    payment.source === sourceFilter;

                const matchesMethod =
                    methodFilter === "all" ||
                    payment.method === methodFilter;

                const matchesEmployee =
                    employeeFilter === "all" ||
                    payment.employeeName === employeeFilter;

                const paymentDate = new Date(payment.createdAt);

                const start = startDate
                    ? new Date(`${startDate}T00:00:00`)
                    : null;

                const end = endDate
                    ? new Date(`${endDate}T00:00:00`)
                    : null;

                if (end) {
                    end.setDate(end.getDate() + 1);
                }

                const matchesStartDate =
                    !start || paymentDate >= start;

                const matchesEndDate =
                    !end || paymentDate < end;

                return (
                    matchesSearch &&
                    matchesSource &&
                    matchesMethod &&
                    matchesEmployee &&
                    matchesStartDate &&
                    matchesEndDate
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            );
    }, [
        payments,
        searchTerm,
        sourceFilter,
        methodFilter,
        employeeFilter,
        startDate,
        endDate,
    ]);

    const totalItems = filteredPayments.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    useEffect(() => {
        setCurrentPage(1);
    }, [
        searchTerm,
        sourceFilter,
        methodFilter,
        employeeFilter,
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

    const paginatedPayments = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredPayments.slice(startIndex, startIndex + pageSize);
    }, [filteredPayments, currentPage, pageSize]);

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);

    const formatDateTime = (date: string) => {
        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "—";

        return parsedDate.toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getSourceLabel = (source: Payment["source"]) => {
        switch (source) {
            case "sale":
                return "Sale";
            case "customer-payment":
                return "Customer Collection";
            case "return-refund":
                return "Return Refund";
        }
    };

    const getSourceVariant = (source: Payment["source"]) => {
        switch (source) {
            case "sale":
                return "info";
            case "customer-payment":
                return "success";
            case "return-refund":
                return "warning";
        }
    };

    const getMethodLabel = (method: Payment["method"]) => {
        switch (method) {
            case "cash":
                return "Cash";
            case "electronic":
                return "Electronic";
            case "non-cash":
                return "Non-Cash";
        }
    };

    return (
        <section className="min-w-0 space-y-5 text-start">
            {/* Section heading */}
            <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    <T text="Payment History" />
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    <T text="Review all payments received by the pharmacy." />
                </p>
            </div>

            {/* Filters */}
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-6 dark:border-slate-800 dark:bg-slate-900">

                {/* Search */}
                <input
                    type="text"
                    placeholder={t("Search payments...")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                />

                {/* Source filter */}
                <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                >
                    <option value="all"><T text="All Sources" /></option>
                    <option value="sale"><T text="Sales" /></option>
                    <option value="customer-payment">
                        <T text="Customer Collections" />
                    </option>
                    <option value="return-refund">
                        <T text="Return Refunds" />
                    </option>
                </select>

                {/* Method filter */}
                <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                >
                    <option value="all"><T text="All Methods" /></option>
                    <option value="cash"><T text="Cash" /></option>
                    <option value="electronic"><T text="Electronic" /></option>
                    <option value="non-cash"><T text="Non-Cash" /></option>
                </select>

                {/* Employee filter */}
                <select
                    value={employeeFilter}
                    onChange={(e) => setEmployeeFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                >
                    <option value="all"><T text="All Employees" /></option>

                    {employees.map((employee) => (
                        <option key={employee} value={employee}>
                            {employee}
                        </option>
                    ))}
                </select>

                {/* Start date */}
                <input
                    type="date"
                    dir="ltr"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                />

                {/* End date */}
                <input
                    type="date"
                    dir="ltr"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
                />
            </div>

            {/* Payments list / empty state */}
            {filteredPayments.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <p className="font-medium text-slate-700 dark:text-slate-200">
                        <T
                            text={
                                payments.length === 0
                                    ? "No payments recorded yet."
                                    : "No matching payments found."
                            }
                        />
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        <T
                            text={
                                payments.length === 0
                                    ? "Payments will appear here once sales or customer collections are recorded."
                                    : "Try adjusting your search or filters."
                            }
                        />
                    </p>
                </div>
            ) : (
                <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="max-h-136 w-full overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden">
                        <table className="w-full min-w-190 border-collapse text-start">
                            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/95">
                                <tr>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Date & Time")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Reference")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Customer")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Amount")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Source")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Employee")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Shift")}
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400">
                                        {t("Method")}
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {paginatedPayments.map((payment) => (
                                    <tr
                                        key={payment.id}
                                        className="transition-colors hover:bg-slate-50 dark:hover:bg-[#192642]"
                                    >
                                        <td className="whitespace-nowrap px-3 py-3 text-start text-sm text-slate-700 sm:px-5 sm:py-3.5 dark:text-slate-300">
                                            <span dir="ltr" className="inline-block">
                                                {formatDateTime(payment.createdAt)}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-start text-sm font-medium text-slate-800 sm:px-5 sm:py-3.5 dark:text-slate-200">
                                            {payment.invoiceNumber ||
                                                payment.returnNumber ||
                                                t("Customer Collection")}
                                        </td>
                                        <td className="px-3 py-3 text-start text-sm text-slate-700 sm:px-5 sm:py-3.5 dark:text-slate-300">
                                            {payment.customerName || t("Walk-in Customer")}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-start text-sm font-semibold text-slate-900 sm:px-5 sm:py-3.5 dark:text-slate-100">
                                            {payment.source === "return-refund" ? "-" : ""}
                                            {formatCurrency(payment.amount)} <T text="EGP" />
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-start text-sm sm:px-5 sm:py-3.5">
                                            <Badge variant={getSourceVariant(payment.source)}>
                                                <T text={getSourceLabel(payment.source)} />
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-3 text-start text-sm text-slate-700 sm:px-5 sm:py-3.5 dark:text-slate-300">
                                            {payment.employeeName}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-start text-sm font-medium text-slate-700 sm:px-5 sm:py-3.5 dark:text-slate-300">
                                            {getShiftLabel(payment.shiftId)}
                                        </td>
                                        <td className="px-3 py-3 text-start text-sm sm:px-5 sm:py-3.5">
                                            <div>
                                                <span className="font-medium text-slate-800 dark:text-slate-200">
                                                    {t(getMethodLabel(payment.method))}
                                                </span>
                                                {payment.reference && (
                                                    <p
                                                        dir="ltr"
                                                        className="mt-0.5 max-w-36 truncate text-start text-xs text-slate-400 dark:text-slate-500"
                                                    >
                                                        {payment.reference}
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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
            )}
        </section>
    );
}

export default PaymentsTable;