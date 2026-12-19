import { T, useLanguage } from "../i18n/LanguageProvider";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store/store.ts";
import { useState, type FormEvent } from "react";

import type { Medicine } from "../types/medicine.ts";
import type { CartLine, CustomerOption, PaymentType } from "../features/pos/posTypes.ts";

import { completeSale } from "../store/salesThunks.ts";
import { startShift, closeShift } from "../store/shiftsSlice.ts";

import POSHeader from "../features/pos/POSHeader.tsx";
import MedicineSearch from "../features/pos/MedicineSearch.tsx";
import MedicineEntry from "../features/pos/MedicineEntry.tsx";
import Cart from "../features/pos/Cart.tsx";
import CartSummary from "../features/pos/CartSummary.tsx";
import CustomerSelector from "../features/pos/CustomerSelector.tsx";
import PaymentSection from "../features/pos/PaymentSection.tsx";
import StartShiftModal from "../features/pos/StartShiftModal.tsx";
import RecentSales from "../features/pos/RecentSales.tsx";
import CloseShiftModal from "../features/pos/CloseShiftModal.tsx";
import SubstituteFinder from "../features/pos/SubstituteFinder.tsx";

import { Search } from "lucide-react";

import {
  calculateCartTotals,
  getAvailableQuantity,
  getCartReservedQuantity,
  getMaxSellableQuantity,
  getMaxCartItemQuantity,
  getQuantityMultiplier,
  getRemainingBaseQuantity,
  getSelectedUnitLabel,
  getUnitPrice,
  validateQuantity,
  getExpiredQuantity,
} from "../features/pos/posUtils.ts";

type SellingUnit = "package" | "base";
type ShiftType = "morning" | "evening";

function POSPage() {
  const { t } = useLanguage();

  const activeShift = useSelector((state: RootState) =>
    state.shifts.items.find((shift) => shift.status === "open")
  );

  const medicines = useSelector((state: RootState) => state.medicines.items);
  const stockBatches = useSelector((state: RootState) => state.medicines.stockBatches);
  const customers = useSelector((state: RootState) => state.customers.items);
  const sales = useSelector((state: RootState) => state.sales.items);

  const recentSales = sales.slice(0, 5).map((sale) => ({
    id: sale.id,
    invoiceNumber: sale.invoiceNumber,
    customerName: sale.customerName,
    createdAt: sale.createdAt,
    itemCount: sale.items.length,
    invoiceTotal: sale.total,
    remainingBalance: sale.remainingBalance,
  }));

  const dispatch = useDispatch<AppDispatch>();

  const customerOptions: CustomerOption[] = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
  }));

  const [employeeName, setEmployeeName] = useState("");
  const [shiftType, setShiftType] = useState<ShiftType>("morning");
  const [openingCash, setOpeningCash] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sellingUnit, setSellingUnit] = useState<SellingUnit>("package");

  const [isSubstituteFinderOpen, setIsSubstituteFinderOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartLine[]>([]);
  const [cartError, setCartError] = useState("");

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [paymentType, setPaymentType] = useState<PaymentType>("cash");
  const [amountPaid, setAmountPaid] = useState(0);
  const [paymentReference, setPaymentReference] = useState("");

  const [invoiceDiscountPercentage, setInvoiceDiscountPercentage] = useState(0);

  const [saleError, setSaleError] = useState("");
  const [saleSuccess, setSaleSuccess] = useState("");

  const [isCloseShiftModalOpen, setIsCloseShiftModalOpen] =
    useState(false);

  // Close shift
  const handleCloseShift = (closingCash: number) => {
    if (!activeShift) return;

    dispatch(closeShift(closingCash));

    setIsCloseShiftModalOpen(false);

    setEmployeeName("");
    setOpeningCash("");
  };

  // Start shift
  const handleStartShift = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cash = Number(openingCash);

    if (
      !employeeName.trim() ||
      openingCash === "" ||
      !Number.isFinite(cash) ||
      cash < 0
    ) {
      return;
    }

    dispatch(
      startShift({
        employeeName: employeeName.trim(),
        shiftType,
        openingCash: cash,
      })
    );
  };

  // Stock calculations
  const availableQuantityForMedicine = (medicineId: string) =>
    getAvailableQuantity(medicineId, stockBatches);

  const getReservedQuantity = (medicineId: string) =>
    getCartReservedQuantity(medicineId, cartItems);

  // Medicine search
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setSelectedMedicine(null);
    setQuantity(1);
    setSellingUnit("package");
    setIsSubstituteFinderOpen(false);
  };

  const handleSelectMedicine = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setQuantity(1);
    setSellingUnit("package");
    setCartError("");
    setIsSubstituteFinderOpen(false);
  };

  // Select an alternative medicine
  const handleSelectAlternative = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setQuantity(1);
    setSellingUnit("package");
    setCartError("");
    setIsSubstituteFinderOpen(false);
  };

  // Selected medicine calculations
  const isDivisible = Boolean(
    selectedMedicine?.packageUnit &&
    selectedMedicine?.baseUnit &&
    selectedMedicine?.unitsPerPackage &&
    selectedMedicine.unitsPerPackage > 1
  );

  const availableQuantity = selectedMedicine
    ? availableQuantityForMedicine(selectedMedicine.id)
    : 0;

  const unitsPerPackage = selectedMedicine?.unitsPerPackage || 1;

  const quantityMultiplier = getQuantityMultiplier(
    isDivisible,
    sellingUnit,
    unitsPerPackage
  );

  const remainingBaseQuantity = selectedMedicine
    ? getRemainingBaseQuantity(
        availableQuantity,
        getReservedQuantity(selectedMedicine.id)
      )
    : 0;

  const maxSellableQuantity = getMaxSellableQuantity(
    remainingBaseQuantity,
    quantityMultiplier
  );

  const selectedUnitLabel = selectedMedicine
    ? getSelectedUnitLabel(selectedMedicine, isDivisible, sellingUnit)
    : "";

  const unitPrice = selectedMedicine
    ? getUnitPrice(selectedMedicine, isDivisible, sellingUnit, unitsPerPackage)
    : 0;

  const subtotal = unitPrice * quantity;

  const quantityValidation = validateQuantity(
    quantity,
    maxSellableQuantity,
    selectedUnitLabel,
    availableQuantity
  );

  const isValidQuantity = quantityValidation.isValid;
  const quantityError = quantityValidation.error;

  // Keep discount percentages between 0 and 100
  const clampDiscountPercentage = (percentage: number) =>
    Math.min(
      100,
      Math.max(0, Number.isFinite(percentage) ? percentage : 0)
    );

  // Round currency values to two decimal places
  const roundCurrency = (amount: number) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

  // Add medicine to invoice
  const handleAddToCart = () => {
    if (!selectedMedicine || !isValidQuantity) return;

    const requestedBaseQuantity = quantity * quantityMultiplier;
    const reservedBaseQuantity = getReservedQuantity(selectedMedicine.id);

    if (reservedBaseQuantity + requestedBaseQuantity > availableQuantity) {
      setCartError("There isn't enough available stock for this quantity.");
      return;
    }

    const cartItemId = `${selectedMedicine.id}:${sellingUnit}`;

    const existingItem = cartItems.find(
      (item) => item.id === cartItemId
    );

    if (existingItem) {
      setCartItems((currentItems) =>
        currentItems.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
    } else {
      setCartItems((currentItems) => [
        ...currentItems,
        {
          id: cartItemId,
          medicineId: selectedMedicine.id,
          medicineName: selectedMedicine.name,
          sellingUnit,
          unitLabel: selectedUnitLabel,
          quantity,
          unitPrice,
          baseUnitsPerItem: quantityMultiplier,
          discountPercentage: 0,
        },
      ]);
    }

    setCartError("");
    setSelectedMedicine(null);
    setSearchTerm("");
    setQuantity(1);
    setSellingUnit("package");
    setIsSubstituteFinderOpen(false);
  };

  // Maximum quantity allowed for a cart item
  const getMaxQuantityForCartItem = (cartItem: CartLine) =>
    getMaxCartItemQuantity(
      cartItem,
      cartItems,
      availableQuantityForMedicine(cartItem.medicineId)
    );

  // Increase cart item quantity
  const handleIncreaseCartItem = (cartItemId: string) => {
    const cartItem = cartItems.find((item) => item.id === cartItemId);

    if (!cartItem) return;

    if (cartItem.quantity >= getMaxQuantityForCartItem(cartItem)) {
      setCartError("The invoice quantity cannot exceed available stock.");
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === cartItemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );

    setCartError("");
  };

  // Decrease cart item quantity
  const handleDecreaseCartItem = (cartItemId: string) => {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === cartItemId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );

    setCartError("");
  };

  // Remove cart item
  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== cartItemId)
    );

    setCartError("");
  };

  // Change an individual medicine discount
  const handleCartItemDiscountChange = (
    cartItemId: string,
    percentage: number
  ) => {
    const safePercentage = clampDiscountPercentage(percentage);

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === cartItemId
          ? { ...item, discountPercentage: safePercentage }
          : item
      )
    );
  };

  // Change the overall invoice discount
  const handleInvoiceDiscountChange = (percentage: number) => {
    setInvoiceDiscountPercentage(
      clampDiscountPercentage(percentage)
    );
  };

  // ==========================================
  // DISCOUNT AND INVOICE CALCULATIONS
  // ==========================================

  const { cartSubtotal: rawCartSubtotal } = calculateCartTotals(cartItems);

  const cartSubtotal = roundCurrency(rawCartSubtotal);

  const itemDiscountTotal = roundCurrency(
    cartItems.reduce((total, item) => {
      const lineSubtotal = item.unitPrice * item.quantity;

      const percentage = clampDiscountPercentage(
        item.discountPercentage ?? 0
      );

      const lineDiscount = roundCurrency(
        lineSubtotal * percentage / 100
      );

      return total + lineDiscount;
    }, 0)
  );

  const subtotalAfterItemDiscount = Math.max(
    0,
    roundCurrency(cartSubtotal - itemDiscountTotal)
  );

  const invoiceDiscountAmount = roundCurrency(
    subtotalAfterItemDiscount *
    invoiceDiscountPercentage / 100
  );

  const invoiceTotal = Math.max(
    0,
    roundCurrency(subtotalAfterItemDiscount - invoiceDiscountAmount)
  );

  // ==========================================
  // PAYMENT CALCULATIONS
  // ==========================================

  const requiresCustomer = paymentType === "partial";

  const hasRequiredCustomer =
    !requiresCustomer || selectedCustomerId !== null;

  const isPartialAmountValid =
    paymentType !== "partial" ||
    (amountPaid >= 0 && amountPaid <= invoiceTotal);

  const amountReceived =
    paymentType === "cash" || paymentType === "electronic"
      ? invoiceTotal
      : paymentType === "partial"
        ? Math.min(Math.max(0, amountPaid), invoiceTotal)
        : 0;

  const remainingBalance = Math.max(
    0,
    roundCurrency(invoiceTotal - amountReceived)
  );

  const handlePaymentTypeChange = (type: PaymentType) => {
    setPaymentType(type);
    setAmountPaid(0);
    if (type !== "electronic") {
      setPaymentReference("");
    }
  };

  const handleCompleteSale = () => {
    setSaleError("");
    setSaleSuccess("");

    if (!activeShift || cartItems.length === 0) {
      setSaleError("An active shift and at least one item are required.");
      return;
    }

    const now = new Date();
    const timestamp = now.getTime();

    const saleId = `sale-${timestamp}`;
    const invoiceNumber = `INV-${timestamp}`;

    const items = cartItems.map((item) => {
      const discountPercentage = clampDiscountPercentage(
        item.discountPercentage ?? 0
      );

      const itemSubtotal = roundCurrency(
        item.unitPrice * item.quantity
      );

      const discountAmount = roundCurrency(
        itemSubtotal * discountPercentage / 100
      );

      return {
        medicineId: item.medicineId,
        medicineName: item.medicineName,
        sellingUnit: item.sellingUnit,
        unitLabel: item.unitLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        baseUnitsPerItem: item.baseUnitsPerItem,
        discountPercentage,
        discountAmount,
        subtotal: itemSubtotal,
        totalAfterDiscount: roundCurrency(
          itemSubtotal - discountAmount
        ),
      };
    });

    const result = dispatch(
      completeSale({
        id: saleId,
        invoiceNumber,
        createdAt: now.toISOString(),
        shiftId: activeShift.id,
        customerId: selectedCustomerId,
        items,
        subtotal: cartSubtotal,
        medicineDiscountTotal: itemDiscountTotal,
        invoiceDiscountPercentage,
        invoiceDiscountAmount,
        total: invoiceTotal,
        paymentType,
        paymentReference:
          paymentType === "electronic"
            ? paymentReference.trim() || undefined
            : undefined,
        amountReceived,
        remainingBalance,
      })
    );

    if (!result) {
      setSaleError(
        "Sale could not be completed. Check stock availability, expiry dates, customer credit limit, and payment details. No changes should have been made."
      );
      return;
    }

    // Clear the invoice after successful completion.
    setCartItems([]);
    setSelectedCustomerId(null);
    setPaymentType("cash");
    setAmountPaid(0);
    setPaymentReference("");
    setInvoiceDiscountPercentage(0);

    setSelectedMedicine(null);
    setSearchTerm("");
    setQuantity(1);
    setSellingUnit("package");
    setIsSubstituteFinderOpen(false);
    setCartError("");

    setSaleSuccess(
      `${t("Invoice")} ${result.invoiceNumber} ${t("completed successfully.")}`
    );
  };

  const completeSaleDisabled =
    cartItems.length === 0 ||
    invoiceTotal <= 0 ||
    !hasRequiredCustomer ||
    !isPartialAmountValid;

  return (
    <div className="mt-5 space-y-4">
      {activeShift ? (
        <div className="space-y-4">
          <POSHeader
            shift={activeShift}
            onCloseShift={() => setIsCloseShiftModalOpen(true)}
            hasPendingCart={cartItems.length > 0}
          />

          {isCloseShiftModalOpen && (
            <CloseShiftModal
              shift={activeShift}
              onClose={() => setIsCloseShiftModalOpen(false)}
              onConfirm={handleCloseShift}
            />
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(390px,1.08fr)] lg:items-start">

            {/* Medicine search and selected medicine */}
            <section className="min-w-0 space-y-4">
              <MedicineSearch
                medicines={medicines}
                searchTerm={searchTerm}
                selectedMedicineId={selectedMedicine?.id ?? null}
                getAvailableQuantity={availableQuantityForMedicine}
                onSearchChange={handleSearchChange}
                onSelectMedicine={handleSelectMedicine}
                getExpiredQuantity={(medicineId) =>
                  getExpiredQuantity(medicineId, stockBatches)
                }
              />

              {/* Find Alternatives button - always visible */}
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={!selectedMedicine}
                  onClick={() => setIsSubstituteFinderOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-700 transition hover:border-teal-400 hover:bg-teal-100 disabled:cursor-not-allowed disabled:border-slate-500 disabled:bg-slate-100 disabled:text-slate-400 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-400 dark:hover:bg-teal-500/20 dark:disabled:border-slate-700 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                >
                  <Search size={18} />
                  <T text="Find Alternatives" />
                </button>

                {isSubstituteFinderOpen && selectedMedicine && (
                  <SubstituteFinder
                    medicine={selectedMedicine}
                    medicines={medicines}
                    getAvailableQuantity={availableQuantityForMedicine}
                    onSelect={handleSelectAlternative}
                    onClose={() => setIsSubstituteFinderOpen(false)}
                  />
                )}
              </div>

              {selectedMedicine && (
                <MedicineEntry
                  medicine={selectedMedicine}
                  isDivisible={isDivisible}
                  sellingUnit={sellingUnit}
                  quantity={quantity}
                  maxSellableQuantity={maxSellableQuantity}
                  selectedUnitLabel={selectedUnitLabel}
                  unitPrice={unitPrice}
                  subtotal={subtotal}
                  isValidQuantity={isValidQuantity}
                  quantityError={quantityError}
                  onSellingUnitChange={(unit) => {
                    setSellingUnit(unit);
                    setQuantity(1);
                  }}
                  onQuantityChange={setQuantity}
                  onCancel={() => {
                    setSelectedMedicine(null);
                    setQuantity(1);
                    setSellingUnit("package");
                    setIsSubstituteFinderOpen(false);
                  }}
                  onAddToCart={handleAddToCart}
                />
              )}

              <RecentSales sales={recentSales} />
            </section>

            {/* Unified invoice panel */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-4">

              <Cart
                cartItems={cartItems}
                cartError={cartError}
                getMaxCartItemQuantity={getMaxQuantityForCartItem}
                onIncreaseCartItem={handleIncreaseCartItem}
                onDecreaseCartItem={handleDecreaseCartItem}
                onRemoveCartItem={handleRemoveCartItem}
                onDiscountChange={handleCartItemDiscountChange}
              />

              <div className="border-t border-slate-100 px-5 py-4">
                <CustomerSelector
                  customers={customerOptions}
                  selectedCustomerId={selectedCustomerId}
                  onSelectCustomer={setSelectedCustomerId}
                />
              </div>

              <div className="border-t border-slate-100 px-5 py-4">
                <PaymentSection
                  paymentType={paymentType}
                  amountPaid={amountPaid}
                  invoiceTotal={invoiceTotal}
                  paymentReference={paymentReference}
                  onPaymentTypeChange={handlePaymentTypeChange}
                  onAmountPaidChange={setAmountPaid}
                  onPaymentReferenceChange={setPaymentReference}
                />
              </div>

              {requiresCustomer && !hasRequiredCustomer && (
                <div className="mx-5 mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  <T text="Select a customer for partial invoices." />
                </div>
              )}

              {!isPartialAmountValid && (
                <div className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <T text="Amount received must be between 0 and the invoice total." />
                </div>
              )}

              {saleError && (
                <div
                  role="alert"
                  className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  {t(saleError)}
                </div>
              )}

              {saleSuccess && (
                <div
                  role="status"
                  className="mx-5 mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
                >
                  {t(saleSuccess)}
                </div>
              )}

              <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-5">
                <CartSummary
                  cartLineCount={cartItems.length}
                  cartSubtotal={cartSubtotal}
                  itemDiscountTotal={itemDiscountTotal}
                  subtotalAfterItemDiscount={subtotalAfterItemDiscount}
                  invoiceDiscountPercentage={invoiceDiscountPercentage}
                  invoiceDiscountAmount={invoiceDiscountAmount}
                  invoiceTotal={invoiceTotal}
                  amountReceived={amountReceived}
                  remainingBalance={remainingBalance}
                  onInvoiceDiscountChange={handleInvoiceDiscountChange}
                  completeSaleDisabled={completeSaleDisabled}
                  onCompleteSale={handleCompleteSale}
                />
              </div>
            </section>
          </div>
        </div>
      ) : (
        <StartShiftModal
          employeeName={employeeName}
          shiftType={shiftType}
          openingCash={openingCash}
          onEmployeeNameChange={setEmployeeName}
          onShiftTypeChange={setShiftType}
          onOpeningCashChange={setOpeningCash}
          onSubmit={handleStartShift}
        />
      )}
    </div>
  );
}

export default POSPage;