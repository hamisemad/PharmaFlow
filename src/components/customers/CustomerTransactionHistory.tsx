import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { CustomerTransaction } from "../../types/customerTransaction";
import { Receipt } from "lucide-react";

type CustomerTransactionHistoryProps = {
  transactions: CustomerTransaction[];
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
  }).format(amount);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(document.documentElement.lang === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function CustomerTransactionHistory({
  transactions,
}: CustomerTransactionHistoryProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 text-start dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-2 text-blue-600 dark:bg-sky-950/70 dark:text-sky-300">
          <Receipt size={20} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            <T text="Transaction History" />
          </h2>

          <p className="text-sm text-gray-500 dark:text-slate-300">
            <T text="All credit sales and payments" />
          </p>
        </div>
      </div>

      {/* Empty State */}
      {transactions.length === 0 ? (
        <div className="py-10 text-center">
          <Receipt
            size={40}
            className="mx-auto mb-3 text-gray-300 dark:text-slate-500"
          />

          <p className="text-sm font-medium text-gray-600 dark:text-slate-200">
            <T text="No transactions yet" />
          </p>

          <p className="mt-1 text-sm text-gray-400 dark:text-slate-400">
            <T text="Customer transactions will appear here." />
          </p>
        </div>
      ) : (
        /* Transaction Table */
        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <thead>
              <tr className="border-b border-gray-200 text-sm text-gray-500 dark:border-slate-800 dark:text-slate-300">
                <th className="px-4 py-3 font-medium"><T text="Date" /></th>
                <th className="px-4 py-3 font-medium"><T text="Type" /></th>
                <th className="px-4 py-3 font-medium"><T text="Description" /></th>
                <th className="px-4 py-3 text-end font-medium">
                  <T text="Amount" />
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {transactions.map((transaction) => {
                const isCreditSale =
                  transaction.type === "credit-sale";

                return (
                  <tr
                    key={transaction.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                  >
                    {/* Date */}
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-slate-200">
                      {formatDate(transaction.createdAt)}
                    </td>

                    {/* Transaction Type */}
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          isCreditSale
                            ? "bg-orange-50 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300"
                            : "bg-green-50 text-green-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                        }`}
                      >
                        <T text={isCreditSale ? "Credit Sale" : "Payment"} />
                      </span>
                    </td>

                    {/* Description */}
                    <td className="px-4 py-4 text-sm text-gray-700 dark:text-slate-200">
                      {t(transaction.description)}
                    </td>

                    {/* Amount */}
                    <td
                      className={`px-4 py-4 text-end text-sm font-semibold ${
                        isCreditSale
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-green-600 dark:text-emerald-400"
                      }`}
                    >
                      {isCreditSale ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CustomerTransactionHistory;