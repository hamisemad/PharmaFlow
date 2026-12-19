import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useMemo } from "react";

import type { Sale } from "../../types/sale";

import {
    calculateReturnRefundAmount,
    getReturnedQuantity,
    getRemainingReturnableQuantity,
} from "../../utils/returnCalculations";
import { formatCurrency } from "../../utils/returnFormatting";

type ReturnItemRowProps = {
    sale: Sale;
    itemIndex: number;
    returns: Parameters<typeof getReturnedQuantity>[2];
    quantity: number;
    restockedBaseQuantity: number;
    onQuantityChange: (index: number, quantity: number) => void;
    onRestockChange: (index: number, quantity: number) => void;
};

function ReturnItemRow({
    sale,
    itemIndex,
    returns,
    quantity,
    restockedBaseQuantity,
    onQuantityChange,
    onRestockChange,
}: ReturnItemRowProps) {
    const { t } = useLanguage();
    const item = sale.items[itemIndex];

    const returnedQuantity = useMemo(
        () => getReturnedQuantity(sale.id, itemIndex, returns),
        [sale.id, itemIndex, returns]
    );

    const remainingQuantity = useMemo(
        () => getRemainingReturnableQuantity(sale, itemIndex, returns),
        [sale, itemIndex, returns]
    );

    const baseQuantity = quantity * item.baseUnitsPerItem;

    const disposedQuantity = baseQuantity - restockedBaseQuantity;

    const refundAmount =
        quantity > 0
            ? calculateReturnRefundAmount(sale, itemIndex, quantity, returns)
            : 0;

    const canReturn = remainingQuantity > 0;

    return (
        <div
            className={`p-5 text-start ${
                !canReturn ? "bg-slate-50/70" : ""
            }`}
        >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                {/* Medicine Information */}

                <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-800">
                        {item.medicineName}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        <T text="Original" />: {item.quantity} {t(item.unitLabel)}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                        <span className="text-slate-500">
                            <T text="Previously returned" />: {returnedQuantity}
                        </span>

                        <span
                            className={`font-medium ${
                                canReturn
                                    ? "text-emerald-700"
                                    : "text-slate-400"
                            }`}
                        >
                            <T text="Remaining" />: {remainingQuantity}
                        </span>
                    </div>
                </div>

                {/* Return Quantity */}

                <div className="w-full lg:w-40">
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                        <T text="Return Quantity" />
                    </label>

                    <input
                        type="number"
                        min={0}
                        max={remainingQuantity}
                        step={1}
                        disabled={!canReturn}
                        value={quantity || ""}
                        placeholder="0"
                        onChange={(event) =>
                            onQuantityChange(
                                itemIndex,
                                Number(event.target.value)
                            )
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-start text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
                    />
                </div>
            </div>

            {/* Restock / Dispose */}

            {quantity > 0 && (
                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <p className="text-xs text-slate-500">
                                <T text="Returned Base Units" />
                            </p>

                            <p className="mt-1 font-semibold text-slate-800">
                                {baseQuantity}
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-emerald-700">
                                <T text="Restock Quantity" />
                            </label>

                            <input
                                type="number"
                                min={0}
                                max={baseQuantity}
                                step={1}
                                value={restockedBaseQuantity}
                                onChange={(event) =>
                                    onRestockChange(
                                        itemIndex,
                                        Number(event.target.value)
                                    )
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-start text-sm outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                <T text="Dispose Quantity" />
                            </p>

                            <p className="mt-1 font-semibold text-red-600">
                                {disposedQuantity}
                            </p>
                        </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        <T text="Restocked and disposed quantities are measured in base units" />{" "}
                        ({t(item.unitLabel)} = {item.baseUnitsPerItem}{" "}
                        <T text="base units" />).
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                        <span className="text-sm text-slate-500">
                            <T text="Refund for this item" />
                        </span>

                        <span className="font-semibold text-slate-900">
                            {refundAmount === null ? (
                                "—"
                            ) : (
                                <>
                                    {formatCurrency(refundAmount)}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                        <T text="EGP" />
                                    </span>
                                </>
                            )}
                        </span>
                    </div>
                </div>
            )}

            {!canReturn && (
                <p className="mt-3 text-xs text-slate-400">
                    <T text="This item has already been fully returned." />
                </p>
            )}
        </div>
    );
}

export default ReturnItemRow;