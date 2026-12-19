import { T, useLanguage } from "../../i18n/LanguageProvider";
import { formatCurrency, formatDateTime } from "../../utils/returnFormatting";
import type { SaleReturn } from "../../types/saleReturn";

type ReturnDetailsModalProps = {
    selectedReturn: SaleReturn | null;
    onClose: () => void;
};

function ReturnDetailsModal({
    selectedReturn,
    onClose,
}: ReturnDetailsModalProps) {
    const { t } = useLanguage();

    if (!selectedReturn) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
            onClick={onClose}
        >
            <div
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white text-start shadow-xl"
                onClick={(event) => event.stopPropagation()}
            >
                {/* Header */}

                <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            <T text="Return #" /> {selectedReturn.returnNumber}
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            <T text="Invoice #" /> {selectedReturn.invoiceNumber}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 rounded-lg px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-100"
                    >
                        <T text="Close" />
                    </button>
                </div>

                <div className="space-y-5 p-5">

                    {/* Return Information */}

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        <div>
                            <p className="text-xs text-slate-500">
                                <T text="Customer" />
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800">
                                {selectedReturn.customerName || t("Walk-in Customer")}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                <T text="Date" />
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800">
                                {formatDateTime(selectedReturn.createdAt)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                <T text="Employee" />
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800">
                                {selectedReturn.employeeName}
                            </p>
                        </div>
                    </div>

                    {/* Returned Items */}

                    <div>
                        <h3 className="mb-3 font-semibold text-slate-800">
                            <T text="Returned Items" />
                        </h3>

                        <div className="space-y-3">
                            {selectedReturn.items.map((item, index) => (
                                <div
                                    key={`${item.medicineId}-${index}`}
                                    className="rounded-xl border border-slate-100 p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-medium text-slate-800">
                                                {item.medicineName}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {item.quantity} {t(item.unitLabel)} <T text="returned" />
                                            </p>
                                        </div>

                                        <p className="shrink-0 font-semibold text-slate-900">
                                            {formatCurrency(item.refundAmount)}{" "}
                                            <span className="text-xs font-normal text-slate-500">
                                                <T text="EGP" />
                                            </span>
                                        </p>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-4 text-xs">
                                        <span className="text-emerald-700">
                                            <T text="Restocked" />:{" "}
                                            {item.batchAllocations.reduce(
                                                (total, allocation) =>
                                                    total + allocation.restockedQuantity,
                                                0
                                            )}
                                        </span>

                                        <span className="text-red-600">
                                            <T text="Disposed" />:{" "}
                                            {item.batchAllocations.reduce(
                                                (total, allocation) =>
                                                    total + allocation.disposedQuantity,
                                                0
                                            )}
                                        </span>
                                    </div>

                                    <div className="mt-3 space-y-2">
                                        {item.batchAllocations.map((allocation) => (
                                            <div
                                                key={allocation.batchId}
                                                className="flex flex-wrap justify-between gap-2 text-xs text-slate-500"
                                            >
                                                <span>
                                                    <T text="Batch" /> #{allocation.batchId}
                                                </span>

                                                <span>
                                                    <T text="Restocked" />: {allocation.restockedQuantity}
                                                    {" · "}
                                                    <T text="Disposed" />: {allocation.disposedQuantity}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Refund Summary */}

                    <div className="rounded-xl bg-slate-50 p-4">
                        <h3 className="font-semibold text-slate-800">
                            <T text="Refund Summary" />
                        </h3>

                        <div className="mt-3 space-y-2 text-sm">
                            <div className="flex justify-between gap-4">
                                <span className="text-slate-500">
                                    <T text="Total Refund" />
                                </span>

                                <span className="font-semibold text-slate-900">
                                    {formatCurrency(selectedReturn.totalRefund)}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                        <T text="EGP" />
                                    </span>
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-slate-500">
                                    <T text="Customer Debt Credit" />
                                </span>

                                <span className="font-medium text-emerald-700">
                                    {formatCurrency(selectedReturn.debtCreditAmount)}{" "}
                                    <span className="text-xs font-normal text-emerald-600">
                                        <T text="EGP" />
                                    </span>
                                </span>
                            </div>

                            <div className="flex justify-between gap-4">
                                <span className="text-slate-500">
                                    <T text="Cash Refund" />
                                </span>

                                <span className="font-medium text-slate-800">
                                    {formatCurrency(selectedReturn.cashRefundAmount)}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                        <T text="EGP" />
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Return Reason */}

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            <T text="Return Reason" />
                        </p>

                        <p className="mt-1 text-sm text-slate-800">
                            {selectedReturn.reason}
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default ReturnDetailsModal;