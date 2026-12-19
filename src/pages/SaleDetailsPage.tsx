import { T, useLanguage } from "../i18n/LanguageProvider";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, FileText, Package, RotateCcw } from "lucide-react";

import type { RootState } from "../store/store";
import type { PaymentType, Sale } from "../types/sale";
import { getSaleReturnStatus } from "../utils/returnCalculations";

type PaymentStatus = "paid" | "partial" | "unpaid";

function getPaymentStatus(sale: Sale): PaymentStatus {
    if (sale.remainingBalance <= 0) return "paid";
    if (sale.amountReceived <= 0) return "unpaid";
    return "partial";
}

function getPaymentTypeLabel(paymentType: PaymentType): string {
    switch (paymentType) {
        case "cash":
            return "Cash";
        case "electronic":
            return "Electronic";
        case "partial":
            return "Partial Payment";
    }
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatDateTime(date: string) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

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
}

function SaleDetailsPage() {
    const { t } = useLanguage();
    const params = useParams<{ saleId?: string; id?: string }>();
    const saleId = params.saleId ?? params.id;

    const sale = useSelector((state: RootState) =>
        state.sales.items.find((item) => item.id === saleId)
    );

    const medicines = useSelector(
        (state: RootState) => state.medicines.items
    );

    const returns = useSelector(
        (state: RootState) => state.returns.items
    );

    if (!sale) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <FileText size={23} />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-slate-800">
                    <T text="Invoice not found" />
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    <T text="This invoice may no longer be available." />
                </p>

                <Link
                    to="/sales"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                >
                    <ArrowLeft size={16} className="rtl:rotate-180" />
                    <T text="Back to Sales" />
                </Link>
            </div>
        );
    }

    // Check whether the invoice still contains returnable quantities.
    const hasReturnableItems = sale.items.some((item, index) => {
        const previouslyReturned = returns
            .filter((returnRecord) => returnRecord.saleId === sale.id)
            .reduce((total, returnRecord) => {
                const returnedItem = returnRecord.items.find(
                    (returnItem) => returnItem.saleItemIndex === index
                );

                return total + (returnedItem?.quantity ?? 0);
            }, 0);

        return item.quantity - previouslyReturned > 0;
    });

    const paymentStatus = getPaymentStatus(sale);

    const returnStatus = getSaleReturnStatus(sale, returns);

    const returnStatusStyles = {
        none: "bg-slate-100 text-slate-600",
        partial: "bg-amber-50 text-amber-700",
        full: "bg-red-50 text-red-700",
    };

    const returnStatusLabels = {
        none: "No Returns",
        partial: "Partially Returned",
        full: "Fully Returned",
    };

    const statusStyles: Record<PaymentStatus, string> = {
        paid: "bg-emerald-50 text-emerald-700",
        partial: "bg-amber-50 text-amber-700",
        unpaid: "bg-red-50 text-red-700",
    };

    const statusLabels: Record<PaymentStatus, string> = {
        paid: "Paid",
        partial: "Partially Paid",
        unpaid: "Unpaid",
    };

    return (
        <div className="space-y-6 text-start">
            {/* Header */}
            <div>
                <Link
                    to="/sales"
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600"
                >
                    <ArrowLeft size={16} className="rtl:rotate-180" />
                    <T text="Back to Sales" />
                </Link>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold text-slate-900">
                                <T text="Invoice Details" />
                            </h1>

                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[paymentStatus]}`}
                                >
                                    {t(statusLabels[paymentStatus])}
                                </span>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${returnStatusStyles[returnStatus]}`}
                                >
                                    {t(returnStatusLabels[returnStatus])}
                                </span>
                            </div>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            <T text="Invoice #" /> {sale.invoiceNumber}
                        </p>
                    </div>

                    {hasReturnableItems && (
                        <Link
                            to={`/returns/${sale.id}`}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-700 transition hover:bg-amber-100"
                        >
                            <RotateCcw size={16} />
                            <T text="Return Items" />
                        </Link>
                    )}
                </div>
            </div>

            {/* Invoice Information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                    <FileText size={19} className="shrink-0 text-emerald-600" />

                    <h2 className="font-semibold text-slate-800">
                        <T text="Invoice Information" />
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            <T text="Invoice Number" />
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
                            {sale.invoiceNumber}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            <T text="Date & Time" />
                        </p>
                        <p className="mt-1 font-medium text-slate-800">
                            {formatDateTime(sale.createdAt)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            <T text="Customer" />
                        </p>
                        <p className="mt-1 font-medium text-slate-800">
                            {sale.customerName || t("Walk-in Customer")}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            <T text="Employee" />
                        </p>
                        <p className="mt-1 font-medium text-slate-800">
                            {sale.employeeName || "—"}
                        </p>
                    </div>
                </div>
            </section>

            {/* Sold Medicines */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 p-5">
                    <Package size={19} className="shrink-0 text-emerald-600" />

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            <T text="Sold Medicines" />
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {sale.items.length}{" "}
                            {t(sale.items.length === 1 ? "item" : "items")}{" "}
                            <T text="in this invoice" />
                        </p>
                    </div>
                </div>

                <div className="divide-y divide-slate-100">
                    {sale.items.map((item, index) => {
                        const medicine = medicines.find(
                            (medicine) => medicine.id === item.medicineId
                        );

                        const baseUnitLabel = medicine?.baseUnit || "base units";

                        return (
                            <div key={`${item.medicineId}-${index}`} className="p-5">
                                {/* Medicine information */}
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            {item.medicineName}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {item.quantity} {t(item.unitLabel)} ×{" "}
                                            {formatCurrency(item.unitPrice)}{" "}
                                            <span className="text-xs">
                                                <T text="EGP" />
                                            </span>
                                        </p>
                                    </div>

                                    <div className="text-start sm:text-end">
                                        <p className="text-xs text-slate-500">
                                            <T text="Line Total" />
                                        </p>

                                        <p className="mt-1 font-semibold text-slate-900">
                                            {formatCurrency(item.totalAfterDiscount)}{" "}
                                            <span className="text-xs font-normal text-slate-500">
                                                <T text="EGP" />
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Line discount */}
                                <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-slate-50 px-4 py-3 text-sm">
                                    <div>
                                        <span className="text-slate-500">
                                            <T text="Subtotal" />:{" "}
                                        </span>

                                        <span className="font-medium text-slate-700">
                                            {formatCurrency(item.subtotal)}{" "}
                                            <span className="text-xs font-normal text-slate-500">
                                                <T text="EGP" />
                                            </span>
                                        </span>
                                    </div>

                                    {item.discountPercentage > 0 && (
                                        <div>
                                            <span className="text-slate-500">
                                                <T text="Discount" /> ({item.discountPercentage}%):{" "}
                                            </span>

                                            <span className="font-medium text-emerald-700">
                                                -{formatCurrency(item.discountAmount)}{" "}
                                                <span className="text-xs font-normal text-emerald-600">
                                                    <T text="EGP" />
                                                </span>
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Stock batch deductions */}
                                {item.batchDeductions?.length > 0 && (
                                    <div className="mt-4">
                                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <T text="Stock Batches Used" />
                                        </p>

                                        <div className="space-y-2">
                                            {item.batchDeductions.map((deduction) => (
                                                <div
                                                    key={deduction.batchId}
                                                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 px-4 py-3"
                                                >
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-700">
                                                            <T text="Batch" /> #{deduction.batchId}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-500">
                                                            <T text="Expires" />: {deduction.expiryDate || "—"}
                                                        </p>
                                                    </div>

                                                    <span className="text-sm font-medium text-slate-700">
                                                        {deduction.quantity} {t(baseUnitLabel)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Invoice Summary and Payment */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Invoice Summary */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="border-b border-slate-100 pb-4 font-semibold text-slate-800">
                        <T text="Invoice Summary" />
                    </h2>

                    <div className="mt-4 space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                <T text="Subtotal" />
                            </span>

                            <span className="font-medium text-slate-800">
                                {formatCurrency(sale.subtotal)}{" "}
                                <span className="text-xs font-normal text-slate-500">
                                    <T text="EGP" />
                                </span>
                            </span>
                        </div>

                        {sale.medicineDiscountTotal > 0 && (
                            <div className="flex justify-between gap-4">
                                <span className="text-slate-500">
                                    <T text="Medicine Discounts" />
                                </span>

                                <span className="font-medium text-emerald-700">
                                    -{formatCurrency(sale.medicineDiscountTotal)}{" "}
                                    <span className="text-xs font-normal text-emerald-600">
                                        <T text="EGP" />
                                    </span>
                                </span>
                            </div>
                        )}

                        {sale.invoiceDiscountPercentage > 0 && (
                            <div className="flex justify-between gap-4">
                                <span className="text-slate-500">
                                    <T text="Invoice Discount" /> ({sale.invoiceDiscountPercentage}%)
                                </span>

                                <span className="font-medium text-emerald-700">
                                    -{formatCurrency(sale.invoiceDiscountAmount)}{" "}
                                    <span className="text-xs font-normal text-emerald-600">
                                        <T text="EGP" />
                                    </span>
                                </span>
                            </div>
                        )}

                        <div className="flex justify-between gap-4 border-t border-slate-100 pt-4">
                            <span className="font-semibold text-slate-800">
                                <T text="Invoice Total" />
                            </span>

                            <span className="text-lg font-bold text-slate-900">
                                {formatCurrency(sale.total)}{" "}
                                <span className="text-xs font-normal text-slate-500">
                                    <T text="EGP" />
                                </span>
                            </span>
                        </div>
                    </div>
                </section>

                {/* Payment Summary */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="border-b border-slate-100 pb-4 font-semibold text-slate-800">
                        <T text="Payment Summary" />
                    </h2>

                    <div className="mt-4 space-y-4">
                        <div className="flex justify-between gap-4 text-sm">
                            <span className="text-slate-500">
                                <T text="Payment Type" />
                            </span>

                            <span className="font-medium text-slate-800">
                                {t(getPaymentTypeLabel(sale.paymentType))}
                            </span>
                        </div>

                        {sale.paymentReference && (
                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-slate-500">
                                    <T text="Transfer Reference" />
                                </span>

                                <span className="font-medium text-slate-800">
                                    {sale.paymentReference}
                                </span>
                            </div>
                        )}

                        <div className="flex justify-between gap-4 text-sm">
                            <span className="text-slate-500">
                                <T text="Amount Received" />
                            </span>

                            <span className="font-medium text-emerald-700">
                                {formatCurrency(sale.amountReceived)}{" "}
                                <span className="text-xs font-normal text-emerald-600">
                                    <T text="EGP" />
                                </span>
                            </span>
                        </div>

                        <div className="flex justify-between gap-4 border-t border-slate-100 pt-4">
                            <span className="font-semibold text-slate-800">
                                <T text="Remaining Balance" />
                            </span>

                            <span
                                className={`text-lg font-bold ${sale.remainingBalance > 0
                                        ? "text-amber-600"
                                        : "text-emerald-700"
                                    }`}
                            >
                                {formatCurrency(sale.remainingBalance)}{" "}
                                <span className="text-xs font-normal">
                                    <T text="EGP" />
                                </span>
                            </span>
                        </div>

                        <div
                            className={`rounded-lg px-4 py-3 text-sm font-medium ${statusStyles[paymentStatus]}`}
                        >
                            <T text="Payment Status" />: {t(statusLabels[paymentStatus])}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default SaleDetailsPage;