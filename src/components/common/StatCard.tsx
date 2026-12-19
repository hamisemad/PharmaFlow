import { useLanguage } from "../../i18n/LanguageProvider";
import type { LucideIcon } from "lucide-react";

type StatCardProps = {
    title: string;
    value: number | string;
    description: string;
    icon: LucideIcon;
    iconClassName: string;
};

function StatCard({
    title,
    value,
    description,
    icon: Icon,
    iconClassName,
}: StatCardProps) {
    const { t } = useLanguage();

    return (
        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition sm:p-5 dark:border-slate-800/90 dark:bg-[#0f172a] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_14px_32px_-16px_rgba(0,0,0,0.85)]">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    <p className="wrap-break-word text-xs font-medium leading-snug text-slate-500 sm:text-sm dark:text-slate-300">
                        {t(title)}
                    </p>

                    <p className="mt-1.5 text-xl font-bold tracking-tight tabular-nums text-slate-900 sm:mt-2 sm:text-3xl dark:text-slate-100">
                        {value}
                    </p>
                </div>

                <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${iconClassName}`}
                >
                    <Icon className="h-4 w-4 sm:h-5.5 sm:w-5.5" />
                </div>
            </div>

            <p className="mt-2.5 wrap-break-word text-xs leading-relaxed text-slate-500 sm:mt-4 sm:text-sm dark:text-slate-400">
                {t(description)}
            </p>
        </article>
    );
}

export default StatCard;