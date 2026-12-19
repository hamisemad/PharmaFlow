import { T, useLanguage } from "../../i18n/LanguageProvider";
import { Wallet } from "lucide-react";
import type { PaymentType } from "./posTypes.ts";

type PaymentSectionProps = {
  invoiceTotal: number;
  paymentType: PaymentType;
  amountPaid: number;
  paymentReference?: string;
  onPaymentTypeChange: (type: PaymentType) => void;
  onAmountPaidChange: (amount: number) => void;
  onPaymentReferenceChange?: (reference: string) => void;
};

function PaymentSection({
  invoiceTotal,
  paymentType,
  amountPaid,
  paymentReference = "",
  onPaymentTypeChange,
  onAmountPaidChange,
  onPaymentReferenceChange,
}: PaymentSectionProps) {
  const { t } = useLanguage();
  const safeTotal = Math.max(0, invoiceTotal);

  const options: {
    value: PaymentType;
    label: string;
    description: string;
  }[] = [
    { value: "cash", label: "Cash", description: "Paid in full" },
    { value: "electronic", label: "Electronic", description: "Wallet / InstaPay" },
    { value: "partial", label: "Partial", description: "Pay part now" },
  ];

  return (
    <div className="text-start">
      <div className="mb-3 flex items-center gap-2">
        <Wallet size={17} className="text-teal-700 dark:text-emerald-400" />
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          <T text="Payment method" />
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={`min-w-0 cursor-pointer rounded-lg border px-3 py-3 transition ${
              paymentType === option.value
                ? "border-teal-500 bg-teal-50 ring-1 ring-teal-500/20 dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:ring-emerald-500/20"
                : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-emerald-700/60 dark:hover:bg-slate-800/70"
            }`}
          >
            <input
              type="radio"
              name="paymentType"
              value={option.value}
              checked={paymentType === option.value}
              onChange={() => onPaymentTypeChange(option.value)}
              className="sr-only"
            />

            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t(option.label)}
            </span>

            <span className="mt-1 block text-xs leading-4 text-slate-500 dark:text-slate-400">
              {t(option.description)}
            </span>
          </label>
        ))}
      </div>

      {paymentType === "electronic" && onPaymentReferenceChange && (
        <div className="mt-3">
          <label
            htmlFor="pos-payment-reference"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            <T text="Transfer note / reference" />
            <span className="ms-1 text-slate-400">({t("Optional")})</span>
          </label>

          <input
            id="pos-payment-reference"
            type="text"
            value={paymentReference}
            onChange={(event) => onPaymentReferenceChange(event.target.value)}
            placeholder={t("e.g. VF Cash, InstaPay, last 4 digits...")}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
          />
        </div>
      )}

      {paymentType === "partial" && (
        <div className="mt-3">
          <label
            htmlFor="pos-amount-paid"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            <T text="Amount received (EGP)" />
          </label>

          <input
            id="pos-amount-paid"
            type="number"
            min={0}
            max={safeTotal}
            step="0.01"
            value={amountPaid}
            onChange={(event) =>
              onAmountPaidChange(Number(event.target.value))
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
          />

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-400">
            {t("Invoice total")}: {safeTotal.toFixed(2)} EGP
          </p>
        </div>
      )}
    </div>
  );
}

export default PaymentSection;