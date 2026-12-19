import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Plus,
  Pencil,
  Trash2,
  PackageX,
  PackagePlus,
} from "lucide-react";

import { T, useLanguage } from "../i18n/LanguageProvider";
import type { RootState, AppDispatch } from "../store/store";
import {
  addMedicine,
  updateMedicine,
  updateMedicinePackaging,
  deleteMedicine,
  receiveStock,
} from "../store/medicinesSlice";

import type { MedicineFormData } from "../features/medicines/validation/medicineSchema";
import {
  calculateExpiryStatus,
  expiryStatusConfig,
  stockStatusConfig,
} from "../utils/inventoryHelpers";
import type { Medicine } from "../types/medicine";

import { manufacturers as manufacturerCatalog } from "../data/manufacturers";
import { activeIngredients as activeIngredientCatalog } from "../data/activeIngredients";

import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Table from "../components/common/Table";
import InventorySearchBar from "../components/medicines/InventorySearchBar";
import MedicineFormModal from "../components/medicines/MedicineFormModal";
import RestockMedicineModal from "../components/medicines/RestockMedicineModal";
import DisposeStockModal from "../components/medicines/DisposeStockModal";
import DeleteMedicineModal from "../components/medicines/DeleteMedicineModal";

function InventoryPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [medicineToRestock, setMedicineToRestock] = useState<Medicine | null>(null);
  const [medicineToDispose, setMedicineToDispose] = useState<Medicine | null>(null);
  const [medicineToDelete, setMedicineToDelete] = useState<Medicine | null>(null);

  const medicineList = useSelector(
    (state: RootState) => state.medicines.items
  );
  const stockBatches = useSelector(
    (state: RootState) => state.medicines.stockBatches
  );
  const activeShift = useSelector((state: RootState) =>
    state.shifts.items.find((shift) => shift.status === "open")
  );
  const employeeName = activeShift?.employeeName ?? "Admin";

  const manufacturerOptions = useMemo(
    () =>
      [
        ...new Set([
          ...manufacturerCatalog,
          ...medicineList
            .map((medicine) => medicine.manufacturer?.trim())
            .filter((value): value is string => Boolean(value)),
        ]),
      ].sort((a, b) => a.localeCompare(b)),
    [medicineList]
  );

  const activeIngredientOptions = useMemo(
    () =>
      [
        ...new Set([
          ...activeIngredientCatalog,
          ...medicineList.flatMap((medicine) =>
            (medicine.activeIngredients ?? [])
              .map((ingredient) => ingredient.trim())
              .filter(Boolean)
          ),
        ]),
      ].sort((a, b) => a.localeCompare(b)),
    [medicineList]
  );

  const handleSaveMedicine = (
    data: MedicineFormData,
    targetMedicine: Medicine | null
  ) => {
    const activeEditTarget = targetMedicine ?? editingMedicine;

    const activeIngredients = (data.activeIngredients ?? "")
      .split(",")
      .map((ingredient) => ingredient.trim())
      .filter(Boolean);

    const ingredientDetails = (data.ingredientDetails ?? [])
      .filter((detail) => detail.name.trim())
      .map((detail) => ({
        name: detail.name.trim(),
        strength: detail.strength?.trim()
          ? Number(detail.strength)
          : undefined,
        strengthUnit: detail.strengthUnit || undefined,
        perAmount: detail.perAmount?.trim()
          ? Number(detail.perAmount)
          : undefined,
        perUnit: detail.perUnit || undefined,
      }));

    const manufacturer = data.manufacturer?.trim() ?? "";
    const sellingPrice = Number(data.sellingPrice);
    const baseUnit =
      data.productType === "single" ? data.unit ?? "" : data.baseUnit ?? "";
    const packageUnit = data.productType === "single" ? "" : "Package";
    const unitsPerPackage =
      data.productType === "single" ? 1 : Number(data.unitsPerPackage);

    if (activeEditTarget) {
      const wasPackaged = Boolean(activeEditTarget.packageUnit);
      const wantsPackaged = data.productType === "packaged";

      if (wasPackaged !== wantsPackaged) {
        alert(
          t("Changing the product type is not supported during editing.")
        );
        return;
      }

      if (baseUnit && baseUnit !== (activeEditTarget.baseUnit ?? "")) {
        alert(t("Changing the base unit is not supported during editing."));
        return;
      }

      const packagingChanged =
        wantsPackaged &&
        unitsPerPackage !== (activeEditTarget.unitsPerPackage ?? 1);

      dispatch(
        updateMedicine({
          ...activeEditTarget,
          name: data.name.trim(),
          barcode: data.barcode.trim(),
          category: data.category.trim(),
          activeIngredients,
          ingredientDetails,
          dosageForm: data.dosageForm || undefined,
          route: data.route || undefined,
          releaseType: data.releaseType || undefined,
          manufacturer,
          sellingPrice,
        })
      );

      if (packagingChanged) {
        dispatch(
          updateMedicinePackaging({
            medicineId: activeEditTarget.id,
            baseUnit,
            packageUnit,
            unitsPerPackage,
          })
        );
      }

      setEditingMedicine(null);
      setIsFormModalOpen(false);
      return;
    }

    const enteredQuantity = Number(data.quantity);
    const baseQuantity =
      data.productType === "packaged"
        ? enteredQuantity * unitsPerPackage
        : enteredQuantity;
    const purchasePrice = Number(data.purchasePrice);

    const newMedicine: Medicine = {
      id: `med-${Date.now()}`,
      name: data.name.trim(),
      barcode: data.barcode.trim(),
      category: data.category.trim(),
      activeIngredients,
      ingredientDetails,
      dosageForm: data.dosageForm || undefined,
      route: data.route || undefined,
      releaseType: data.releaseType || undefined,
      manufacturer,
      baseUnit,
      packageUnit,
      unitsPerPackage,
      quantity: 0,
      purchasePrice,
      sellingPrice,
      expiryDate: data.expiryDate ?? "",
      stockStatus: "out-of-stock",
      expiryStatus: "normal",
    };

    dispatch(addMedicine(newMedicine));

    if (baseQuantity > 0 && data.expiryDate) {
      dispatch(
        receiveStock({
          medicineId: newMedicine.id,
          invoiceId: "initial-stock",
          baseQuantity,
          purchasePrice,
          expiryDate: data.expiryDate,
          baseUnit,
          packageUnit,
          unitsPerPackage,
        })
      );
    }

    setEditingMedicine(null);
    setIsFormModalOpen(false);
  };

  const filteredMedicines = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return medicineList.filter((medicine) => {
      const matchesSearch =
        !query ||
        medicine.name.toLowerCase().includes(query) ||
        medicine.barcode.toLowerCase().includes(query) ||
        medicine.category.toLowerCase().includes(query) ||
        t(medicine.category).toLowerCase().includes(query) ||
        medicine.activeIngredients?.some((ingredient) =>
          ingredient.toLowerCase().includes(query)
        ) ||
        medicine.manufacturer?.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "all" || medicine.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [medicineList, searchQuery, selectedCategory, t]);

  const columns = [
    { key: "name" as keyof Medicine, header: t("Medicine") },
    { key: "barcode" as keyof Medicine, header: t("Barcode") },
    {
      key: "category" as keyof Medicine,
      header: t("Category"),
      render: (medicine: Medicine) => (
        <span>{medicine.category ? <T text={medicine.category} /> : "—"}</span>
      ),
    },
    {
      key: "quantity" as keyof Medicine,
      header: t("Stock"),
      render: (medicine: Medicine) => {
        const unitsPerPackage = Math.max(1, medicine.unitsPerPackage ?? 1);
        const isPackaged = Boolean(medicine.packageUnit) && unitsPerPackage > 1;
        const displayQty = isPackaged
          ? Math.floor(medicine.quantity / unitsPerPackage)
          : medicine.quantity;

        return (
          <p className="font-medium tabular-nums text-slate-800 dark:text-slate-100">
            {displayQty}
          </p>
        );
      },
    },
    {
      key: "sellingPrice" as keyof Medicine,
      header: t("Selling Price"),
      render: (medicine: Medicine) => (
        <p className="font-medium tabular-nums text-slate-800 dark:text-slate-100">
          {medicine.sellingPrice} <T text="EGP" />
        </p>
      ),
    },
    {
      key: "stockStatus" as keyof Medicine,
      header: t("Stock Status"),
      render: (medicine: Medicine) => {
        const config = stockStatusConfig[medicine.stockStatus];
        return (
          <Badge variant={config.variant}>
            <T text={config.label} />
          </Badge>
        );
      },
    },
    {
      key: "expiryStatus" as keyof Medicine,
      header: t("Expiry"),
      render: (medicine: Medicine) => {
        const expiryStatus =
          calculateExpiryStatus(medicine.id, stockBatches) ??
          medicine.expiryStatus;
        const config = expiryStatusConfig[expiryStatus];

        return (
          <Badge variant={config.variant}>
            <T text={config.label} />
          </Badge>
        );
      },
    },
    {
      key: "id" as keyof Medicine,
      header: t("Actions"),
      render: (medicine: Medicine) => (
        <div className="inline-flex items-center gap-1.5">
          {/* Add / Restock Stock */}
          <button
            type="button"
            title={t("Restock medicine")}
            className="action-btn-restock cursor-pointer rounded-lg p-2 transition"
            aria-label={`${t("Restock")} ${medicine.name}`}
            onClick={(event) => {
              event.stopPropagation();
              setMedicineToRestock(medicine);
            }}
          >
            <PackagePlus size={18} />
          </button>

          {/* Edit Medicine */}
          <button
            type="button"
            title={t("Edit medicine")}
            className="action-btn-edit cursor-pointer rounded-lg p-2 transition"
            aria-label={`${t("Edit")} ${medicine.name}`}
            onClick={(event) => {
              event.stopPropagation();
              setEditingMedicine(medicine);
              setIsFormModalOpen(true);
            }}
          >
            <Pencil size={18} />
          </button>

          {/* Dispose Stock */}
          <button
            type="button"
            disabled={medicine.quantity <= 0}
            title={t("Dispose stock")}
            className="action-btn-danger cursor-pointer rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-35"
            aria-label={`${t("Dispose stock")} ${medicine.name}`}
            onClick={(event) => {
              event.stopPropagation();
              setMedicineToDispose(medicine);
            }}
          >
            <PackageX size={18} />
          </button>

          {/* Delete Medicine */}
          <button
            type="button"
            title={t("Delete medicine")}
            className="action-btn-danger cursor-pointer rounded-lg p-2 transition"
            aria-label={`${t("Delete")} ${medicine.name}`}
            onClick={(event) => {
              event.stopPropagation();
              setMedicineToDelete(medicine);
            }}
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className="min-w-0 text-start">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
            <T text="Medicines" />
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-300">
            <T text="Manage your pharmacy medicines and stock." />
          </p>
        </div>

        <Button
          className="w-full justify-center sm:w-auto"
          onClick={() => {
            setEditingMedicine(null);
            setIsFormModalOpen(true);
          }}
        >
          <Plus size={18} />
          <span className="ms-2">
            <T text="Register Medicine" />
          </span>
        </Button>
      </div>

      <div className="mt-4 sm:mt-5">
        <InventorySearchBar
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onSearchChange={setSearchQuery}
          onCategoryChange={setSelectedCategory}
        />
      </div>

      <div className="mt-4 sm:mt-6">
        <Table
          columns={columns}
          data={filteredMedicines}
          getRowKey={(medicine) => medicine.id}
          onRowClick={(medicine) => navigate(`/inventory/${medicine.id}`)}
        />
      </div>

      <MedicineFormModal
        isOpen={isFormModalOpen}
        editingMedicine={editingMedicine}
        medicineList={medicineList}
        manufacturerOptions={manufacturerOptions}
        activeIngredientOptions={activeIngredientOptions}
        onClose={() => {
          setEditingMedicine(null);
          setIsFormModalOpen(false);
        }}
        onSave={handleSaveMedicine}
        onSwitchToEdit={(medicine) => {
          setEditingMedicine(medicine);
          setIsFormModalOpen(true);
        }}
        onRestockExisting={(medicine) => {
          setEditingMedicine(null);
          setIsFormModalOpen(false);
          setMedicineToRestock(medicine);
        }}
      />

      {medicineToRestock && (
        <RestockMedicineModal
          medicine={medicineToRestock}
          onClose={() => setMedicineToRestock(null)}
          onConfirm={(payload) => {
            dispatch(
              receiveStock({
                ...payload,
                invoiceId: "manual-restock",
              })
            );
            setMedicineToRestock(null);
          }}
        />
      )}

      {medicineToDispose && (
        <DisposeStockModal
          medicine={medicineToDispose}
          batches={stockBatches.filter(
            (batch) =>
              batch.medicineId === medicineToDispose.id &&
              batch.remainingQuantity > 0
          )}
          employeeName={employeeName}
          onClose={() => setMedicineToDispose(null)}
          onSuccess={() => setMedicineToDispose(null)}
        />
      )}

      {medicineToDelete && (
        <DeleteMedicineModal
          medicine={medicineToDelete}
          onCancel={() => setMedicineToDelete(null)}
          onConfirm={() => {
            dispatch(deleteMedicine(medicineToDelete.id));
            setMedicineToDelete(null);
          }}
        />
      )}
    </section>
  );
}

export default InventoryPage;