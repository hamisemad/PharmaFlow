import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { CartLine } from "./posTypes.ts";
import CartItem from "./CartItem.tsx";
import { ShoppingCart, AlertCircle } from "lucide-react";

type CartProps = {
  cartItems: CartLine[];
  cartError: string;
  getMaxCartItemQuantity: (cartItem: CartLine) => number;
  onIncreaseCartItem: (cartItemId: string) => void;
  onDecreaseCartItem: (cartItemId: string) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  onDiscountChange: (cartItemId: string, percentage: number) => void;
};

function Cart({
  cartItems,
  cartError,
  getMaxCartItemQuantity,
  onIncreaseCartItem,
  onDecreaseCartItem,
  onRemoveCartItem,
  onDiscountChange,
}: CartProps) {
  const { t } = useLanguage();
  const cartQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="text-start">
      {/* Invoice header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <ShoppingCart size={19} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              <T text="Current Invoice" />
            </h2>

            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
              {cartItems.length}{" "}
              {t(cartItems.length === 1 ? "medicine" : "medicines")} {t("in this sale")}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 dark:bg-emerald-950/70 dark:text-emerald-300">
          {cartQuantity} {t(cartQuantity === 1 ? "unit" : "units")}
        </span>
      </div>

      {/* Cart error */}
      {cartError && (
        <div className="mx-4 mb-2 flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 dark:border-red-800/70 dark:bg-red-950/60">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-500 dark:text-red-400" />

          <p className="text-xs text-red-700 dark:text-red-200">{t(cartError)}</p>
        </div>
      )}

      {/* Empty invoice */}
      {cartItems.length === 0 ? (
        <div className="mx-4 mb-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-8 text-center dark:border-slate-800 dark:bg-slate-950/50">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-300 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-800">
            <ShoppingCart size={22} />
          </div>

          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-100">
            <T text="Your invoice is empty" />
          </p>

          <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-300">
            <T text="Search for a medicine or scan its barcode to add it to this sale." />
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 px-4 dark:divide-slate-800">
          {cartItems.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              maxQuantity={getMaxCartItemQuantity(item)}
              onIncrease={onIncreaseCartItem}
              onDecrease={onDecreaseCartItem}
              onRemove={onRemoveCartItem}
              onDiscountChange={onDiscountChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Cart;