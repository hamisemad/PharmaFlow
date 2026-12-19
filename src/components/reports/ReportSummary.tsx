import { T } from "../../i18n/LanguageProvider";
import { formatMetricValue } from "../../utils/reports/pageHelpers";

import type { Metric } from "../../utils/reports/pageHelpers";

function SummaryCard({ metric }: { metric: Metric }) {
    const Icon = metric.icon;

    const colorClasses: Record<string, string> = {
        emerald:
            "bg-emerald-50 text-emerald-600 dark:bg-[#062e24] dark:text-[#5EE9B5]",
        amber:
            "bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300",
        red:
            "bg-red-50 text-red-600 dark:bg-red-950/70 dark:text-red-300",
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-300">
                    <T text={metric.label} />
                </p>

                <div
                    className={`rounded-xl p-2.5 ${
                        colorClasses[metric.color] ?? colorClasses.emerald
                    }`}
                >
                    <Icon size={19} />
                </div>
            </div>

            <p className="mt-4 wrap-break-word text-2xl font-bold text-slate-900 dark:text-slate-100">
                {formatMetricValue(metric.value, metric.format)}
            </p>
        </div>
    );
}

type ReportSummaryProps = {
    metrics: Metric[];
};

function ReportSummary({ metrics }: ReportSummaryProps) {
    return (
        <div className="grid gap-4 text-start sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
                <SummaryCard key={metric.label} metric={metric} />
            ))}
        </div>
    );
}

export default ReportSummary;