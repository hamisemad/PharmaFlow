import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { useLanguage } from "../../i18n/LanguageProvider";
import { translateUnitText } from "../../i18n/alertTranslations";
import type { MedicineFormData } from "../../features/medicines/validation/medicineSchema";
import type { ParsedScanPayload } from "../../utils/barcodeScanner";
import BarcodeIdentitySection from "./BarcodeIdentitySection";
import FormulationSection from "./FormulationSection";
import PackagingStockSection from "./PackagingStockSection";
import PricingSection from "./PricingSection";

type MedicineFormProps = {
  register: UseFormRegister<MedicineFormData>;
  errors: FieldErrors<MedicineFormData>;
  watch: UseFormWatch<MedicineFormData>;
  setValue: UseFormSetValue<MedicineFormData>;
  manufacturers: string[];
  activeIngredientOptions: string[];
  mode?: "inventory" | "purchase";
  isEditing?: boolean;
  onBarcodeScanned?: (payload: ParsedScanPayload) => void;
};

function MedicineForm({
  register,
  errors,
  watch,
  setValue,
  manufacturers,
  activeIngredientOptions,
  mode = "inventory",
  isEditing = false,
  onBarcodeScanned,
}: MedicineFormProps) {
  const { t } = useLanguage();

  const productType = watch("productType");
  const unit = watch("unit");

  const stockUnit =
    productType === "single"
      ? translateUnitText(unit || "Units", t)
      : t("Packages");

  return (
    <>
      <BarcodeIdentitySection
        register={register}
        errors={errors}
        watch={watch}
        setValue={setValue}
        manufacturers={manufacturers}
        isEditing={isEditing}
        onBarcodeScanned={onBarcodeScanned}
      />

      <FormulationSection
        register={register}
        watch={watch}
        setValue={setValue}
        activeIngredientOptions={activeIngredientOptions}
      />

      <PackagingStockSection
        register={register}
        errors={errors}
        watch={watch}
        mode={mode}
        isEditing={isEditing}
        stockUnit={stockUnit}
      />

      <PricingSection
        register={register}
        errors={errors}
        watch={watch}
        mode={mode}
        isEditing={isEditing}
        stockUnit={stockUnit}
      />
    </>
  );
}

export default MedicineForm;