import { useMemo, useState } from "react";
import { useLanguage, T } from "../i18n/LanguageProvider";
import { useReports } from "../hooks/useReports";

import {
    Download,
    RefreshCw,
} from "lucide-react";

import ReportFilters from "../components/reports/ReportFilters";
import ReportTabs from "../components/reports/ReportTabs";
import ReportSummary from "../components/reports/ReportSummary";
import ReportCharts from "../components/reports/ReportCharts";
import ReportTables from "../components/reports/ReportTables";

import {
    REPORT_TABS,
    getLocalDateString,
    getMonthStart,
    getMetrics,
    getReportTables,
    getChartRows,
    exportReportCsv,
    type ReportTab,
} from "../utils/reports/pageHelpers";

function ReportsPage() {
    const { t } = useLanguage();

    const today = getLocalDateString();

    const [activeTab, setActiveTab] = useState<ReportTab>("inventory");
    const [startDate, setStartDate] = useState(getMonthStart);
    const [endDate, setEndDate] = useState(today);

    const reports = useReports({
        startDate,
        endDate,
    });

    const isInvalidDateRange =
        Boolean(startDate && endDate && startDate > endDate);

    // Report data
    const metrics = useMemo(
        () => getMetrics(activeTab, reports),
        [activeTab, reports]
    );

    const tables = useMemo(
        () => getReportTables(activeTab, reports),
        [activeTab, reports]
    );

    const chartRows = useMemo(
        () => getChartRows(activeTab, reports),
        [activeTab, reports]
    );

    const activeTabInfo = REPORT_TABS.find(
        (tab) => tab.id === activeTab
    );

    // Date filter handlers
    const resetDates = () => {
        setStartDate("");
        setEndDate("");
    };

    const selectLast7Days = () => {
        const date = new Date();
        date.setDate(date.getDate() - 6);

        setStartDate(getLocalDateString(date));
        setEndDate(today);
    };

    const selectThisMonth = () => {
        setStartDate(getMonthStart());
        setEndDate(today);
    };

    // CSV export
    const exportCurrentReport = () => {
        const exported = exportReportCsv(tables, activeTab);

        if (!exported) {
            window.alert(
                t("There is no detailed data to export.")
            );
        }
    };

    return (
        <section className="space-y-6 text-end">

                <button
                    type="button"
                    onClick={exportCurrentReport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                    <Download size={17} />
                    <T text="Export CSV" />
                </button>

            {/* Date Filters */}
            <ReportFilters
                startDate={startDate}
                endDate={endDate}
                today={today}
                isInvalidDateRange={isInvalidDateRange}
                setStartDate={setStartDate}
                setEndDate={setEndDate}
                onResetDates={resetDates}
                onSelectLast7Days={selectLast7Days}
                onSelectThisMonth={selectThisMonth}
            />

            {/* Report Navigation */}
            <ReportTabs
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            {/* Active Report Header */}
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-2.5 dark:bg-emerald-950/70">
                    {activeTabInfo && (
                        <activeTabInfo.icon
                            size={21}
                            className="text-emerald-600 dark:text-emerald-300"
                        />
                    )}
                </div>

                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {t(activeTabInfo?.label ?? "Reports")}
                    </h2>

                    <p className="text-sm text-slate-500 dark:text-slate-300">
                        <T text="Report summary and detailed breakdown" />
                    </p>
                </div>
            </div>

            {/* Summary Cards */}
            {!isInvalidDateRange && (
                <ReportSummary metrics={metrics} />
            )}

            {/* Charts */}
            {!isInvalidDateRange && (
                <ReportCharts
                    activeTab={activeTab}
                    reports={reports}
                    chartRows={chartRows}
                />
            )}

            {/* Detailed Tables */}
            {!isInvalidDateRange && (
                <ReportTables tables={tables} />
            )}

            {/* Empty State */}
            {!isInvalidDateRange &&
                tables.length === 0 &&
                activeTab !== "inventory" && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                            <RefreshCw size={25} />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-900 dark:text-slate-100">
                            <T text="No detailed data available" />
                        </h3>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                            <T text="Records will appear here once transactions are recorded." />
                        </p>
                    </div>
                )}
        </section>
    );
}

export default ReportsPage;