import { T } from "../../i18n/LanguageProvider";
import {
    RotateCcw,
    Wallet,
} from "lucide-react";

type ReturnSummaryCardsProps = {
    totalReturns: number;
    totalRefunded: number;
    totalCashRefunds: number;
};

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatCount(count: number) {
    return new Intl.NumberFormat("en-EG", {
        maximumFractionDigits: 0,
    }).format(count);
}

function ReturnSummaryCards({
    totalReturns,
    totalRefunded,
    totalCashRefunds,
}: ReturnSummaryCardsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 text-start sm:grid-cols-3">

            {/* Total Returns */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-500">
                        <T text="Total Returns" />
                    </p>

                    <RotateCcw
                        size={20}
                        className="shrink-0 text-emerald-600"
                    />
                </div>

                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                    {formatCount(totalReturns)}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                    <T text="Recorded return transactions" />
                </p>
            </div>

            {/* Total Refunded */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-500">
                        <T text="Total Refunded" />
                    </p>

                    <Wallet
                        size={20}
                        className="shrink-0 text-blue-600"
                    />
                </div>

                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                    {formatCurrency(totalRefunded)}
                    <span className="ms-1 text-sm font-medium text-slate-500">
                        <T text="EGP" />
                    </span>
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                    <T text="Total customer refund value" />
                </p>
            </div>

            {/* Cash Refunded */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-500">
                        <T text="Cash Refunded" />
                    </p>

                    <Wallet
                        size={20}
                        className="shrink-0 text-amber-600"
                    />
                </div>

                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                    {formatCurrency(totalCashRefunds)}
                    <span className="ms-1 text-sm font-medium text-slate-500">
                        <T text="EGP" />
                    </span>
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                    <T text="Actual cash returned to customers" />
                </p>
            </div>

        </div>
    );
}

export default ReturnSummaryCards;