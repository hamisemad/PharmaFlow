import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { MedicineFormData } from "../../features/medicines/validation/medicineSchema";
import Input from "../common/Input";
import {
  administrationRoutes,
  dosageForms,
  formatEnumLabel,
  labelClass,
  releaseTypes,
  sectionCardClass,
  sectionHeaderClass,
  selectClass,
  strengthUnits,
  suggestedRouteByForm,
  type IngredientDetailForm,
} from "./medicineFormConfig";

type FormulationSectionProps = {
  register: UseFormRegister<MedicineFormData>;
  watch: UseFormWatch<MedicineFormData>;
  setValue: UseFormSetValue<MedicineFormData>;
  activeIngredientOptions: string[];
};

const createIngredientDetail = (name: string): IngredientDetailForm => ({
  name,
  strength: "",
  strengthUnit: "",
  perAmount: "",
  perUnit: "",
});

function FormulationSection({
  register,
  watch,
  setValue,
  activeIngredientOptions,
}: FormulationSectionProps) {
  const { t } = useLanguage();

  const [ingredientDraft, setIngredientDraft] = useState("");
  const [ingredientsOpen, setIngredientsOpen] = useState(false);
  const [ingredientIndex, setIngredientIndex] = useState(0);

  const dosageForm = watch("dosageForm");
  const route = watch("route");
  const activeIngredientsRaw = watch("activeIngredients") ?? "";
  const ingredientDetails = watch("ingredientDetails") ?? [];

  const selectedIngredients =
    typeof activeIngredientsRaw === "string"
      ? activeIngredientsRaw
          .split(",")
          .map((ingredient) => ingredient.trim())
          .filter(Boolean)
      : [];

  useEffect(() => {
    if (dosageForm && !route) {
      const suggested = suggestedRouteByForm[dosageForm];
      if (suggested) {
        setValue("route", suggested, { shouldDirty: true });
      }
    }
  }, [dosageForm, route, setValue]);

  const filteredIngredients = activeIngredientOptions
    .filter(
      (ingredient) =>
        !selectedIngredients.some(
          (selected) => selected.toLowerCase() === ingredient.toLowerCase()
        ) &&
        ingredient
          .toLowerCase()
          .includes(ingredientDraft.trim().toLowerCase())
    )
    .slice(0, 10);

  const addIngredient = (value: string) => {
    const ingredient = value.trim().replace(/,+$/, "").trim();
    if (!ingredient) return;

    const exists = selectedIngredients.some(
      (item) => item.toLowerCase() === ingredient.toLowerCase()
    );

    if (!exists) {
      const updatedIngredients = [...selectedIngredients, ingredient];
      const updatedDetails = updatedIngredients.map((name) => {
        const existing = ingredientDetails.find(
          (detail) => detail.name.toLowerCase() === name.toLowerCase()
        );
        return existing ? { ...existing, name } : createIngredientDetail(name);
      });

      setValue("activeIngredients", updatedIngredients.join(", "), {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue("ingredientDetails", updatedDetails, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }

    setIngredientDraft("");
    setIngredientsOpen(false);
    setIngredientIndex(0);
  };

  const removeIngredient = (ingredientToRemove: string) => {
    const updatedIngredients = selectedIngredients.filter(
      (item) => item !== ingredientToRemove
    );
    const updatedDetails = ingredientDetails.filter(
      (detail) =>
        detail.name.toLowerCase() !== ingredientToRemove.toLowerCase()
    );

    setValue("activeIngredients", updatedIngredients.join(", "), {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("ingredientDetails", updatedDetails, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <div
      className={`${sectionCardClass} dark:border-slate-800 dark:bg-[#0f172a]`}
    >
      <div
        className={`${sectionHeaderClass} dark:text-slate-100`}
      >
        <Sparkles
          size={17}
          className="text-emerald-600 dark:text-[#5EE9B5]"
        />
        <span>
          <T text="Active Ingredients & Pharmaceutical Form" />
        </span>
      </div>

      {/* Active Ingredients */}
      <div className="mb-4">
        <label className={`${labelClass} dark:text-slate-200`}>
          <T text="Active Ingredients" />
          <span className="ms-1.5 text-xs font-normal normal-case text-slate-400 dark:text-slate-400">
            ({t("Optional")})
          </span>
        </label>

        <div className="relative">
          <Input
            placeholder={t("Search or enter an ingredient...")}
            value={ingredientDraft}
            onFocus={() => setIngredientsOpen(true)}
            onBlur={() =>
              window.setTimeout(() => setIngredientsOpen(false), 150)
            }
            onChange={(event) => {
              setIngredientDraft(event.target.value);
              setIngredientIndex(0);
              setIngredientsOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && ingredientsOpen) {
                event.preventDefault();
                setIngredientIndex((current) =>
                  Math.min(current + 1, filteredIngredients.length - 1)
                );
              }
              if (event.key === "ArrowUp" && ingredientsOpen) {
                event.preventDefault();
                setIngredientIndex((current) => Math.max(current - 1, 0));
              }
              if (event.key === "Enter") {
                event.preventDefault();
                const selected = filteredIngredients[ingredientIndex];
                if (selected && ingredientsOpen) {
                  addIngredient(selected);
                } else {
                  addIngredient(ingredientDraft);
                }
              }
              if (event.key === ",") {
                event.preventDefault();
                addIngredient(ingredientDraft);
              }
              if (event.key === "Escape") {
                setIngredientsOpen(false);
              }
            }}
            className="dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
          />

          {ingredientsOpen && (
            <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-[#131d33] dark:shadow-2xl">
              {filteredIngredients.length > 0 ? (
                filteredIngredients.map((ingredient, index) => (
                  <button
                    key={ingredient}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => addIngredient(ingredient)}
                    className={`w-full cursor-pointer rounded-md px-3 py-2 text-start text-sm transition ${
                      ingredientIndex === index
                        ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-[#062e24] dark:text-[#5EE9B5]"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#192642] dark:hover:text-[#5EE9B5]"
                    }`}
                  >
                    {ingredient}
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-300">
                  <T text="No matching ingredients. Press Enter to add your own." />
                </p>
              )}
            </div>
          )}
        </div>

        {selectedIngredients.length > 0 && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#111b30]">
            {selectedIngredients.map((ingredient, index) => {
              const detailIndex = ingredientDetails.findIndex(
                (detail) =>
                  detail.name.toLowerCase() === ingredient.toLowerCase()
              );
              const fieldIndex = detailIndex >= 0 ? detailIndex : index;

              return (
                <div
                  key={ingredient}
                  className="grid grid-cols-1 items-center gap-2 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0 dark:border-slate-800 sm:grid-cols-[minmax(0,1fr)_120px_90px_auto]"
                >
                  <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                    {ingredient}
                  </span>

                  <input
                    type="hidden"
                    value={ingredient}
                    {...register(`ingredientDetails.${fieldIndex}.name`)}
                  />

                  <Input
                    type="number"
                    min="0"
                    step="any"
                    placeholder={t("Strength")}
                    {...register(
                      `ingredientDetails.${fieldIndex}.strength`
                    )}
                    className="dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-[#5EE9B5]"
                  />

                  <select
                    {...register(
                      `ingredientDetails.${fieldIndex}.strengthUnit`
                    )}
                    className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
                  >
                    <option value="">{t("Unit")}</option>
                    {strengthUnits.map((strengthUnit) => (
                      <option key={strengthUnit} value={strengthUnit}>
                        {strengthUnit}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => removeIngredient(ingredient)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:text-slate-300 dark:hover:bg-red-950/70 dark:hover:text-red-300"
                    aria-label={`${t("Remove")} ${ingredient}`}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dosage Form, Route, Release Type */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Dosage Form" />
          </label>
          <select
            {...register("dosageForm")}
            className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
          >
            <option value="">{t("Select form")}</option>
            {dosageForms.map((form) => (
              <option key={form} value={form}>
                {t(formatEnumLabel(form))}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Route" />
          </label>
          <select
            {...register("route")}
            className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
          >
            <option value="">{t("Select route")}</option>
            {administrationRoutes.map((routeItem) => (
              <option key={routeItem} value={routeItem}>
                {t(formatEnumLabel(routeItem))}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={`${labelClass} dark:text-slate-200`}>
            <T text="Release Type" />
          </label>
          <select
            {...register("releaseType")}
            className={`${selectClass} cursor-pointer dark:border-slate-700 dark:bg-[#111b30] dark:text-slate-100 dark:focus:border-[#5EE9B5]`}
          >
            <option value="">{t("Select release")}</option>
            {releaseTypes.map((releaseType) => (
              <option key={releaseType} value={releaseType}>
                {t(formatEnumLabel(releaseType))}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default FormulationSection;