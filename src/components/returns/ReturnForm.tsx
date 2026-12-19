import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    RotateCcw,
} from "lucide-react";

import type { AppDispatch, RootState } from "../../store/store";
import type { Sale } from "../../types/sale";
import type { SaleReturn } from "../../types/saleReturn";

import { processSaleReturn } from "../../store/returnsThunks";

import {
    calculateReturnRefundAmount,
} from "../../utils/returnCalculations";

import { formatDateTime } from "../../utils/returnFormatting";

import ReturnItemRow from "./ReturnItemRow";
import RefundSummary from "./RefundSummary";

const RETURN_REASON_OPTIONS: {
    value: string;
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

type ReturnDraft = {
    quantity: number;
    restockedBaseQuantity: number;
};

type ReturnFormProps = {
    sale: Sale;
    returns: SaleReturn[];
    transactions: RootState["customerTransactions"]["items"];
    activeShift: RootState["shifts"]["items"][number] | undefined;
};

function calculateCustomerBalance(
    customerId: string,
    transactions: RootState["customerTransactions"]["items"]
) {
    return transactions
        .filter((transaction) => transaction.customerId === customerId)
        .reduce((balance, transaction) => {
            if (transaction.type === "credit-sale") {
                return balance + transaction.amount;
            }

            if (
                transaction.type === "payment" ||
                transaction.type === "return-credit"
            ) {
                return balance - transaction.amount;
            }

            return balance;
        }, 0);
}

function ReturnForm({
    sale,
    returns,
    transactions,
    activeShift,
}: ReturnFormProps) {
    const { t } = useLanguage();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const [returnDrafts, setReturnDrafts] = useState<
        Record<number, ReturnDraft>
    >({});

    const [reason, setReason] = useState<string | "">("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // ----------------------------------
    // Selected items and refund calculations
    // ----------------------------------

    const selectedItems = useMemo(() => {
        return sale.items
            .map((_, index) => {
                const draft = returnDrafts[index];
                const quantity = draft?.quantity ?? 0;

                const refundAmount =
                    quantity > 0
                        ? calculateReturnRefundAmount(
                              sale,
                              index,
                              quantity,
                              returns
                          )
                        : 0;

                return {
                    index,
                    quantity,
                    restockedBaseQuantity:
                        draft?.restockedBaseQuantity ?? 0,
                    refundAmount: refundAmount ?? 0,
                };
            })
            .filter((item) => item.quantity > 0);
    }, [sale, returnDrafts, returns]);

    const totalRefund = selectedItems.reduce(
        (total, item) => total + item.refundAmount,
        0
    );

    const customerBalance = sale.customerId
        ? calculateCustomerBalance(sale.customerId, transactions)
        : 0;

    const debtCreditAmount = Math.min(
        totalRefund,
        Math.max(0, customerBalance)
    );

    const cashRefundAmount = Math.max(
        0,
        totalRefund - debtCreditAmount
    );

    // ----------------------------------
    // Update draft
    // ----------------------------------

    const updateDraft = (
        index: number,
        updates: Partial<ReturnDraft>
    ) => {
        setReturnDrafts((previous) => {
            const current = previous[index] ?? {
                quantity: 0,
                restockedBaseQuantity: 0,
            };

            return {
                ...previous,
                [index]: {
                    ...current,
                    ...updates,
                },
            };
        });

        setError("");
    };

    const handleQuantityChange = (
        index: number,
        value: number
    ) => {
        const quantity = Number.isFinite(value)
            ? Math.max(0, Math.floor(value))
            : 0;

        const item = sale.items[index];

        if (!item) return;

        const baseQuantity =
            quantity * item.baseUnitsPerItem;

        updateDraft(index, {
            quantity,
            restockedBaseQuantity: Math.min(
                returnDrafts[index]?.restockedBaseQuantity ?? 0,
                baseQuantity
            ),
        });
    };

    const handleRestockChange = (
        index: number,
        value: number
    ) => {
        const quantity = returnDrafts[index]?.quantity ?? 0;
        const item = sale.items[index];

        if (!item) return;

        const baseQuantity =
            quantity * item.baseUnitsPerItem;

        const restockedBaseQuantity = Number.isFinite(value)
            ? Math.min(
                  baseQuantity,
                  Math.max(0, Math.floor(value))
              )
            : 0;

        updateDraft(index, { restockedBaseQuantity });
    };

    // ----------------------------------
    // Submit return
    // ----------------------------------

    const handleSubmitReturn = () => {
        setError("");

        if (!activeShift) {
            setError(
                t("An open shift is required to process a return.")
            );
            return;
        }

        if (!reason) {
            setError(t("Please select a return reason."));
            return;
        }

        if (selectedItems.length === 0) {
            setError(t("Select at least one item to return."));
            return;
        }

        setIsSubmitting(true);

        try {
            const result = dispatch(
                processSaleReturn({
                    saleId: sale.id,
                    reason,
                    items: selectedItems.map((item) => ({
                        saleItemIndex: item.index,
                        quantity: item.quantity,
                        restockedBaseQuantity:
                            item.restockedBaseQuantity,
                    })),
                })
            );

            if (!result) {
                throw new Error(
                    t("The return could not be processed.")
                );
            }

            navigate("/returns", {
                replace: true,
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? t(err.message)
                    : t("Something went wrong while processing the return.")
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 text-start">
            {/* Header */}

            <div>
                <Link
                    to={`/sales/${sale.id}`}
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-emerald-600"
                >
                    <ArrowLeft size={16} className="rtl:rotate-180" />
                    <T text="Back to Invoice" />
                </Link>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            <T text="Process Return" />
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            <T text="Invoice #" /> {sale.invoiceNumber}
                        </p>
                    </div>

                    <span className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
                        <T text="Return from invoice" />
                    </span>
                </div>
            </div>

            {/* Invoice Information */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-semibold text-slate-800">
                    <T text="Invoice Information" />
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                        <p className="text-xs text-slate-500">
                            <T text="Invoice Number" />
                        </p>

                        <p className="mt-1 font-semibold text-slate-800">
                            #{sale.invoiceNumber}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            <T text="Customer" />
                        </p>

                        <p className="mt-1 font-medium text-slate-800">
                            {sale.customerName || t("Walk-in Customer")}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            <T text="Invoice Date" />
                        </p>

                        <p className="mt-1 font-medium text-slate-800">
                            {formatDateTime(sale.createdAt)}
                        </p>
                    </div>
                </div>
            </section>

            {/* Items */}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5">
                    <h2 className="font-semibold text-slate-800">
                        <T text="Select Items to Return" />
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        <T text="Enter the quantity being returned for each medicine." />
                    </p>
                </div>

                <div className="divide-y divide-slate-100">
                    {sale.items.map((item, index) => (
                        <ReturnItemRow
                            key={`${item.medicineId}-${index}`}
                            sale={sale}
                            itemIndex={index}
                            returns={returns}
                            quantity={returnDrafts[index]?.quantity ?? 0}
                            restockedBaseQuantity={
                                returnDrafts[index]?.restockedBaseQuantity ?? 0
                            }
                            onQuantityChange={handleQuantityChange}
                            onRestockChange={handleRestockChange}
                        />
                    ))}
                </div>
            </section>

            {/* Return Reason */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="font-semibold text-slate-800">
                    <T text="Return Reason" />
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    <T text="Choose a reason from the list." />
                </p>

                <div
                    role="radiogroup"
                    aria-label={t("Return Reason")}
                    className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                >
                    {RETURN_REASON_OPTIONS.map((option) => {
                        const isSelected = reason === option.value;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => {
                                    setReason(option.value);
                                    setError("");
                                }}
                                className={`rounded-xl border px-3.5 py-2.5 text-start text-sm font-medium transition ${
                                    isSelected
                                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-200"
                                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                                <T text={option.label} />
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Refund Summary */}

            <RefundSummary
                selectedItemsCount={selectedItems.length}
                totalRefund={totalRefund}
                hasCustomer={Boolean(sale.customerId)}
                debtCreditAmount={debtCreditAmount}
                cashRefundAmount={cashRefundAmount}
            />

            {/* Shift Warning */}

            {!activeShift && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <AlertCircle size={19} className="shrink-0" />

                    <p>
                        <T text="No open shift found. Open a shift before processing a return." />
                    </p>
                </div>
            )}

            {/* Error */}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Actions */}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link
                    to={`/sales/${sale.id}`}
                    className="rounded-lg border border-slate-200 px-5 py-3 text-center text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                    <T text="Cancel" />
                </Link>

                <button
                    type="button"
                    onClick={handleSubmitReturn}
                    disabled={
                        isSubmitting ||
                        !activeShift ||
                        selectedItems.length === 0
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RotateCcw size={17} />

                    {t(isSubmitting ? "Processing..." : "Confirm Return")}
                </button>
            </div>
        </div>
    );
}

export default ReturnForm;