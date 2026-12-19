import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";

import type { RootState, AppDispatch } from "../../store/store";
import type { PurchaseInvoice } from "../../types/purchase";
import type { PurchaseItemForm } from "../../features/purchases/types/purchaseItemForm";

import {
  savePurchaseInvoice,
  updatePurchaseInvoice,
} from "../../store/purchaseThunks";

import NewPurchaseMedicineModal from "../../components/purchases/NewPurchaseMedicineModal";

import {
  purchaseSchema,
  type PurchaseFormData,
} from "../../features/purchases/validation/purchaseSchema";

import PurchaseItemsTable from "./PurchaseItemsTable";
import PurchaseItemEditor from "./PurchaseItemEditor";
import MedicineSearch from "./MedicineSearch";

const emptyPurchaseItem: PurchaseItemForm = {
  medicineId: "",
  medicineName: "",
  searchQuery: "",
  packageQuantity: "",
  purchasePrice: "",
  discount: "0",
  expiryDate: "",
  baseUnit: "",
  packageUnit: "",
  unitsPerPackage: 0,
};

type PurchaseInvoiceModalProps = {
  onClose: () => void;
  invoice?: PurchaseInvoice;
};

function PurchaseInvoiceModal({
  onClose,
  invoice,
}: PurchaseInvoiceModalProps) {
  const { t } = useLanguage();
  const [purchaseItems, setPurchaseItems] = useState<
    PurchaseItemForm[]
  >([]);

  const [currentItem, setCurrentItem] =
    useState<PurchaseItemForm>(emptyPurchaseItem);

  const [editingItemIndex, setEditingItemIndex] =
    useState<number | null>(null);

  const [isNewMedicineModalOpen, setIsNewMedicineModalOpen] =
    useState(false);

  const dispatch = useDispatch<AppDispatch>();

  const medicines = useSelector(
    (state: RootState) => state.medicines.items
  );

  const suppliers = useSelector(
    (state: RootState) => state.suppliers.items
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
  });

  // Current medicine helpers

  const updateCurrentItem = (
    field: keyof PurchaseItemForm,
    value: string
  ) => {
    setCurrentItem((item) => ({
      ...item,
      [field]: value,
    }));
  };

  const resetCurrentItem = () => {
    setCurrentItem({ ...emptyPurchaseItem });
    setEditingItemIndex(null);
  };

  const handleSelectMedicine = (
    medicineId: string,
    medicineName: string
  ) => {
    const selectedMedicine = medicines.find(
      (medicine) => medicine.id === medicineId
    );

    setCurrentItem((item) => ({
      ...item,
      medicineId,
      medicineName,
      searchQuery: medicineName,

      // Copy the medicine's packaging configuration.
      baseUnit: selectedMedicine?.baseUnit ?? "",
      packageUnit: selectedMedicine?.packageUnit ?? "",
      unitsPerPackage: selectedMedicine?.unitsPerPackage ?? 0,
    }));
  };

  const handleChangeMedicine = () => {
    setCurrentItem((item) => ({
      ...item,
      medicineId: "",
      medicineName: "",
      searchQuery: "",
      baseUnit: "",
      packageUnit: "",
      unitsPerPackage: 0,
    }));
  };

  // Add and remove invoice items

  const handleAddItem = () => {
    const packageQuantity = Number(currentItem.packageQuantity);
    const purchasePrice = Number(currentItem.purchasePrice);
    const discount = Number(currentItem.discount || 0);
    const unitsPerPackage = currentItem.unitsPerPackage;

    if (
      !currentItem.medicineId ||
      !currentItem.packageQuantity.trim() ||
      !Number.isInteger(packageQuantity) ||
      packageQuantity <= 0 ||
      !currentItem.purchasePrice.trim() ||
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0 ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100 ||
      !currentItem.expiryDate ||
      !currentItem.baseUnit ||
      !currentItem.packageUnit ||
      !Number.isInteger(unitsPerPackage) ||
      unitsPerPackage <= 0
    ) {
      return;
    }

    if (editingItemIndex !== null) {
      setPurchaseItems((items) =>
        items.map((item, index) =>
          index === editingItemIndex ? { ...currentItem } : item
        )
      );
    } else {
      setPurchaseItems((items) => [
        ...items,
        { ...currentItem },
      ]);
    }

    resetCurrentItem();
  };

  const handleEditItem = (index: number) => {
    const item = purchaseItems[index];

    if (!item) return;

    setCurrentItem({ ...item });
    setEditingItemIndex(index);
  };

  const handleCancelEdit = () => {
    resetCurrentItem();
  };

  const handleRemoveItem = (index: number) => {
    setPurchaseItems((items) =>
      items.filter((_, itemIndex) => itemIndex !== index)
    );

    if (editingItemIndex === index) {
      resetCurrentItem();
    } else if (
      editingItemIndex !== null &&
      index < editingItemIndex
    ) {
      setEditingItemIndex((current) =>
        current === null ? null : current - 1
      );
    }
  };

  // Submit invoice

  const handleInvoiceSubmit = (data: PurchaseFormData) => {
    if (purchaseItems.length === 0) {
      return;
    }

    const selectedSupplier = suppliers.find(
      (supplier) => supplier.id === data.supplierId
    );

    if (!selectedSupplier) {
      setError("supplierId", {
        type: "manual",
        message: "Please select a valid supplier.",
      });

      return;
    }

    const invoiceToSave: PurchaseInvoice = {
      id: invoice?.id ?? `purchase-${Date.now()}`,
      invoiceNumber: data.invoiceNumber.trim(),
      supplierId: selectedSupplier.id,

      // Preserve the original supplier name when editing
      // an invoice without changing its supplier.
      supplierName:
        invoice?.supplierId === selectedSupplier.id
          ? invoice.supplierName
          : selectedSupplier.name,

      date: data.date,

      items: purchaseItems.map((item, index) => {
        const packageQuantity = Number(item.packageQuantity);
        const unitsPerPackage = item.unitsPerPackage;

        return {
          id: `purchase-item-${Date.now()}-${index}`,
          medicineId: item.medicineId,
          packageQuantity,
          baseUnit: item.baseUnit,
          packageUnit: item.packageUnit,
          unitsPerPackage,
          baseQuantity: packageQuantity * unitsPerPackage,
          purchasePrice: Number(item.purchasePrice),
          discount: Number(item.discount || 0),
          expiryDate: item.expiryDate,
        };
      }),
    };

    try {
      if (invoice) {
        dispatch(updatePurchaseInvoice(invoiceToSave));
      } else {
        dispatch(savePurchaseInvoice(invoiceToSave));
      }

      handleClose();
    } catch (error) {
      console.error("Failed to save purchase invoice:", error);

      alert(
        error instanceof Error
          ? t(error.message)
          : t("Failed to save the purchase invoice. Please try again.")
      );
    }
  };

  const handleClose = () => {
    reset();
    setPurchaseItems([]);
    resetCurrentItem();
    onClose();
  };

  // Load existing invoice information when editing.

  useEffect(() => {
    if (!invoice) {
      reset();
      setPurchaseItems([]);
      setCurrentItem({ ...emptyPurchaseItem });
      return;
    }

    reset({
      invoiceNumber: invoice.invoiceNumber,
      supplierId: invoice.supplierId,
      date: invoice.date,
    });

    const existingItems: PurchaseItemForm[] = invoice.items.map(
      (item) => {
        const medicine = medicines.find(
          (med) => med.id === item.medicineId
        );

        return {
          medicineId: item.medicineId,
          medicineName: medicine?.name ?? t("Unknown Medicine"),
          searchQuery: medicine?.name ?? "",

          packageQuantity: String(item.packageQuantity),
          purchasePrice: String(item.purchasePrice),
          discount: String(item.discount),
          expiryDate: item.expiryDate,

          // Use the saved snapshot, not the medicine's current settings.
          baseUnit: item.baseUnit,
          packageUnit: item.packageUnit,
          unitsPerPackage: item.unitsPerPackage,
        };
      }
    );

    setPurchaseItems(existingItems);
    setCurrentItem({ ...emptyPurchaseItem });
  }, [invoice?.id, reset]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">

        {/* Modal Header */}

        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 text-start">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {t(invoice ? "Edit Purchase Invoice" : "New Purchase Invoice")}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              <T text="Enter the supplier invoice and its medicines." />
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label={t("Close purchase invoice")}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}

        <form
          onSubmit={handleSubmit(handleInvoiceSubmit)}
          className="flex min-h-0 flex-1 flex-col text-start"
        >
          {/* Scrollable Content */}

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">

            {/* Invoice Information */}

            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                <T text="Invoice Information" />
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {/* Invoice Number */}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    <T text="Invoice Number" />
                  </label>

                  <input
                    type="text"
                    placeholder={t("e.g. 38204")}
                    {...register("invoiceNumber")}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />

                  {errors.invoiceNumber && (
                    <p className="mt-1 text-xs text-red-500">
                      {t(errors.invoiceNumber.message)}
                    </p>
                  )}
                </div>

                {/* Supplier */}

                <div>
                  <label
                    htmlFor="supplierId"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    <T text="Supplier" />
                  </label>

                  <select
                    id="supplierId"
                    {...register("supplierId")}
                    disabled={suppliers.length === 0}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                  >
                    <option value="">
                      {suppliers.length === 0
                        ? t("No suppliers available")
                        : t("Select a supplier")}
                    </option>

                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>

                  {errors.supplierId && (
                    <p className="mt-1 text-xs text-red-500">
                      {t(errors.supplierId.message)}
                    </p>
                  )}

                  {suppliers.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      <T text="Add a supplier before creating a purchase invoice." />
                    </p>
                  )}
                </div>

                {/* Date */}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    <T text="Date" />
                  </label>

                  <input
                    type="date"
                    {...register("date")}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />

                  {errors.date && (
                    <p className="mt-1 text-xs text-red-500">
                      {t(errors.date.message)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Add Medicine */}

            <div className="mt-8">
              <h3 className="text-sm font-semibold text-slate-900">
                <T text="Add Medicine" />
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                <T text="Search for an existing medicine or register a new one." />
              </p>

              <MedicineSearch
                searchQuery={currentItem.searchQuery}
                selectedMedicineId={currentItem.medicineId}
                medicines={medicines}
                onSearchChange={(value) =>
                  updateCurrentItem("searchQuery", value)
                }
                onSelectMedicine={handleSelectMedicine}
                onRegisterNewMedicine={() => {
                  setIsNewMedicineModalOpen(true);
                }}
              />

              {currentItem.medicineId && (
                <PurchaseItemEditor
                  medicineName={currentItem.medicineName}
                  packageQuantity={currentItem.packageQuantity}
                  purchasePrice={currentItem.purchasePrice}
                  discount={currentItem.discount}
                  expiryDate={currentItem.expiryDate}
                  onChange={(field, value) =>
                    updateCurrentItem(
                      field as keyof PurchaseItemForm,
                      value
                    )
                  }
                  onChangeMedicine={handleChangeMedicine}
                  onAddItem={handleAddItem}
                  isEditing={editingItemIndex !== null}
                  onCancelEdit={handleCancelEdit}
                />
              )}
            </div>
          </div>

          {/* Invoice Items */}

          <div className="shrink-0 border-t border-slate-100 px-6 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  <T text="Invoice Items" />
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  <T text="Medicines added to this purchase invoice." />
                </p>
              </div>

              <span className="text-xs font-medium text-slate-500">
                {purchaseItems.length}{" "}
                {t(purchaseItems.length === 1 ? "item" : "items")}
              </span>
            </div>

            <PurchaseItemsTable
              items={purchaseItems}
              onEditItem={handleEditItem}
              onRemoveItem={handleRemoveItem}
            />
          </div>

          {/* Modal Footer */}

          <div className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-white px-6 py-4">
            <p className="text-sm text-slate-500">
              {purchaseItems.length}{" "}
              {t(purchaseItems.length === 1 ? "medicine" : "medicines")} {t("added")}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <T text="Cancel" />
              </button>

              <button
                type="submit"
                disabled={purchaseItems.length === 0 || suppliers.length === 0}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <T text="Save Purchase" />
              </button>
            </div>
          </div>
        </form>

        {/* Register New Medicine Modal */}

        {isNewMedicineModalOpen && (
          <NewPurchaseMedicineModal
            onClose={() => setIsNewMedicineModalOpen(false)}
            onMedicineCreated={(medicine) => {
              setCurrentItem((item) => ({
                ...item,
                medicineId: medicine.id,
                medicineName: medicine.name,
                searchQuery: medicine.name,
                baseUnit: medicine.baseUnit ?? "",
                packageUnit: medicine.packageUnit ?? "",
                unitsPerPackage: medicine.unitsPerPackage ?? 0,
              }));

              setIsNewMedicineModalOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default PurchaseInvoiceModal;