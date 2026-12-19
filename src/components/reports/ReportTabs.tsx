import { T } from "../../i18n/LanguageProvider";
import { REPORT_TABS } from "../../utils/reports/pageHelpers";
import type { ReportTab } from "../../utils/reports/pageHelpers";

type ReportTabsProps = {
    activeTab: ReportTab;
    onTabChange: (tab: ReportTab) => void;
};

function ReportTabs({ activeTab, onTabChange }: ReportTabsProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex gap-2 overflow-x-auto p-3">
                {REPORT_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onTabChange(tab.id)}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                isActive
                                    ? "bg-emerald-600 text-white shadow-sm dark:bg-[#062e24] dark:text-[#5EE9B5] dark:ring-1 dark:ring-[#5EE9B5]/40"
                                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            }`}
                        >
                            <Icon size={17} />
                            <T text={tab.label} />
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

export default ReportTabs;