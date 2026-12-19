import { T } from "../../i18n/LanguageProvider";
import { formatCurrency } from "../../utils/returnFormatting";

type RefundSummaryProps = {
    selectedItemsCount: number;
    totalRefund: number;
    hasCustomer: boolean;
    debtCreditAmount: number;
    cashRefundAmount: number;
};

function RefundSummary({
    selectedItemsCount,
    totalRefund,
    hasCustomer,
    debtCreditAmount,
    cashRefundAmount,
}: RefundSummaryProps) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm">
            <h2 className="font-semibold text-slate-800">
                <T text="Refund Summary" />
            </h2>

            <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                        <T text="Selected Items" />
                    </span>

                    <span className="font-medium text-slate-800">
                        {selectedItemsCount}
                    </span>
                </div>

                <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
                    <span className="font-semibold text-slate-800">
                        <T text="Total Refund" />
                    </span>

                    <span className="text-lg font-bold text-slate-900">
                        {formatCurrency(totalRefund)}
                        <span className="ms-1 text-xs font-normal text-slate-500">
                            <T text="EGP" />
                        </span>
                    </span>
                </div>

                {hasCustomer && (
                    <>
                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                <T text="Applied to Customer Debt" />
                            </span>

                            <span className="font-medium text-emerald-700">
                                {formatCurrency(debtCreditAmount)}
                                <span className="ms-1 text-xs font-normal text-emerald-600">
                                    <T text="EGP" />
                                </span>
                            </span>
                        </div>

                        <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                                <T text="Cash Refund" />
                            </span>

                            <span className="font-medium text-slate-800">
                                {formatCurrency(cashRefundAmount)}
                                <span className="ms-1 text-xs font-normal text-slate-500">
                                    <T text="EGP" />
                                </span>
                            </span>
                        </div>
                    </>
                )}

                {!hasCustomer && (
                    <div className="flex justify-between gap-4">
                        <span className="text-slate-500">
                            <T text="Cash Refund" />
                        </span>

                        <span className="font-medium text-slate-800">
                            {formatCurrency(cashRefundAmount)}
                            <span className="ms-1 text-xs font-normal text-slate-500">
                                <T text="EGP" />
                            </span>
                        </span>
                    </div>
                )}
            </div>
        </section>
    );
}

export default RefundSummary;