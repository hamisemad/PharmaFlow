import { CalendarDays } from "lucide-react";
import { T } from "../../i18n/LanguageProvider";

type ReportFiltersProps = {
    startDate: string;
    endDate: string;
    today: string;
    isInvalidDateRange: boolean;
    setStartDate: (date: string) => void;
    setEndDate: (date: string) => void;
    onResetDates: () => void;
    onSelectLast7Days: () => void;
    onSelectThisMonth: () => void;
};

function ReportFilters({
    startDate,
    endDate,
    today,
    isInvalidDateRange,
    setStartDate,
    setEndDate,
    onResetDates,
    onSelectLast7Days,
    onSelectThisMonth,
}: ReportFiltersProps) {
    const last7DaysDate = new Date();
    last7DaysDate.setDate(last7DaysDate.getDate() - 6);
    const last7DaysStr = last7DaysDate.toISOString().slice(0, 10);

    const monthStartStr = `${today.slice(0, 7)}-01`;

    const isAllDates = !startDate && !endDate;
    const isLast7Days = startDate === last7DaysStr && endDate === today;
    const isThisMonth = startDate === monthStartStr && endDate === today;

    const presetButtonClass = (active: boolean) =>
        `rounded-lg border px-3 py-2 text-sm font-medium transition ${
            active
                ? "border-emerald-500/40 bg-emerald-50 text-emerald-700 dark:border-[#5EE9B5]/40 dark:bg-[#062e24] dark:text-[#5EE9B5]"
                : "border-slate-200 text-slate-600 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
        }`;

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-start shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <CalendarDays
                            size={18}
                            className="text-emerald-600 dark:text-emerald-400"
                        />

                        <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                            <T text="Report Period" />
                        </h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={onResetDates}
                            className={presetButtonClass(isAllDates)}
                        >
                            <T text="All Dates" />
                        </button>

                        <button
                            type="button"
                            onClick={onSelectLast7Days}
                            className={presetButtonClass(isLast7Days)}
                        >
                            <T text="Last 7 Days" />
                        </button>

                        <button
                            type="button"
                            onClick={onSelectThisMonth}
                            className={presetButtonClass(isThisMonth)}
                        >
                            <T text="This Month" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-300">
                            <T text="From Date" />
                        </span>

                        <input
                            type="date"
                            dir="ltr"
                            value={startDate}
                            max={endDate || undefined}
                            onChange={(event) =>
                                setStartDate(event.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                    </label>

                    <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-300">
                            <T text="To Date" />
                        </span>

                        <input
                            type="date"
                            dir="ltr"
                            value={endDate}
                            min={startDate || undefined}
                            max={today}
                            onChange={(event) =>
                                setEndDate(event.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        />
                    </label>
                </div>
            </div>

            {isInvalidDateRange && (
                <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">
                    <T text="The start date cannot be after the end date." />
                </p>
            )}
        </section>
    );
}

export default ReportFilters;