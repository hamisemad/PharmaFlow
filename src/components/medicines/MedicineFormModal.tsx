import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pill, X } from "lucide-react";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import {
  medicineSchema,
  type MedicineFormData,
} from "../../features/medicines/validation/medicineSchema";
import {
  parsePharmacyBarcode,
  type ParsedScanPayload,
} from "../../utils/barcodeScanner";
import type { Medicine } from "../../types/medicine";
import Button from "../common/Button";
import MedicineForm from "./MedicineForm";

const emptyFormValues: MedicineFormData = {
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
  packageUnit: "",
  unitsPerPackage: "",
  quantity: "",
  purchasePrice: "",
  sellingPrice: "",
  expiryDate: "",
  isEditing: false,
};

type MedicineFormModalProps = {
  isOpen: boolean;
  editingMedicine: Medicine | null;
  medicineList: Medicine[];
  manufacturerOptions: string[];
  activeIngredientOptions: string[];
  onClose: () => void;
  onSave: (data: MedicineFormData, editingMedicine: Medicine | null) => void;
  onSwitchToEdit: (medicine: Medicine) => void;
  onRestockExisting: (medicine: Medicine) => void;
};

function MedicineFormModal({
  isOpen,
  editingMedicine,
  medicineList,
  manufacturerOptions,
  activeIngredientOptions,
  onClose,
  onSave,
  onSwitchToEdit,
  onRestockExisting,
}: MedicineFormModalProps) {
  const { t } = useLanguage();
  const [scanNotice, setScanNotice] = useState<{
    type: "info" | "duplicate";
    message: string;
    matchedMedicine?: Medicine;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<MedicineFormData>({
    resolver: zodResolver(medicineSchema),
    defaultValues: emptyFormValues,
  });

  useEffect(() => {
    if (!isOpen) return;
    setScanNotice(null);

    if (!editingMedicine) {
      reset(emptyFormValues);
      return;
    }

    const isPackaged = Boolean(editingMedicine.packageUnit);
    const ingredientDetails: NonNullable<
      MedicineFormData["ingredientDetails"]
    > = (editingMedicine.activeIngredients ?? []).map((ingredient) => {
      const details = editingMedicine.ingredientDetails?.find(
        (item) => item.name.toLowerCase() === ingredient.toLowerCase()
      );

      return {
        name: ingredient,
        strength:
          details?.strength !== undefined ? String(details.strength) : "",
        strengthUnit: details?.strengthUnit ?? "",
        perAmount:
          details?.perAmount !== undefined ? String(details.perAmount) : "",
        perUnit: details?.perUnit ?? "",
      };
    });

    reset({
      name: editingMedicine.name,
      barcode: editingMedicine.barcode,
      category: editingMedicine.category,
      activeIngredients: editingMedicine.activeIngredients?.join(", ") ?? "",
      ingredientDetails,
      dosageForm: editingMedicine.dosageForm ?? "",
      route: editingMedicine.route ?? "",
      releaseType: editingMedicine.releaseType ?? "",
      manufacturer: editingMedicine.manufacturer ?? "",
      productType: isPackaged ? "packaged" : "single",
      unit: editingMedicine.baseUnit ?? "",
      baseUnit: editingMedicine.baseUnit ?? "",
      packageUnit: editingMedicine.packageUnit ?? "",
      unitsPerPackage: String(editingMedicine.unitsPerPackage ?? 1),
      quantity: String(editingMedicine.quantity ?? 0),
      purchasePrice: String(editingMedicine.purchasePrice ?? 0),
      sellingPrice: String(editingMedicine.sellingPrice ?? 0),
      expiryDate: editingMedicine.expiryDate ?? "",
      isEditing: true,
    });
  }, [isOpen, editingMedicine, reset]);

  const handleBarcodeScanned = useCallback(
    (payload: ParsedScanPayload) => {
      const normalizedBarcode = payload.barcode.trim();
      if (!normalizedBarcode) return;

      setValue("barcode", normalizedBarcode, {
        shouldDirty: true,
        shouldValidate: true,
      });

      if (payload.expiryDate && !editingMedicine) {
        setValue("expiryDate", payload.expiryDate, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }

      if (editingMedicine) {
        setScanNotice({
          type: "info",
          message: `${t("Scanned barcode")}: ${normalizedBarcode}`,
        });
        return;
      }

      const exactMatch = medicineList.find(
        (item) => item.barcode.trim() === normalizedBarcode
      );

      if (exactMatch) {
        setScanNotice({
          type: "duplicate",
          message: `${t("Barcode already exists for")} "${exactMatch.name}".`,
          matchedMedicine: exactMatch,
        });
        return;
      }

      const referenceMatch =
        normalizedBarcode.length >= 8
          ? medicineList.find(
              (item) =>
                item.barcode.trim().length >= 8 &&
                item.barcode.trim().slice(-8) === normalizedBarcode.slice(-8)
            )
          : undefined;

      if (referenceMatch && !watch("name")?.trim()) {
        setValue("name", referenceMatch.name, { shouldDirty: true });
        setValue("category", referenceMatch.category, { shouldDirty: true });
        if (referenceMatch.manufacturer) {
          setValue("manufacturer", referenceMatch.manufacturer, {
            shouldDirty: true,
          });
        }
        if (referenceMatch.dosageForm) {
          setValue("dosageForm", referenceMatch.dosageForm, {
            shouldDirty: true,
          });
        }
        if (referenceMatch.route) {
          setValue("route", referenceMatch.route, { shouldDirty: true });
        }
        if (referenceMatch.releaseType) {
          setValue("releaseType", referenceMatch.releaseType, {
            shouldDirty: true,
          });
        }

        setScanNotice({
          type: "info",
          message: `${t("Auto-filled details from similar product")}: ${referenceMatch.name}`,
        });
      } else {
        setScanNotice(
          payload.expiryDate
            ? {
                type: "info",
                message: `${t("GS1 barcode parsed — expiry date auto-filled")}: ${payload.expiryDate}`,
              }
            : null
        );
      }
    },
    [editingMedicine, medicineList, setValue, t, watch]
  );

  const modalBufferRef = useRef("");
  const modalLastKeyRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;

    const handleWindowKeyDown = (event: KeyboardEvent) => {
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
        modalLastKeyRef.current > 0 ? now - modalLastKeyRef.current : 999;

      modalLastKeyRef.current = now;

      if (delta > 65) {
        modalBufferRef.current = "";
      }

      if (event.key === "Enter") {
        if (modalBufferRef.current.length >= 4) {
          event.preventDefault();
          handleBarcodeScanned(
            parsePharmacyBarcode(modalBufferRef.current, true)
          );
        }
        modalBufferRef.current = "";
        return;
      }

      if (event.key.length === 1) {
        modalBufferRef.current += event.key;
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => {
      window.removeEventListener("keydown", handleWindowKeyDown);
      modalBufferRef.current = "";
    };
  }, [isOpen, handleBarcodeScanned]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-[1px] sm:p-4">
      <div className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:max-h-[92vh]">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-4 dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-[#062e24] dark:text-[#5EE9B5]">
              <Pill size={20} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                <T
                  text={editingMedicine ? "Edit Medicine" : "Register Medicine"}
                />
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {t(
                  editingMedicine
                    ? "Update the details of the selected medicine."
                    : "Scan barcode or enter medication details to add to inventory."
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={t("Close modal")}
          >
            <X size={19} />
          </button>
        </div>

        {scanNotice && (
          <div
            className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs sm:px-6 sm:text-sm ${
              scanNotice.type === "duplicate"
                ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-[#5EE9B5]/30 dark:bg-[#062e24] dark:text-[#5EE9B5]"
            }`}
          >
            <span>{scanNotice.message}</span>

            {scanNotice.type === "duplicate" && scanNotice.matchedMedicine && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRestockExisting(scanNotice.matchedMedicine!)}
                  className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <T text="Restock Existing" />
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchToEdit(scanNotice.matchedMedicine!)}
                  className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-700"
                >
                  <T text="Switch to Edit" />
                </button>
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={handleSubmit(
            (data) =>
              onSave(
                {
                  ...data,
                  isEditing: Boolean(editingMedicine),
                },
                editingMedicine
              ),
            (formErrors) => {
              console.log("Invalid fields:", Object.keys(formErrors));
            }
          )}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">
            <MedicineForm
              register={register}
              errors={errors}
              watch={watch}
              setValue={setValue}
              manufacturers={manufacturerOptions}
              activeIngredientOptions={activeIngredientOptions}
              isEditing={Boolean(editingMedicine)}
              onBarcodeScanned={handleBarcodeScanned}
            />

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:col-span-2 sm:pt-5">
              <Button type="button" variant="secondary" onClick={onClose}>
                <T text="Cancel" />
              </Button>

              <Button type="submit">
                <T
                  text={
                    editingMedicine ? "Save Changes" : "Register Medicine"
                  }
                />
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MedicineFormModal;