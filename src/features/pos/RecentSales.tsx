import { T, useLanguage } from "../../i18n/LanguageProvider";
import { ReceiptText } from "lucide-react";

export type RecentSale = {
  id: string;
  invoiceNumber: string;
  customerName: string | null;
  createdAt: string;
  itemCount: number;
  invoiceTotal: number;
  remainingBalance: number;
};

type RecentSalesProps = {
  sales?: RecentSale[];
};

function RecentSales({ sales = [] }: RecentSalesProps) {
  const { t } = useLanguage();
  const formatTime = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "--:--";
    }

    return parsedDate.toLocaleTimeString("en-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            <T text="Recent Sales" />
          </h3>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-300">
            <T text="Your latest completed invoices" />
          </p>
        </div>

        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 dark:border dark:border-[#5EE9B5]/35 dark:bg-[#062e24] dark:text-[#5EE9B5]">
          {sales.length} <T text={sales.length === 1 ? "invoice" : "invoices"} />
        </span>
      </div>

      {sales.length > 0 ? (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sales.map((sale) => {
            const isPartial = sale.remainingBalance > 0;

            return (
              <div
                key={sale.id}
                className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:border dark:border-[#5EE9B5]/30 dark:bg-[#062e24] dark:text-[#5EE9B5]">
                    <ReceiptText size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {sale.invoiceNumber}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-300">
                      {sale.customerName || t("Walk-in customer")}
                    </p>

                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-400">
                      {sale.itemCount} <T text={sale.itemCount === 1 ? "item" : "items"} /> ·{" "}
                      <span dir="ltr" className="inline-block">
                        {formatTime(sale.createdAt)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-end">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {sale.invoiceTotal.toFixed(2)} EGP
                  </p>

                  <span
                    className={`mt-1 inline-flex rounded-full px-2 py-1 text-[11px] font-medium ${
                      isPartial
                        ? "bg-amber-50 text-amber-700 dark:border dark:border-amber-400/30 dark:bg-amber-950/80 dark:text-amber-300"
                        : "bg-emerald-50 text-emerald-700 dark:border dark:border-[#5EE9B5]/35 dark:bg-[#062e24] dark:text-[#5EE9B5]"
                    }`}
                  >
                    {t(isPartial ? "Partial" : "Paid")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-52 flex-col items-center justify-center px-5 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-300">
            <ReceiptText size={23} strokeWidth={1.6} />
          </div>

          <h4 className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-100">
            <T text="No completed sales yet" />
          </h4>

          <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400 dark:text-slate-300">
            <T text="Once you complete a sale, its invoice will appear here." />
          </p>
        </div>
      )}
    </section>
  );
}

export default RecentSales;