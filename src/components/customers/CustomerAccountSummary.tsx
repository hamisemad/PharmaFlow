import { useLanguage } from "../../i18n/LanguageProvider";
import {
    Wallet,
    TrendingUp,
    ArrowDownCircle,
    CreditCard,
    CalendarDays,
    ShieldCheck,
} from "lucide-react";

type CustomerAccountSummaryProps = {
    creditSales: number;
    payments: number;
    balance: number;
    creditLimit: number;
    paymentPeriodDays: number;
};

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP",
    }).format(amount);
}

function CustomerAccountSummary({
    creditSales,
    payments,
    balance,
    creditLimit,
    paymentPeriodDays,
}: CustomerAccountSummaryProps) {
    const { t } = useLanguage();
    const availableCredit = Math.max(
        creditLimit - Math.max(balance, 0),
        0
    );

    // ================================
    // Balance Display
    // ================================

    const balanceTitle =
        balance > 0
            ? "Outstanding Balance"
            : balance < 0
                ? "Customer Credit"
                : "Settled";

    const balanceAmount = Math.abs(balance);

    const balanceColor =
        balance > 0
            ? "text-red-600 dark:text-red-400"
            : balance < 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-gray-800 dark:text-slate-100";

    const balanceBgColor =
        balance > 0
            ? "bg-red-50 dark:bg-red-950/70"
            : balance < 0
                ? "bg-emerald-50 dark:bg-emerald-950/70"
                : "bg-gray-50 dark:bg-slate-800";

    const summaryCards = [
        {
            title: "Credit Sales",
            amount: formatCurrency(creditSales),
            icon: TrendingUp,
            color: "text-orange-600 dark:text-orange-400",
            bgColor: "bg-orange-50 dark:bg-orange-950/70",
        },
        {
            title: "Total Payments",
            amount: formatCurrency(payments),
            icon: ArrowDownCircle,
            color: "text-green-600 dark:text-emerald-400",
            bgColor: "bg-green-50 dark:bg-emerald-950/70",
        },
        {
            title: balanceTitle,
            amount: formatCurrency(balanceAmount),
            icon: Wallet,
            color: balanceColor,
            bgColor: balanceBgColor,
        },
        {
            title: "Credit Limit",
            amount: formatCurrency(creditLimit),
            icon: ShieldCheck,
            color: "text-blue-600 dark:text-sky-400",
            bgColor: "bg-blue-50 dark:bg-sky-950/70",
        },
        {
            title: "Available Credit",
            amount: formatCurrency(availableCredit),
            icon: CreditCard,
            color: availableCredit > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400",
            bgColor: availableCredit > 0
                ? "bg-emerald-50 dark:bg-emerald-950/70"
                : "bg-red-50 dark:bg-red-950/70",
        },
        {
            title: "Payment Period",
            amount: `${paymentPeriodDays} ${t("days")}`,
            icon: CalendarDays,
            color: "text-purple-600 dark:text-purple-400",
            bgColor: "bg-purple-50 dark:bg-purple-950/70",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 text-start sm:grid-cols-2 lg:grid-cols-3">
            {summaryCards.map((card) => {
                const Icon = card.icon;

                return (
                    <div
                        key={t(card.title)}
                        className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-500 dark:text-slate-300">
                                {t(card.title)}
                            </p>

                            <div className={`rounded-xl p-2 ${card.bgColor}`}>
                                <Icon
                                    size={20}
                                    className={card.color}
                                />
                            </div>
                        </div>

                        <p className={`mt-4 text-2xl font-bold ${card.color}`}>
                            {card.amount}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}

export default CustomerAccountSummary;