import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";

import {
    Wallet,
    ShoppingCart,
    Smartphone,
    Receipt,
    Sun,
    Moon,
    CheckCircle2,
    Clock,
} from "lucide-react";

import StatCard from "../common/StatCard";

import {
    selectCustomerDebtSummary,
} from "../../store/paymentsSelectors";

import type { RootState } from "../../store/store";
import type { Payment } from "../../types/payment";
import type { Shift } from "../../types/shift";

type ShiftCashBreakdown = {
    cashSales: number;
    cashCustomerPayments: number;
    cashRefunds: number;
    electronicPayments: number;
    expectedClosingCash: number;
    cashDifference: number | null;
};

// Get today's date in local time.
function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Convert a date into a local YYYY-MM-DD value.
function getLocalDateKey(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function calculateShiftCashBreakdown(
    shift: Shift,
    payments: Payment[]
): ShiftCashBreakdown {
    const shiftPayments = payments.filter(
        (payment) => payment.shiftId === shift.id
    );

    const cashSales = shiftPayments
        .filter(
            (payment) =>
                payment.method === "cash" &&
                payment.source === "sale"
        )
        .reduce((total, payment) => total + payment.amount, 0);

    const cashCustomerPayments = shiftPayments
        .filter(
            (payment) =>
                payment.method === "cash" &&
                payment.source === "customer-payment"
        )
        .reduce((total, payment) => total + payment.amount, 0);

    const cashRefunds = shiftPayments
        .filter(
            (payment) =>
                payment.method === "cash" &&
                payment.source === "return-refund"
        )
        .reduce((total, payment) => total + payment.amount, 0);

    // Electronic payments are tracked separately and never added to drawer cash.
    const electronicPayments = shiftPayments
        .filter(
            (payment) =>
                payment.method === "electronic" &&
                payment.source !== "return-refund"
        )
        .reduce((total, payment) => total + payment.amount, 0);

    const expectedClosingCash =
        shift.openingCash +
        cashSales +
        cashCustomerPayments -
        cashRefunds;

    const cashDifference =
        shift.status === "closed" && shift.closingCash !== undefined
            ? shift.closingCash - expectedClosingCash
            : null;

    return {
        cashSales,
        cashCustomerPayments,
        cashRefunds,
        electronicPayments,
        expectedClosingCash,
        cashDifference,
    };
}

// Display a financial value.
function SummaryRow({
    label,
    value,
    highlight = false,
}: {
    label: string;
    value: string;
    highlight?: boolean;
}) {
    const { t } = useLanguage();
    return (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 text-start last:border-0">
            <span className="text-sm text-slate-600">
                {t(label)}
            </span>

            <span
                className={`text-sm font-semibold ${
                    highlight
                        ? "text-slate-900"
                        : "text-slate-700"
                }`}
            >
                {t(value)}
            </span>
        </div>
    );
}

// Individual shift breakdown.
function ShiftBreakdown({
    shift,
    breakdown,
    title,
    icon: Icon,
    formatCurrency,
}: {
    shift?: Shift;
    breakdown?: ShiftCashBreakdown;
    title: string;
    icon: typeof Sun;
    formatCurrency: (amount: number) => string;
}) {
    const { t } = useLanguage();

    if (!shift || !breakdown) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-start">
                <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-2 text-slate-500">
                        <Icon size={20} />
                    </div>

                    <h3 className="font-semibold text-slate-900">
                        {t(title)}
                    </h3>
                </div>

                <div className="py-6 text-center">
                    <p className="text-sm text-slate-500">
                        <T text="No shift recorded for this date." />
                    </p>
                </div>
            </div>
        );
    }

    const isClosed = shift.status === "closed";

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
                        <Icon size={20} />
                    </div>

                    <div>
                        <h3 className="font-semibold text-slate-900">
                            {t(title)}
                        </h3>

                        <p className="text-xs text-slate-500">
                            {shift.employeeName}
                        </p>
                    </div>
                </div>

                <span
                    className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                        isClosed
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                    }`}
                >
                    {isClosed ? (
                        <CheckCircle2 size={13} />
                    ) : (
                        <Clock size={13} />
                    )}

                    {isClosed ? <T text="Closed" /> : <T text="Open" />}
                </span>
            </div>

            <div className="space-y-1">
                <SummaryRow
                    label="Opening Cash"
                    value={formatCurrency(shift.openingCash)}
                />

                <SummaryRow
                    label="Cash Sales"
                    value={formatCurrency(breakdown.cashSales)}
                />

                <SummaryRow
                    label="Customer Collections"
                    value={formatCurrency(
                        breakdown.cashCustomerPayments
                    )}
                />

                {breakdown.cashRefunds > 0 && (
                    <SummaryRow
                        label="Cash Refunds"
                        value={`-${formatCurrency(breakdown.cashRefunds)}`}
                    />
                )}

                <SummaryRow
                    label="Electronic Payments (Excluded from Drawer)"
                    value={formatCurrency(breakdown.electronicPayments)}
                />

                <SummaryRow
                    label="Expected Closing Cash"
                    value={formatCurrency(breakdown.expectedClosingCash)}
                    highlight
                />

                <SummaryRow
                    label="Actual Closing Cash"
                    value={
                        isClosed && shift.closingCash !== undefined
                            ? formatCurrency(shift.closingCash)
                            : "Pending"
                    }
                />

                <SummaryRow
                    label="Cash Difference"
                    value={
                        isClosed && breakdown.cashDifference !== null
                            ? formatCurrency(breakdown.cashDifference)
                            : "Pending"
                    }
                />
            </div>
        </div>
    );
}

function PaymentSummary() {
    const { t } = useLanguage();
    const [selectedDate, setSelectedDate] = useState(
        getTodayDate()
    );

    const formatCurrency = (amount: number) =>
        `${new Intl.NumberFormat("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount)} ${t("EGP")}`;

    const payments = useSelector(
        (state: RootState) => state.payments.items
    );

    const shifts = useSelector(
        (state: RootState) => state.shifts.items
    );

    const debtSummary = useSelector(
        selectCustomerDebtSummary
    );

    // Get shifts belonging to the selected date.
    const dailyShifts = useMemo(
        () =>
            shifts.filter(
                (shift) =>
                    getLocalDateKey(shift.startTime) === selectedDate
            ),
        [shifts, selectedDate]
    );

    const morningShift = dailyShifts.find(
        (shift) => shift.shiftType === "morning"
    );

    const eveningShift = dailyShifts.find(
        (shift) => shift.shiftType === "evening"
    );

    // Get payments recorded on the selected date.
    const dailyPayments = useMemo(
        () =>
            payments.filter(
                (payment) =>
                    getLocalDateKey(payment.createdAt) === selectedDate
            ),
        [payments, selectedDate]
    );

    // Calculate payment totals from payment records.
    const paymentTotals = useMemo(() => {
        const cashSales = dailyPayments
            .filter(
                (payment) =>
                    payment.method === "cash" &&
                    payment.source === "sale"
            )
            .reduce((total, payment) => total + payment.amount, 0);

        const cashCustomerPayments = dailyPayments
            .filter(
                (payment) =>
                    payment.method === "cash" &&
                    payment.source === "customer-payment"
            )
            .reduce((total, payment) => total + payment.amount, 0);

        const electronicPayments = dailyPayments
            .filter(
                (payment) =>
                    payment.method === "electronic" &&
                    payment.source !== "return-refund"
            )
            .reduce((total, payment) => total + payment.amount, 0);

        const totalCashReceived = cashSales + cashCustomerPayments;

        return {
            cashSales,
            cashCustomerPayments,
            electronicPayments,
            totalCashReceived,
        };
    }, [dailyPayments]);

    const morningBreakdown = useMemo(
        () =>
            morningShift
                ? calculateShiftCashBreakdown(morningShift, payments)
                : undefined,
        [morningShift, payments]
    );

    const eveningBreakdown = useMemo(
        () =>
            eveningShift
                ? calculateShiftCashBreakdown(eveningShift, payments)
                : undefined,
        [eveningShift, payments]
    );

    // Calculate daily shift totals from actual cash movements only.
    const dailyTotals = useMemo(() => {
        const breakdowns = dailyShifts.map((shift) =>
            calculateShiftCashBreakdown(shift, payments)
        );

        const cashSales = breakdowns.reduce(
            (total, item) => total + item.cashSales,
            0
        );

        const customerCollections = breakdowns.reduce(
            (total, item) => total + item.cashCustomerPayments,
            0
        );

        const electronicPayments = breakdowns.reduce(
            (total, item) => total + item.electronicPayments,
            0
        );

        const totalCashReceived = cashSales + customerCollections;

        const combinedDifference = breakdowns.reduce(
            (total, item) => total + (item.cashDifference ?? 0),
            0
        );

        const bothShiftsClosed =
            morningShift?.status === "closed" &&
            eveningShift?.status === "closed";

        return {
            cashSales,
            customerCollections,
            electronicPayments,
            totalCashReceived,
            combinedDifference,
            bothShiftsClosed,
        };
    }, [dailyShifts, payments, morningShift, eveningShift]);

    // Final drawer balance is the evening closing count.
    const finalDrawerBalance =
        dailyTotals.bothShiftsClosed
            ? eveningShift?.closingCash
            : undefined;

    const summaryCards = [
        {
            title: "Total Cash Received",
            value: formatCurrency(paymentTotals.totalCashReceived),
            description: "Physical cash received on this date",
            icon: Wallet,
            iconClassName: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Cash Sales",
            value: formatCurrency(paymentTotals.cashSales),
            description: "Cash received from sales",
            icon: ShoppingCart,
            iconClassName: "bg-blue-50 text-blue-600",
        },
        {
            title: "Electronic Payments",
            value: formatCurrency(paymentTotals.electronicPayments),
            description: "Wallets / InstaPay (outside cash drawer)",
            icon: Smartphone,
            iconClassName: "bg-sky-50 text-sky-600",
        },
        {
            title: "Outstanding Debt",
            value: formatCurrency(
                debtSummary.totalOutstandingDebt
            ),
            description: `${debtSummary.customersWithOutstandingBalance} ${t("customers with outstanding balances")}`,
            icon: Receipt,
            iconClassName: "bg-amber-50 text-amber-600",
        },
    ];

    return (
        <div className="space-y-8 text-start">

            {/* Date selector */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        <T text="Daily Financial Overview" />
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        <T text="Financial figures for the selected date." />
                    </p>
                </div>

                <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) =>
                        setSelectedDate(event.target.value)
                    }
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500"
                />
            </div>

            {/* Summary cards */}
            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => (
                    <StatCard
                        key={card.title}
                        title={card.title}
                        value={card.value}
                        description={card.description}
                        icon={card.icon}
                        iconClassName={card.iconClassName}
                    />
                ))}
            </section>

            {/* Shift breakdown */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        <T text="Shift Breakdown" />
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        <T text="Compare expected and actual drawer cash for each shift." />
                    </p>
                </div>

                <div className="grid gap-5 xl:grid-cols-2">
                    <ShiftBreakdown
                        shift={morningShift}
                        breakdown={morningBreakdown}
                        title="Morning Shift"
                        icon={Sun}
                        formatCurrency={formatCurrency}
                    />

                    <ShiftBreakdown
                        shift={eveningShift}
                        breakdown={eveningBreakdown}
                        title="Evening Shift"
                        icon={Moon}
                        formatCurrency={formatCurrency}
                    />
                </div>
            </section>

            {/* Daily financial summary */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            <T text="Daily Cash Summary" />
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            <T text="Combined cash results from both shifts. Electronic payments are reported separately." />
                        </p>
                    </div>

                    <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium ${
                            dailyTotals.bothShiftsClosed
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                        }`}
                    >
                        {dailyTotals.bothShiftsClosed ? (
                            <T text="Day Completed" />
                        ) : (
                            <T text="Day In Progress" />
                        )}
                    </span>
                </div>

                <div className="space-y-1">
                    <SummaryRow
                        label="Morning Cash Received"
                        value={formatCurrency(
                            (morningBreakdown?.cashSales ?? 0) +
                                (morningBreakdown?.cashCustomerPayments ?? 0)
                        )}
                    />

                    <SummaryRow
                        label="Evening Cash Received"
                        value={formatCurrency(
                            (eveningBreakdown?.cashSales ?? 0) +
                                (eveningBreakdown?.cashCustomerPayments ?? 0)
                        )}
                    />

                    <SummaryRow
                        label="Total Cash Sales"
                        value={formatCurrency(dailyTotals.cashSales)}
                    />

                    <SummaryRow
                        label="Total Customer Collections"
                        value={formatCurrency(
                            dailyTotals.customerCollections
                        )}
                    />

                    <SummaryRow
                        label="Total Cash Received"
                        value={formatCurrency(
                            dailyTotals.totalCashReceived
                        )}
                        highlight
                    />

                    <SummaryRow
                        label="Total Electronic Payments"
                        value={formatCurrency(
                            dailyTotals.electronicPayments
                        )}
                    />

                    <SummaryRow
                        label="Combined Cash Difference"
                        value={formatCurrency(
                            dailyTotals.combinedDifference
                        )}
                        highlight
                    />

                    <SummaryRow
                        label="Final Cash in Drawer"
                        value={
                            finalDrawerBalance !== undefined
                                ? formatCurrency(finalDrawerBalance)
                                : "Pending evening shift closing"
                        }
                        highlight
                    />
                </div>

                {!dailyTotals.bothShiftsClosed && (
                    <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
                        <T text="The daily financial summary will be complete after both morning and evening shifts are closed." />
                    </p>
                )}
            </section>
        </div>
    );
}

export default PaymentSummary;