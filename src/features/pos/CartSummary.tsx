import { T } from "../../i18n/LanguageProvider";

type CartSummaryProps = {
  cartLineCount: number;
  cartSubtotal: number;
  itemDiscountTotal: number;
  subtotalAfterItemDiscount: number;
  invoiceDiscountPercentage: number;
  invoiceDiscountAmount: number;
  invoiceTotal: number;
  amountReceived: number;
  remainingBalance: number;
  onInvoiceDiscountChange: (percentage: number) => void;
  completeSaleDisabled?: boolean;
  onCompleteSale: () => void;
};

function CartSummary({
  cartLineCount,
  cartSubtotal,
  itemDiscountTotal,
  invoiceDiscountPercentage,
  invoiceDiscountAmount,
  invoiceTotal,
  amountReceived,
  remainingBalance,
  onInvoiceDiscountChange,
  completeSaleDisabled = true,
  onCompleteSale,
}: CartSummaryProps) {
  return (
    <div className="text-start">
      <div className="space-y-2.5">
        {/* Item count */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span><T text="Items" /></span>
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {cartLineCount}
          </span>
        </div>

        {/* Original subtotal */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 dark:text-slate-300"><T text="Subtotal" /></span>
          <span className="font-medium text-slate-800 dark:text-slate-100">
            {cartSubtotal.toFixed(2)} EGP
          </span>
        </div>

        {/* Medicine discounts */}
        {itemDiscountTotal > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-300"><T text="Medicine discounts" /></span>
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              −{itemDiscountTotal.toFixed(2)} EGP
            </span>
          </div>
        )}

        {/* Invoice discount */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="invoice-discount"
            className="text-sm text-slate-600 dark:text-slate-300"
          >
            <T text="Invoice discount" />
          </label>

          <div className="flex items-center gap-2">
            <div className="relative w-20">
              <input
                id="invoice-discount"
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={invoiceDiscountPercentage}
                onChange={(event) =>
                  onInvoiceDiscountChange(Number(event.target.value || 0))
                }
                className="h-8 w-full rounded-md border border-slate-200 bg-white ps-2 pe-5 text-end text-xs text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
              />

              <span className="pointer-events-none absolute inset-e-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 dark:text-slate-500">
                %
              </span>
            </div>

            <span
              className={`min-w-18 text-end text-xs font-medium ${
                invoiceDiscountAmount > 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {invoiceDiscountAmount > 0
                ? `−${invoiceDiscountAmount.toFixed(2)}`
                : "0.00"}{" "}
              EGP
            </span>
          </div>
        </div>

        {/* Final total */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-100">
            <T text="Invoice total" />
          </span>

          <span className="text-xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
            {invoiceTotal.toFixed(2)} EGP
          </span>
        </div>

        {/* Payment details */}
        <div className="space-y-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400"><T text="Amount received" /></span>
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {amountReceived.toFixed(2)} EGP
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400"><T text="Remaining balance" /></span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {remainingBalance.toFixed(2)} EGP
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onCompleteSale}
        disabled={completeSaleDisabled}
        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:border disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:focus:ring-0 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500 dark:focus:ring-emerald-950 dark:disabled:border-slate-800 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
      >
        <T text="Complete Sale" />
      </button>

      <p className="mt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
        <T text="Review the invoice before completing the sale." />
      </p>
    </div>
  );
}

export default CartSummary;