import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { Pill, X } from "lucide-react";

import type { AppDispatch, RootState } from "../../store/store";
import { addMedicine } from "../../store/medicinesSlice";

import Button from "../common/Button";
import MedicineForm from "../medicines/MedicineForm";

import {
  newPurchaseMedicineSchema,
  type NewPurchaseMedicineFormData,
} from "../../features/purchases/validation/newPurchaseMedicineSchema";

import {
  parsePharmacyBarcode,
  type ParsedScanPayload,
} from "../../utils/barcodeScanner";

import type { Medicine } from "../../types/medicine";

import { manufacturers as manufacturerCatalog } from "../../data/manufacturers";
import { activeIngredients as activeIngredientCatalog } from "../../data/activeIngredients";

type NewPurchaseMedicineModalProps = {
  onClose: () => void;
  onMedicineCreated: (medicine: Medicine) => void;
};

const defaultPurchaseValues: NewPurchaseMedicineFormData = {
  name: "",
  barcode: "",
  category: "",
  activeIngredients: "",
  ingredientDetails: [],
  dosageForm: "",
  route: "",
  releaseType: "",
  manufacturer: "",
  productType: "packaged",
  unit: "",
  baseUnit: "",
  packageUnit: "Package",
  unitsPerPackage: "1",
  sellingPrice: "",
  quantity: "",
  purchasePrice: "",
  expiryDate: "",
  isEditing: false,
};

function NewPurchaseMedicineModal({
  onClose,
  onMedicineCreated,
}: NewPurchaseMedicineModalProps) {
  const { t } = useLanguage();
  const dispatch = useDispatch<AppDispatch>();

  const existingMedicines = useSelector(
    (state: RootState) => state.medicines.items
  );

  const [scanNotice, setScanNotice] = useState<{
    type: "info" | "duplicate";
    message: string;
    matchedMedicine?: Medicine;
  } | null>(null);

  const manufacturerOptions = useMemo(
    () =>
      [
        ...new Set([
          ...manufacturerCatalog,
          ...existingMedicines
            .map((item) => item.manufacturer?.trim())
            .filter((val): val is string => Boolean(val)),
        ]),
      ].sort((a, b) => a.localeCompare(b)),
    [existingMedicines]
  );

  const activeIngredientOptions = useMemo(
    () =>
      [
        ...new Set([
          ...activeIngredientCatalog,
          ...existingMedicines.flatMap((item) =>
            (item.activeIngredients ?? [])
              .map((ing) => ing.trim())
              .filter(Boolean)
          ),
        ]),
      ].sort((a, b) => a.localeCompare(b)),
    [existingMedicines]
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<NewPurchaseMedicineFormData>({
    resolver: zodResolver(newPurchaseMedicineSchema),
    defaultValues: defaultPurchaseValues,
  });

  const handleBarcodeScanned = useCallback(
    (payload: ParsedScanPayload) => {
      if (!payload.barcode) return;

      setValue("barcode", payload.barcode, {
        shouldDirty: true,
        shouldValidate: true,
      });

      const exactMatch = existingMedicines.find(
        (item) => item.barcode.trim() === payload.barcode
      );

      if (exactMatch) {
        setScanNotice({
          type: "duplicate",
          message: `${t("Barcode already exists for")} "${exactMatch.name}".`,
          matchedMedicine: exactMatch,
        });
        return;
      }

      const suffixMatch =
        payload.barcode.length >= 8
          ? existingMedicines.find(
              (item) =>
                item.barcode.trim().length >= 8 &&
                item.barcode.trim().slice(-8) ===
                  payload.barcode.slice(-8)
            )
          : undefined;

      if (suffixMatch && !watch("name")?.trim()) {
        setValue("name", suffixMatch.name, { shouldDirty: true });
        setValue("category", suffixMatch.category, {
          shouldDirty: true,
        });
        if (suffixMatch.manufacturer) {
          setValue("manufacturer", suffixMatch.manufacturer, {
            shouldDirty: true,
          });
        }
        if (suffixMatch.dosageForm) {
          setValue("dosageForm", suffixMatch.dosageForm, {
            shouldDirty: true,
          });
        }
        if (suffixMatch.route) {
          setValue("route", suffixMatch.route, {
            shouldDirty: true,
          });
        }
        if (suffixMatch.releaseType) {
          setValue("releaseType", suffixMatch.releaseType, {
            shouldDirty: true,
          });
        }
        setScanNotice({
          type: "info",
          message: `${t("Auto-filled details from similar product")}: ${suffixMatch.name}`,
        });
      } else {
        setScanNotice({
          type: "info",
          message: `${t("Scanned barcode")}: ${payload.barcode}`,
        });
      }
    },
    [existingMedicines, setValue, t, watch]
  );

  // Modal-level hardware scanner fallback when focus is outside inputs
  const bufferRef = useRef("");
  const lastKeyTimeRef = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();

      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      const now = performance.now();
      const delta =
        lastKeyTimeRef.current > 0
          ? now - lastKeyTimeRef.current
          : 999;
      lastKeyTimeRef.current = now;

      if (delta > 65) {
        bufferRef.current = "";
      }

      if (event.key === "Enter") {
        if (bufferRef.current.length >= 4) {
          event.preventDefault();
          handleBarcodeScanned(
            parsePharmacyBarcode(bufferRef.current, true)
          );
        }
        bufferRef.current = "";
        return;
      }

      if (event.key.length === 1) {
        bufferRef.current += event.key;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      bufferRef.current = "";
    };
  }, [handleBarcodeScanned]);

  const handleRegisterMedicine = (
    data: NewPurchaseMedicineFormData
  ) => {
    const activeIngredientsList = (data.activeIngredients ?? "")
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

    const isPackaged = data.productType !== "single";
    const resolvedBaseUnit = isPackaged
      ? data.baseUnit.trim()
      : (data.unit?.trim() || data.baseUnit.trim());

    const newMedicine: Medicine = {
      id: `med-${Date.now()}`,
      name: data.name.trim(),
      barcode: data.barcode.trim(),
      category: data.category.trim(),
      activeIngredients: activeIngredientsList,
      ingredientDetails,
      dosageForm: data.dosageForm || undefined,
      route: data.route || undefined,
      releaseType: data.releaseType || undefined,
      manufacturer: data.manufacturer?.trim() ?? "",
      baseUnit: resolvedBaseUnit,
      packageUnit: isPackaged ? "Package" : "",
      unitsPerPackage: isPackaged ? Number(data.unitsPerPackage) : 1,
      quantity: 0,
      purchasePrice: 0,
      sellingPrice: Number(data.sellingPrice),
      expiryDate: "",
      stockStatus: "out-of-stock",
      expiryStatus: "normal",
    };

    dispatch(addMedicine(newMedicine));
    reset(defaultPurchaseValues);
    setScanNotice(null);
    onMedicineCreated(newMedicine);
  };

  const handleClose = () => {
    reset(defaultPurchaseValues);
    setScanNotice(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-[1px] sm:p-4">
      <div className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[92vh]">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Pill size={20} />
            </div>

            <div className="text-start">
              <h2 className="text-lg font-semibold text-slate-900">
                <T text="Register New Medicine" />
              </h2>

              <p className="text-xs text-slate-500 sm:text-sm">
                <T text="Scan barcode or register the medicine before adding it to the purchase invoice." />
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600"
            aria-label={t("Close registration modal")}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scanner Notice Banner */}
        {scanNotice && (
          <div
            className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs sm:px-6 sm:text-sm ${
              scanNotice.type === "duplicate"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            <span>{scanNotice.message}</span>

            {scanNotice.type === "duplicate" &&
              scanNotice.matchedMedicine && (
                <button
                  type="button"
                  onClick={() => {
                    const matched = scanNotice.matchedMedicine!;
                    reset(defaultPurchaseValues);
                    setScanNotice(null);
                    onMedicineCreated(matched);
                  }}
                  className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-700"
                >
                  <T text="Select Existing Medicine" />
                </button>
              )}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit(handleRegisterMedicine)}
          className="min-h-0 flex-1 overflow-y-auto text-start"
        >
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">
            <MedicineForm
              register={register as any}
              errors={errors as any}
              watch={watch as any}
              setValue={setValue as any}
              manufacturers={manufacturerOptions}
              activeIngredientOptions={activeIngredientOptions}
              mode="purchase"
              isEditing={false}
              onBarcodeScanned={handleBarcodeScanned}
            />

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 sm:col-span-2 sm:pt-5">
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
              >
                <T text="Cancel" />
              </Button>

              <Button type="submit">
                <T text="Register Medicine" />
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewPurchaseMedicineModal;