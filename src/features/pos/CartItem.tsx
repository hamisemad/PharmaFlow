import { Trash2 } from "lucide-react";
import type { CartLine } from "./posTypes.ts";

type CartItemProps = {
  item: CartLine;
  maxQuantity: number;
  onIncrease: (cartItemId: string) => void;
  onDecrease: (cartItemId: string) => void;
  onRemove: (cartItemId: string) => void;
  onDiscountChange: (cartItemId: string, percentage: number) => void;
};

function CartItem({
  item,
  maxQuantity,
  onIncrease,
  onDecrease,
  onRemove,
  onDiscountChange,
}: CartItemProps) {
  const itemSubtotal = item.unitPrice * item.quantity;

  const discountPercentage = Math.min(
    100,
    Math.max(0, item.discountPercentage ?? 0)
  );

  const discountAmount =
    Math.round(
      (itemSubtotal * discountPercentage / 100 + Number.EPSILON) * 100
    ) / 100;

  const itemTotal = Math.max(0, itemSubtotal - discountAmount);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] items-center gap-2 border-b border-slate-100 py-3 last:border-b-0">
      {/* Medicine information */}
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-800">
          {item.medicineName}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {item.unitPrice.toFixed(2)} EGP / {item.unitLabel}
        </p>
      </div>

      {/* Quantity */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`Decrease ${item.medicineName} quantity`}
          onClick={() => onDecrease(item.id)}
          disabled={item.quantity <= 1}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          −
        </button>

        <span className="w-6 text-center text-xs font-semibold text-slate-800">
          {item.quantity}
        </span>

        <button
          type="button"
          aria-label={`Increase ${item.medicineName} quantity`}
          onClick={() => onIncrease(item.id)}
          disabled={item.quantity >= maxQuantity}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>

      {/* Medicine discount */}
      <div className="relative ">
        <label
          htmlFor={`discount-${item.id}`}
          className="sr-only"
        >
          Discount percentage for {item.medicineName}
        </label>

        <input
          id={`discount-${item.id}`}
          type="number"
          min={0}
          max={100}
          step="0.01"
          value={discountPercentage}
          onChange={(event) =>
            onDiscountChange(item.id, Number(event.target.value || 0))
          }
          className="h-7 w-full rounded-md border border-slate-200 bg-white ps-2 pe-5 text-right text-xs text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50"
        />

        <span className="pointer-events-none absolute end-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
          %
        </span>
      </div>

      {/* Final line total */}
      <div className=" text-right">
        <p className="text-xs font-bold text-slate-800">
          {itemTotal.toFixed(2)}
        </p>
        {discountPercentage > 0 && (
          <p className="text-[10px] text-teal-700">
            −{discountAmount.toFixed(2)}
          </p>
        )}
      </div>

      {/* Remove */}
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.medicineName}`}
        className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

export default CartItem;