import { T, useLanguage } from "../i18n/LanguageProvider";
import { translateAlertMessage } from "../i18n/alertTranslations";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import type { Sale } from "../types/sale";
import { Link } from "react-router-dom";

import {
  AlertTriangle,
  Package,
  Pill,
  Users,
  Wallet,
  ArrowDownCircle,
} from "lucide-react";

import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import StatCard from "../components/common/StatCard";
import { getMedicineAlerts } from "../utils/medicineAlerts";
import { calculateCustomerBalance } from "../utils/customerBalance";

// Returns a local date in YYYY-MM-DD format.
function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Calculates sales totals for the last 7 calendar days.
function getWeeklySales(sales: Sale[]) {
  const today = new Date();

  // Generate the last 7 days, including today.
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - (6 - index)
    );

    return {
      dateKey: getDateKey(date),
      day: new Intl.DateTimeFormat(
        document.documentElement.lang === "ar" ? "ar-EG" : "en-EG",
        {
          weekday: "short",
        }
      ).format(date),
    };
  });

  // Initialize every day with zero sales.
  const dailySales = new Map<string, number>();

  days.forEach(({ dateKey }) => {
    dailySales.set(dateKey, 0);
  });

  // Add completed invoice totals to their corresponding days.
  sales.forEach((sale) => {
    const saleDate = new Date(sale.createdAt);

    if (Number.isNaN(saleDate.getTime())) {
      return;
    }

    const dateKey = getDateKey(saleDate);

    if (dailySales.has(dateKey)) {
      dailySales.set(dateKey, (dailySales.get(dateKey) ?? 0) + sale.total);
    }
  });

  return days.map(({ dateKey, day }) => ({
    day,
    amount: dailySales.get(dateKey) ?? 0,
  }));
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
  }).format(amount);
}

const panelClass =
  "min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition sm:p-6 dark:border-slate-800/90 dark:bg-[#0f172a] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_14px_32px_-16px_rgba(0,0,0,0.85)]";

const actionLinkClass =
  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700 sm:text-sm dark:text-[#5EE9B5] dark:hover:bg-[#5EE9B5]/10 dark:hover:text-[#86f3c9]";

function DashboardPage() {
  const { t } = useLanguage();

  // Medicine State
  const medicines = useSelector((state: RootState) => state.medicines.items);

  const stockBatches = useSelector(
    (state: RootState) => state.medicines.stockBatches
  );

  // Customer State
  const customers = useSelector((state: RootState) => state.customers.items);
  const customerTransactions = useSelector(
    (state: RootState) => state.customerTransactions.items
  );

  // Sales State
  const sales = useSelector((state: RootState) => state.sales.items);

  // Calculate weekly sales from actual completed invoices.
  const weeklySales = getWeeklySales(sales);

  // Medicine statistics
  const totalMedicines = medicines.length;

  const lowStockCount = medicines.filter(
    (medicine) => medicine.stockStatus === "low-stock"
  ).length;

  const outOfStockCount = medicines.filter(
    (medicine) => medicine.stockStatus === "out-of-stock"
  ).length;

  const inStockCount = medicines.filter(
    (medicine) => medicine.stockStatus === "in-stock"
  ).length;

  // Shared alert calculation
  const alerts = getMedicineAlerts(medicines, stockBatches);

  // Count individual batches approaching expiry
  const expiringSoonCount = alerts.filter(
    (alert) => alert.status === "Expiring Soon"
  ).length;

  // Dashboard stock chart data
  const stockOverview = [
    {
      name: t("In Stock"),
      value: inStockCount,
      color: "#5EE9B5",
    },
    {
      name: t("Low Stock"),
      value: lowStockCount,
      color: "#f59e0b",
    },
    {
      name: t("Out of Stock"),
      value: outOfStockCount,
      color: "#ef4444",
    },
  ];

  // Show the three highest-priority alerts
  const recentAlerts = alerts.slice(0, 3).map((alert) => ({
    ...alert,
    statusClassName:
      alert.status === "Expired" || alert.status === "Out of Stock"
        ? "bg-red-50 text-red-700 border border-red-200/70 dark:bg-red-950/75 dark:text-red-300 dark:border-red-500/30"
        : alert.status === "Expiring Soon"
          ? "bg-orange-50 text-orange-700 border border-orange-200/70 dark:bg-orange-950/75 dark:text-orange-300 dark:border-orange-500/30"
          : "bg-amber-50 text-amber-700 border border-amber-200/70 dark:bg-amber-950/75 dark:text-amber-300 dark:border-amber-500/30",
  }));

  // Dashboard statistic cards
  const dashboardStats = [
    {
      title: "Total Medicines",
      value: totalMedicines,
      description: "Medicines currently registered",
      icon: Pill,
      iconClassName:
        "bg-emerald-50 text-emerald-600 dark:bg-[#062e24] dark:text-[#5EE9B5] dark:border dark:border-[#5EE9B5]/30",
    },
    {
      title: "Low Stock",
      value: lowStockCount,
      description: "Medicines below the stock limit",
      icon: Package,
      iconClassName:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/75 dark:text-amber-300 dark:border dark:border-amber-400/25",
    },
    {
      title: "Out of Stock",
      value: outOfStockCount,
      description: "Medicines with zero stock",
      icon: Package,
      iconClassName:
        "bg-red-50 text-red-600 dark:bg-red-950/75 dark:text-red-300 dark:border dark:border-red-400/25",
    },
    {
      title: "Expiring Soon",
      value: expiringSoonCount,
      description: "Batches expiring within 90 days",
      icon: AlertTriangle,
      iconClassName:
        "bg-orange-50 text-orange-600 dark:bg-orange-950/75 dark:text-orange-300 dark:border dark:border-orange-400/25",
    },
  ];

  // ================================
  // Customer Statistics
  // ================================

  const totalCustomers = customers.length;

  // Calculate total outstanding credit
  const totalOutstandingCredit = customers.reduce((total, customer) => {
    const balance = calculateCustomerBalance(
      customer.id,
      customerTransactions
    );

    return total + Math.max(balance, 0);
  }, 0);

  // Calculate payments recorded today
  const today = new Date();

  const paymentsToday = customerTransactions
    .filter((transaction) => {
      if (transaction.type !== "payment") {
        return false;
      }

      const transactionDate = new Date(transaction.createdAt);

      return (
        transactionDate.getFullYear() === today.getFullYear() &&
        transactionDate.getMonth() === today.getMonth() &&
        transactionDate.getDate() === today.getDate()
      );
    })
    .reduce((total, transaction) => total + transaction.amount, 0);

  return (
    <section className="min-w-0 text-start">
      {/* Dashboard Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            icon={stat.icon}
            iconClassName={stat.iconClassName}
          />
        ))}
      </div>

      {/* Customer Overview */}
      <section className={`${panelClass} mt-4 sm:mt-6`}>
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-4 sm:gap-4 dark:border-slate-800/90">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="shrink-0 rounded-xl bg-emerald-50 p-2 sm:p-2.5 dark:border dark:border-[#5EE9B5]/30 dark:bg-[#062e24]">
              <Users
                size={20}
                className="text-emerald-600 dark:text-[#5EE9B5]"
              />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                <T text="Customer Overview" />
              </h2>

              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
                <T text="Customer accounts and payments" />
              </p>
            </div>
          </div>

          <Link to="/customers" className={actionLinkClass}>
            <T text="View Customers" />
          </Link>
        </div>

        {/* Customer Statistics */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-4">
          {/* Total Customers */}
          <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#131d33] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
              <Users
                size={16}
                className="shrink-0 text-slate-400 dark:text-[#5EE9B5]"
              />
              <span className="truncate">
                <T text="Total Customers" />
              </span>
            </div>

            <p className="mt-2 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl dark:text-slate-100">
              {totalCustomers.toLocaleString("en-EG")}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              <T text="Registered customers" />
            </p>
          </div>

          {/* Outstanding Credit */}
          <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#131d33] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
              <Wallet
                size={16}
                className="shrink-0 text-slate-400 dark:text-red-400"
              />
              <span className="truncate">
                <T text="Outstanding Credit" />
              </span>
            </div>

            <p className="mt-2 wrap-break-words text-xl font-bold tabular-nums text-red-600 sm:text-2xl dark:text-red-400">
              {formatCurrency(totalOutstandingCredit)}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              <T text="Total amount owed by customers" />
            </p>
          </div>

          {/* Payments Today */}
          <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#131d33] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
              <ArrowDownCircle
                size={16}
                className="shrink-0 text-slate-400 dark:text-[#5EE9B5]"
              />
              <span className="truncate">
                <T text="Payments Today" />
              </span>
            </div>

            <p className="mt-2 wrap-break-words text-xl font-bold tabular-nums text-emerald-600 sm:text-2xl dark:text-[#5EE9B5]">
              {formatCurrency(paymentsToday)}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              <T text="Customer payments collected today" />
            </p>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 xl:grid-cols-2">
        {/* Sales Overview */}
        <section className={panelClass}>
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800/90">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
              <T text="Sales Overview" />
            </h2>

            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
              <T text="Sales performance over the last 7 days" />
            </p>
          </div>

          <div className="mt-4 h-60 min-w-0 rounded-xl border border-slate-100 bg-slate-50/50 p-2 sm:mt-5 sm:h-72 sm:p-3 dark:border-slate-800/80 dark:bg-[#111b30]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={weeklySales}
                margin={{
                  top: 10,
                  right: 12,
                  left: -12,
                  bottom: 0,
                }}
              >
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 12,
                  }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 12,
                  }}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(94, 233, 181, 0.3)",
                    color: "#f8fafc",
                    borderRadius: "0.75rem",
                  }}
                  itemStyle={{
                    color: "#5EE9B5",
                  }}
                  labelStyle={{
                    color: "#e2e8f0",
                  }}
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Sales",
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#5EE9B5"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#5EE9B5",
                    stroke: "#062e24",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: "#86f3c9",
                    stroke: "#0f172a",
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Stock Overview */}
        <section className={panelClass}>
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800/90">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
              <T text="Stock Overview" />
            </h2>

            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
              <T text="Current inventory status" />
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center gap-4 sm:mt-5 sm:flex-row sm:gap-6">
            <div className="h-52 w-full min-w-0 rounded-xl border border-slate-100 bg-slate-50/50 p-2 sm:h-64 sm:w-1/2 dark:border-slate-800/80 dark:bg-[#111b30]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stockOverview}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={4}
                    stroke="#0f172a"
                    strokeWidth={2}
                  >
                    {stockOverview.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "rgba(94, 233, 181, 0.3)",
                      color: "#f8fafc",
                      borderRadius: "0.75rem",
                    }}
                    itemStyle={{
                      color: "#f8fafc",
                    }}
                    labelStyle={{
                      color: "#e2e8f0",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full min-w-0 space-y-2.5 sm:w-1/2 sm:space-y-3">
              {stockOverview.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 sm:px-4 sm:py-3 dark:border-slate-800/80 dark:bg-[#131d33]"
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    <span className="truncate text-xs font-medium text-slate-700 sm:text-sm dark:text-slate-200">
                      {item.name}
                    </span>
                  </div>

                  <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-900 sm:text-sm dark:text-slate-100">
                    {item.value.toLocaleString("en-EG")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Alerts */}
      <div className={`${panelClass} mt-4 sm:mt-6`}>
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-4 sm:gap-4 dark:border-slate-800/90">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
              <T text="Recent Alerts" />
            </h2>

            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
              <T text="Medicines that need your attention" />
            </p>
          </div>

          <Link to="/alerts" className={actionLinkClass}>
            <T text="View all" />
          </Link>
        </div>

        <div className="mt-4 min-w-0 space-y-2.5 sm:mt-5 sm:space-y-3">
          {recentAlerts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center dark:border-slate-800">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-100">
                <T text="No active alerts" />
              </p>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                <T text="Everything looks good right now." />
              </p>
            </div>
          ) : (
            recentAlerts.map((alert) => (
              <article
                key={alert.id}
                className="flex min-w-0 max-w-full flex-col items-start justify-between gap-2.5 overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3 transition hover:border-emerald-200 sm:flex-row sm:items-center sm:gap-4 sm:px-4 sm:py-3.5 dark:border-slate-800/80 dark:bg-[#131d33] dark:hover:border-[#5EE9B5]/35 dark:hover:bg-[#192642]"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word font-medium text-slate-900 dark:text-slate-100">
                    {alert.medicine}
                  </h3>

                  <p className="mt-1 wrap-break-word text-xs text-slate-500 sm:text-sm dark:text-slate-300">
                    {translateAlertMessage(alert.message, t)}
                  </p>
                </div>

                <span
                  className={`max-w-full shrink-0 self-start whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold sm:self-center ${alert.statusClassName}`}
                >
                  {t(alert.status)}
                </span>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default DashboardPage;