import { T } from "../../i18n/LanguageProvider";
import type { Medicine } from "../../types/medicine";
import Button from "../common/Button";

type DeleteMedicineModalProps = {
  medicine: Medicine;
  onCancel: () => void;
  onConfirm: () => void;
};

function DeleteMedicineModal({
  medicine,
  onCancel,
  onConfirm,
}: DeleteMedicineModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          <T text="Delete Medicine" />
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          <T text="Are you sure you want to delete" />{" "}
          <span className="font-semibold text-slate-700">
            {medicine.name}
          </span>
          <T text="? This action cannot be undone." />
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onCancel}>
            <T text="Cancel" />
          </Button>

          <Button type="button" onClick={onConfirm}>
            <T text="Delete" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DeleteMedicineModal;