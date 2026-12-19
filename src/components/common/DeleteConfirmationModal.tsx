import { T, useLanguage } from "../../i18n/LanguageProvider";
import { AlertTriangle, X } from "lucide-react";

type DeleteConfirmationModalProps = {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

function DeleteConfirmationModal({
  title,
  message,
  onConfirm,
  onCancel,
}: DeleteConfirmationModalProps) {
  const { t } = useLanguage();
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle size={24} />
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label={t("Close confirmation")}
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          {t(title)}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {t(message)}
        </p>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <T text="Cancel" />
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <T text="Delete Invoice" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmationModal;