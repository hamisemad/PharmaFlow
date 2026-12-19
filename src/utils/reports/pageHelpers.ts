import {
    BarChart3,
    CalendarDays,
    ChartNoAxesCombined,
    Clock,
    Package,
    ShoppingCart,
    TrendingUp,
    Wallet,
    Users,
    Trash2,
    RotateCcw,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { useReports } from "../../hooks/useReports";

// ============================================
// TYPES
// ============================================

export type ReportTab =
    | "inventory"
    | "sales"
    | "financial"
    | "purchases"
    | "cashFlow"
    | "shifts"
    | "customerDebt"
    | "disposals";

export type Metric = {
    label: string;
    value: number | null;
    format?: "currency" | "number" | "percentage";
    icon: LucideIcon;
    color: string;
};

export type DataRecord = Record<string, unknown>;

export type ReportTableData = {
    title: string;
    rows: DataRecord[];
};

export type ReportsData = ReturnType<typeof useReports>;

// ============================================
// REPORT TABS
// ============================================

export const REPORT_TABS: {
    id: ReportTab;
    label: string;
    icon: LucideIcon;
}[] = [
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "sales", label: "Sales", icon: TrendingUp },
    { id: "financial", label: "Financial", icon: Wallet },
    { id: "purchases", label: "Purchases", icon: ShoppingCart },
    { id: "cashFlow", label: "Cash Flow", icon: ChartNoAxesCombined },
    { id: "shifts", label: "Shifts", icon: Clock },
    { id: "customerDebt", label: "Customer Debt", icon: Users },
    { id: "disposals", label: "Disposals", icon: Trash2 },
];

// ============================================
// DATE HELPERS
// ============================================

export function getLocalDateString(date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function getMonthStart(): string {
    const today = new Date();

    return getLocalDateString(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );
}

// ============================================
// FORMATTING HELPERS
// ============================================

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat("en-EG", {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 2,
    }).format(value);
}

export function formatNumber(value: number): string {
    return new Intl.NumberFormat("en-EG", {
        maximumFractionDigits: 2,
    }).format(value);
}

export function formatMetricValue(
    value: number | null,
    format: Metric["format"] = "number"
): string {
    if (value === null) {
        return "N/A";
    }

    if (format === "currency") {
        return formatCurrency(value);
    }

    if (format === "percentage") {
        return `${formatNumber(value)}%`;
    }

    return formatNumber(value);
}

// ============================================
// REPORT METRICS
// ============================================

export function getMetrics(
    tab: ReportTab,
    reports: ReportsData
): Metric[] {
    const metric = (
        label: string,
        value: number | null,
        icon: LucideIcon,
        format: Metric["format"] = "number",
        color = "emerald"
    ): Metric => ({
        label,
        value,
        icon,
        format,
        color,
    });

    switch (tab) {
        case "inventory":
            return [
                metric("Total Medicines", reports.inventory.totalMedicines, Package),
                metric("In Stock", reports.inventory.inStock, Package),
                metric("Low Stock", reports.inventory.lowStock, Package, "number", "amber"),
                metric("Out of Stock", reports.inventory.outOfStock, Package, "number", "red"),
                metric("Expired Medicines", reports.inventory.expiredMedicines, RotateCcw, "number", "red"),
                metric("Expiring Soon", reports.inventory.expiringSoonMedicines, CalendarDays, "number", "amber"),
                metric("Stock Value", reports.inventory.stockValue, Wallet, "currency"),
                metric("Unvalued Stock Units", reports.inventory.unvaluedStockUnits, Package),
            ];

        case "sales":
            return [
                metric("Total Sales", reports.sales.salesCount, ShoppingCart),
                metric("Total Revenue", reports.sales.totalRevenue, Wallet, "currency"),
                metric("Total Discounts", reports.sales.totalDiscounts, Wallet, "currency", "amber"),
                metric("Items Sold", reports.sales.totalItemsSold, Package),
                metric("Average Sale Value", reports.sales.averageSaleValue, TrendingUp, "currency"),
            ];

        case "financial":
            return [
                metric("Total Sales", reports.financial.totalSales, TrendingUp, "currency"),
                metric("Total Returns", reports.financial.totalReturns, RotateCcw, "currency", "amber"),
                metric("Net Sales", reports.financial.netSales, Wallet, "currency"),
                metric("Cost of Goods Sold", reports.financial.costOfGoodsSold, ShoppingCart, "currency"),
                metric("Net Cost of Goods Sold", reports.financial.netCostOfGoodsSold, ShoppingCart, "currency"),
                metric("Gross Profit", reports.financial.grossProfit, TrendingUp, "currency"),
                metric("Gross Profit Margin", reports.financial.grossProfitMargin, ChartNoAxesCombined, "percentage"),
                metric("Cash Refunds", reports.financial.cashRefunds, Wallet, "currency", "red"),
                metric("Customer Debt Credits", reports.financial.customerDebtCredits, Users, "currency"),
                metric("Missing Historical Cost Units", reports.financial.missingHistoricalCostUnits, Package, "number", "amber"),
            ];

        case "purchases":
            return [
                metric("Purchase Invoices", reports.purchases.invoiceCount, ShoppingCart),
                metric("Total Expenditure", reports.purchases.totalExpenditure, Wallet, "currency", "red"),
                metric("Packages Purchased", reports.purchases.totalPackagesPurchased, Package),
                metric("Base Units Purchased", reports.purchases.totalBaseUnitsPurchased, Package),
                metric("Average Invoice Value", reports.purchases.averageInvoiceValue, TrendingUp, "currency"),
            ];

        case "cashFlow":
            return [
                metric("Transactions", reports.cashFlow.transactionCount, BarChart3),
                metric("Cash Sales", reports.cashFlow.cashSales, Wallet, "currency"),
                metric("Customer Collections", reports.cashFlow.customerCollections, Users, "currency"),
                metric("Cash Refunds", reports.cashFlow.cashRefunds, RotateCcw, "currency", "red"),
                metric("Total Cash In", reports.cashFlow.totalCashIn, TrendingUp, "currency"),
                metric("Total Cash Out", reports.cashFlow.totalCashOut, Wallet, "currency", "red"),
                metric("Net Cash Flow", reports.cashFlow.netCashFlow, ChartNoAxesCombined, "currency"),
            ];

        case "shifts":
            return [
                metric("Total Shifts", reports.shifts.totalShifts, Clock),
                metric("Open Shifts", reports.shifts.openShifts, Clock, "number", "amber"),
                metric("Closed Shifts", reports.shifts.closedShifts, Clock),
                metric("Opening Cash", reports.shifts.totalOpeningCash, Wallet, "currency"),
                metric("Expected Closing Cash", reports.shifts.totalExpectedClosingCash, Wallet, "currency"),
                metric("Actual Closing Cash", reports.shifts.totalActualClosingCash, Wallet, "currency"),
                metric("Cash Sales", reports.shifts.totalCashSales, TrendingUp, "currency"),
                metric("Customer Collections", reports.shifts.totalCustomerPayments, Users, "currency"),
                metric("Cash Refunds", reports.shifts.totalCashRefunds, RotateCcw, "currency", "red"),
                metric("Cash Difference", reports.shifts.totalCashDifference, Wallet, "currency", "amber"),

                // Morning vs evening average sales
                metric(
                    "Morning Avg. Sales / Shift",
                    reports.shifts.morningShift.averageSalesPerShift,
                    TrendingUp,
                    "currency"
                ),

                metric(
                    "Evening Avg. Sales / Shift",
                    reports.shifts.eveningShift.averageSalesPerShift,
                    TrendingUp,
                    "currency"
                ),
            ];

        case "customerDebt":
            return [
                metric("Outstanding Debt", reports.customerDebt.totalOutstandingDebt, Wallet, "currency", "red"),
                metric("Customers With Debt", reports.customerDebt.customersWithDebt, Users),
                metric("Credit Sales", reports.customerDebt.periodCreditSales, ShoppingCart, "currency"),
                metric("Payments Collected", reports.customerDebt.periodPayments, Wallet, "currency"),
                metric("Return Credits", reports.customerDebt.periodReturnCredits, RotateCcw, "currency"),
                metric("Period Debt Change", reports.customerDebt.periodDebtChange, TrendingUp, "currency"),
            ];

        case "disposals":
            return [
                metric("Disposal Transactions", reports.disposals.disposalCount, Trash2),
                metric("Units Disposed", reports.disposals.totalUnitsDisposed, Package),
                metric("Disposal Cost", reports.disposals.totalDisposalCost, Wallet, "currency", "red"),
            ];
    }
}

// ============================================
// REPORT TABLES
// ============================================

function getReportRecord(
    tab: ReportTab,
    reports: ReportsData
): DataRecord {
    return reports[tab] as unknown as DataRecord;
}

export function getReportTables(
    tab: ReportTab,
    reports: ReportsData
): ReportTableData[] {
    const report = getReportRecord(tab, reports);

    const tableLabels: Record<string, string> = {
        bestSellingMedicines: "Best Selling Medicines",
        supplierSpending: "Supplier Spending",
        monthlySpending: "Monthly Purchase Spending",
        monthlyCashFlow: "Monthly Cash Flow",
        employeePerformance: "Employee Performance",
        customerBalances: "Customer Balances",
        disposalReasons: "Disposal Reasons",
        medicineDisposals: "Medicine Disposals",
        monthlyDisposals: "Monthly Disposals",
    };

    const tables = Object.entries(report)
        .filter(([key, value]) => {
            return (
                Array.isArray(value) &&
                value.length > 0 &&
                tableLabels[key] !== undefined
            );
        })
        .map(([key, value]) => ({
            title: tableLabels[key],
            rows: value as DataRecord[],
        }));

    // ========================================
    // MORNING VS EVENING PERFORMANCE
    // ========================================

    if (tab === "shifts") {
        const shiftTypeRows: DataRecord[] = [
            {
                ...reports.shifts.morningShift,
                shiftType: "Morning",
            },
            {
                ...reports.shifts.eveningShift,
                shiftType: "Evening",
            },
        ];

        tables.unshift({
            title: "Morning vs Evening Performance",
            rows: shiftTypeRows,
        });
    }

    return tables;
}

// ============================================
// CHART DATA
// ============================================

export function getChartRows(
    tab: ReportTab,
    reports: ReportsData
): DataRecord[] {
    const tables = getReportTables(tab, reports);

    if (tables.length === 0) {
        return [];
    }

    if (tab === "shifts") {
        const shiftPerformanceTable = tables.find(
            (table) =>
                table.title === "Morning vs Evening Performance"
        );

        return shiftPerformanceTable?.rows ?? [];
    }

    const preferredTable = tables.find((table) =>
        [
            "Monthly Purchase Spending",
            "Monthly Cash Flow",
            "Monthly Disposals",
        ].includes(table.title)
    );

    return preferredTable?.rows ?? tables[0].rows;
}

// ============================================
// CHART LABEL / VALUE HELPERS
// ============================================

export function getLabelKey(row: DataRecord): string {
    const preferredKeys = [
        "shiftType",
        "month",
        "name",
        "medicineName",
        "supplierName",
        "employeeName",
        "customerName",
        "reason",
        "date",
        "label",
    ];

    return (
        preferredKeys.find((key) => typeof row[key] === "string") ??
        Object.keys(row).find((key) => typeof row[key] === "string") ??
        ""
    );
}

export function getValueKey(row: DataRecord): string {
    const preferredKeys = [
        "averageSalesPerShift",
        "amount",
        "revenue",
        "quantity",
        "total",
        "cost",
        "balance",
        "spending",
        "count",
    ];

    return (
        preferredKeys.find((key) => typeof row[key] === "number") ??
        Object.keys(row).find((key) => typeof row[key] === "number") ??
        ""
    );
}

// ============================================
// TABLE FORMATTING
// ============================================

export function formatColumnName(value: string): string {
    return value
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (letter) => letter.toUpperCase());
}

export function formatTableValue(
    key: string,
    value: unknown
): string {
    if (value === null || value === undefined) {
        return "—";
    }

    if (typeof value === "number") {
        const currencyFields =
            /amount|revenue|price|cost|balance|spending|cash|profit|refund|debt|sales|payments|difference/i;

        return currencyFields.test(key)
            ? formatCurrency(value)
            : formatNumber(value);
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    return String(value);
}

// ============================================
// CSV EXPORT
// ============================================

export function exportReportCsv(
    tables: ReportTableData[],
    activeTab: ReportTab
): boolean {
    const rows: DataRecord[] = tables.flatMap(
        (table): DataRecord[] =>
            table.rows.map(
                (row): DataRecord => ({
                    section: table.title,
                    ...row,
                })
            )
    );

    if (rows.length === 0) {
        return false;
    }

    const columns = Array.from(
        new Set(rows.flatMap((row) => Object.keys(row)))
    );

    const escapeCsv = (value: unknown) => {
        const text = String(value ?? "");
        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
        columns.map(escapeCsv).join(","),
        ...rows.map((row) =>
            columns
                .map((column) => escapeCsv(row[column]))
                .join(",")
        ),
    ].join("\n");

    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `farmaflow-${activeTab}-report.csv`;
    link.click();

    URL.revokeObjectURL(url);

    return true;
}