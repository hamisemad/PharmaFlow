import { T, useLanguage } from "../../i18n/LanguageProvider";
import { X, CalendarDays, Building2, FileText } from "lucide-react";

import type { PurchaseInvoice } from "../../types/purchase";
import type { Medicine } from "../../types/medicine";

type PurchaseInvoiceDetailsProps = {
    invoice: PurchaseInvoice;
    medicines: Medicine[];
    onClose: () => void;
};

function PurchaseInvoiceDetails({
    invoice,
    medicines,
    onClose,
}: PurchaseInvoiceDetailsProps) {
  const { t } = useLanguage();
    const getMedicineName = (medicineId: string) => {
        return (
            medicines.find((medicine) => medicine.id === medicineId)?.name ??
            "Unknown Medicine"
        );
    };

    const calculateItemTotal = (item: PurchaseInvoice["items"][number]) => {
        return (
            item.packageQuantity *
            item.purchasePrice *
            (1 - item.discount / 100)
        );
    };

    const invoiceTotal = invoice.items.reduce(
        (total, item) => total + calculateItemTotal(item),
        0
    );

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat("en-EG", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <FileText size={19} className="text-emerald-600" />

                            <h2 className="text-xl font-semibold text-slate-900">
                                <T text="Purchase Invoice" />
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            Invoice #{invoice.invoiceNumber}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        aria-label={t("Close invoice details")}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Invoice Information */}
                <div className="grid grid-cols-1 gap-4 border-b border-slate-100 px-6 py-5 sm:grid-cols-3">
                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            <T text="Invoice Number" />
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                            #{invoice.invoiceNumber}
                        </p>
                    </div>

                    <div>
                        <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                            <Building2 size={14} />
                            <T text="Supplier" />
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                            {invoice.supplierName || "Unknown Supplier"}
                        </p>
                    </div>

                    <div>
                        <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                            <CalendarDays size={14} />
                            <T text="Invoice Date" />
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                            {invoice.date}
                        </p>
                    </div>
                </div>

                {/* Items Table */}
                <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                    <h3 className="mb-4 text-sm font-semibold text-slate-900">
                        Invoice Items ({invoice.items.length})
                    </h3>

                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 font-medium text-slate-500">
                                        <T text="Medicine" />
                                    </th>

                                    <th className="px-4 py-3 font-medium text-slate-500">
                                        <T text="Qty" />
                                    </th>

                                    <th className="px-4 py-3 font-medium text-slate-500">
                                        <T text="Unit Price" />
                                    </th>

                                    <th className="px-4 py-3 font-medium text-slate-500">
                                        <T text="Discount" />
                                    </th>

                                    <th className="px-4 py-3 font-medium text-slate-500">
                                        <T text="Expiry" />
                                    </th>

                                    <th className="px-4 py-3 font-medium text-slate-500">
                                        <T text="Total" />
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {invoice.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3 font-medium text-slate-900">
                                            {getMedicineName(item.medicineId)}
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            <span className="font-medium text-slate-900">
                                                {item.packageQuantity} {item.packageUnit}
                                            </span>

                                            <span className="mt-1 block text-xs text-slate-500">
                                                {item.baseQuantity} {item.baseUnit}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            {formatCurrency(item.purchasePrice)} EGP
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            {item.discount}%
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                            {item.expiryDate}
                                        </td>

                                        <td className="px-4 py-3 font-medium text-slate-900">
                                            {formatCurrency(calculateItemTotal(item))} EGP
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Invoice Total */}
                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-5">
                    <p className="text-sm font-medium text-slate-600">
                        <T text="Invoice Total" />
                    </p>

                    <p className="text-xl font-bold text-slate-900">
                        {formatCurrency(invoiceTotal)} EGP
                    </p>
                </div>
            </div>
        </div>
    );
}

export default PurchaseInvoiceDetails;