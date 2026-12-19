import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Bell,
  ShieldCheck,
  ReceiptText,
  Users,
  FileText,
  Wallet,
  RotateCcw,
  PackageX,
  ChartNoAxesCombined,
  PanelLeftOpen,
  PanelLeftClose,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import Logo from "../../assets/Logo.png";
import { useLanguage } from "../../i18n/LanguageProvider";

const navigationItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Pos", path: "/pos", icon: ShoppingCart },
  { name: "Inventory", path: "/inventory", icon: Package },
  { name: "Alerts", path: "/alerts", icon: Bell },
  { name: "Suppliers", path: "/suppliers", icon: ShieldCheck },
  { name: "Purchases", path: "/purchases", icon: ReceiptText },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Sales", path: "/sales", icon: FileText },
  { name: "Payments", path: "/payments", icon: Wallet },
  { name: "Returns", path: "/returns", icon: RotateCcw },
  { name: "Disposals", path: "/disposals", icon: PackageX },
  { name: "Reports", path: "/reports", icon: ChartNoAxesCombined },
];

function Sidebar() {
  const { t } = useLanguage();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <>
      {/* Backdrop on mobile when expanded: tapping it collapses the sidebar */}
      {mobileExpanded && (
        <div
          onClick={() => setMobileExpanded(false)}
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-slate-950/35 sm:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 inset-s-0 z-40 flex flex-col border-e border-slate-200 bg-white shadow-lg transition-all duration-200 sm:shadow-none dark:border-slate-800 dark:bg-slate-900 ${
          mobileExpanded ? "w-64" : "w-16"
        } sm:w-64`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-200 dark:border-slate-800 sm:h-20 sm:px-6 ${
            mobileExpanded
              ? "justify-between px-3"
              : "justify-center px-1 sm:justify-start"
          }`}
        >
          <div
            className={`min-w-0 items-center ${
              mobileExpanded ? "flex" : "hidden sm:flex"
            }`}
          >
            <img
              src={Logo}
              alt={t("PharmaFlow Logo")}
              className="h-9 w-9 shrink-0 rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl"
            />
            <div className="ms-3 min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg dark:text-slate-100">
                PharmaFlow
              </h1>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {t("Pharmacy Management")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-label={
              mobileExpanded ? t("Collapse sidebar") : t("Expand sidebar")
            }
            title={
              mobileExpanded ? t("Collapse sidebar") : t("Expand sidebar")
            }
            className="inline-flex shrink-0 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 sm:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {mobileExpanded ? (
              <PanelLeftClose size={18} className="rtl:rotate-180" />
            ) : (
              <PanelLeftOpen size={18} className="rtl:rotate-180" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto p-2 sm:space-y-2 sm:p-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const label = t(item.name);

            return (
              <NavLink
                key={item.name}
                to={item.path}
                title={label}
                onClick={() => setMobileExpanded(false)}
                className={({ isActive }) =>
                  `flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors sm:gap-3 sm:px-4 sm:py-3 ${
                    mobileExpanded
                      ? "justify-start gap-3 px-3"
                      : "justify-center px-0 sm:justify-start"
                  } ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  }`
                }
              >
                <Icon size={20} className="shrink-0" />
                <span
                  className={mobileExpanded ? "truncate" : "hidden truncate sm:inline"}
                >
                  {label}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;