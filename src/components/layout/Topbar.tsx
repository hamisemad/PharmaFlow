import { useEffect, useState } from "react";
import { Bell, Globe, Menu, Moon, Sun } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { getMedicineAlerts } from "../../utils/medicineAlerts";
import { getCustomerAlerts } from "../../utils/customerAlerts";
import { useLanguage } from "../../i18n/LanguageProvider";
import { translateAlertMessage } from "../../i18n/alertTranslations";

type TopbarProps = {
  onOpenSidebar?: () => void;
};

type PageDetails = { title: string; description: string };

const pageDetails: Record<string, PageDetails> = {
  "/": { title: "Dashboard", description: "Welcome back. Here's what's happening today." },
  "/pos": { title: "Point of Sale", description: "Process sales and manage customer transactions." },
  "/inventory": { title: "Inventory", description: "View and manage your medicine inventory." },
  "/alerts": { title: "Alerts", description: "Monitor low stock and medicine expiry alerts." },
  "/payments": { title: "Payments", description: "Monitor daily pharmacy cash flow and shift performance." },
  "/suppliers": { title: "Suppliers", description: "View and manage your suppliers." },
  "/customers": { title: "Customers", description: "View and manage your customers." },
  "/sales": { title: "Sales", description: "View and manage pharmacy sales." },
  "/purchases": { title: "Purchases", description: "Manage supplier invoices and stock purchases." },
  "/returns": { title: "Returns", description: "Manage returned products and refunds." },
  "/disposals": { title: "Disposals", description: "Record and track expired, damaged, or unusable stock." },
  "/reports": { title: "Reports", description: "View detailed reports on sales, stock, and pharmacy activity." },
};

function getInitialDarkMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem("theme");
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {
    // Ignore storage access errors
  }
  return document.documentElement.classList.contains("dark");
}

function Topbar({ onOpenSidebar }: TopbarProps) {
  const { pathname } = useLocation();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);
  const { language, toggleLanguage, t } = useLanguage();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Ignore storage access errors
    }
  }, [isDark]);

  useEffect(() => {
    setIsNotificationsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isNotificationsOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsNotificationsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isNotificationsOpen]);

  const medicines = useSelector((state: RootState) => state.medicines.items);
  const stockBatches = useSelector((state: RootState) => state.medicines.stockBatches);
  const customers = useSelector((state: RootState) => state.customers.items);
  const customerTransactions = useSelector((state: RootState) => state.customerTransactions.items);
  const viewedAlertIds = useSelector((state: RootState) => state.notifications.viewedAlertIds);

  const medicineAlerts = getMedicineAlerts(medicines, stockBatches);
  const customerAlerts = getCustomerAlerts(customers, customerTransactions);
  const alerts = [...medicineAlerts, ...customerAlerts].sort((a, b) => a.priority - b.priority);
  const unreadAlerts = alerts.filter((alert) => !viewedAlertIds.includes(alert.id));
  const unreadCount = unreadAlerts.length;
  const recentAlerts = unreadAlerts.slice(0, 3);

  let currentPage = pageDetails[pathname];
  if (!currentPage) {
    if (pathname.startsWith("/inventory/")) {
      currentPage = { title: "Medicine Details", description: "View medicine information and stock details." };
    } else if (pathname.startsWith("/customers/")) {
      currentPage = { title: "Customer Details", description: "View customer information and transactions." };
    } else if (pathname.startsWith("/sales/")) {
      currentPage = { title: "Sale Details", description: "View invoice and payment information." };
    }
  }
  currentPage ??= { title: "PharmaFlow", description: "Pharmacy Management System" };

  return (
    <header className="flex min-h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 text-start sm:h-20 sm:gap-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label={t("Open menu")}
            className="shrink-0 rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-slate-800 sm:text-2xl dark:text-slate-100">
            {t(currentPage.title)}
          </h2>
          <p className="mt-0.5 hidden truncate text-xs text-slate-500 sm:block sm:text-sm dark:text-slate-400">
            {t(currentPage.description)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        <div className="relative">
          <button
            type="button"
            aria-label={t("Notifications")}
            aria-expanded={isNotificationsOpen}
            title={t("Notifications")}
            onClick={() => setIsNotificationsOpen((previous) => !previous)}
            className="relative rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 sm:p-2 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Bell className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            {unreadCount > 0 && (
              <span className="absolute -inset-e-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white sm:h-5 sm:min-w-5">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="fixed inset-x-3 top-16 z-50 mx-auto flex max-h-[72dvh] w-auto max-w-sm flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-start shadow-xl sm:absolute sm:inset-x-auto sm:inset-e-0 sm:top-12 sm:mx-0 sm:max-h-112 sm:w-80 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-3.5 py-2.5 sm:px-4 sm:py-3 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-800 sm:text-base dark:text-slate-100">
                  {t("Notifications")}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {unreadCount} {t("unread")}
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {recentAlerts.length === 0 ? (
                  <div className="px-4 py-7 text-center sm:py-8">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                      {t("You're all caught up!")}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {t("No unread notifications.")}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {recentAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="px-3.5 py-2.5 transition hover:bg-slate-50 sm:px-4 sm:py-3 dark:hover:bg-slate-800/60"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <p className="text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-100">
                            {"medicine" in alert ? alert.medicine : alert.customer}
                          </p>
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {translateAlertMessage(alert.message, t)}
                        </p>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-600 sm:mt-2 sm:text-xs dark:text-slate-300">
                          {t(alert.status)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-slate-100 p-2.5 sm:p-3 dark:border-slate-800">
                <Link
                  to="/alerts"
                  onClick={() => setIsNotificationsOpen(false)}
                  className="block rounded-lg bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-blue-600 transition hover:bg-blue-50 sm:text-sm dark:bg-slate-800 dark:text-[#5EE9B5] dark:hover:bg-slate-800/80"
                >
                  {t("View all alerts")}
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-7 w-px bg-slate-200 sm:block dark:bg-slate-800" />

        <button
          type="button"
          aria-label={t("Change language")}
          title={t("Change language")}
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:gap-2 sm:px-2 sm:py-2 sm:text-sm dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Globe className="h-4 w-4 shrink-0 sm:h-4.5 sm:w-4.5" />
          <span>{language === "en" ? "العربية" : "English"}</span>
        </button>

        <button
          type="button"
          aria-label={t("Light / Dark mode")}
          aria-pressed={isDark}
          title={t("Light / Dark mode")}
          onClick={() => setIsDark((prev) => !prev)}
          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 sm:p-2 dark:text-amber-400 dark:hover:bg-slate-800 dark:hover:text-amber-300"
        >
          {isDark ? (
            <Sun className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          ) : (
            <Moon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          )}
        </button>

        <div className="flex items-center gap-2 border-s border-slate-200 ps-1.5 sm:gap-3 sm:ps-4 dark:border-slate-800">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-700 sm:h-9 sm:w-9 sm:text-sm dark:bg-[#062e24] dark:text-[#5EE9B5]">
            H
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{t("Pharmacy Admin")}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("Administrator")}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;