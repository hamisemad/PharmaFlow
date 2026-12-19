import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useState, type FormEvent } from "react";
import type { Shift } from "../../types/shift.ts";

type CloseShiftModalProps = {
    shift: Shift;
    onClose: () => void;
    onConfirm: (closingCash: number) => void;
};

function CloseShiftModal({
    shift,
    onClose,
    onConfirm,
}: CloseShiftModalProps) {
    const { t } = useLanguage();
    const [closingCash, setClosingCash] = useState("");

    const trimmedValue = closingCash.trim();
    const parsedCash = Number(trimmedValue);
    const hasValidCount =
        trimmedValue !== "" &&
        Number.isFinite(parsedCash) &&
        parsedCash >= 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!hasValidCount) {
            return;
        }

        onConfirm(parsedCash);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                <div className="mb-5">
                    <h2 className="text-xl font-semibold text-slate-800">
                        <T text="Close Shift" />
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        <T text="Confirm the cash counted in the register before closing this shift." />
                    </p>
                </div>

                <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">
                        {t(shift.shiftType === "morning" ? "Morning Shift" : "Evening Shift")}
                    </p>

                    <p className="mt-1 font-medium text-slate-800">
                        {shift.employeeName}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label
                        htmlFor="closingCash"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        <T text="Actual Cash in Register (EGP)" />
                    </label>

                    <input
                        id="closingCash"
                        type="number"
                        min="0"
                        step="0.01"
                        value={closingCash}
                        onChange={(event) =>
                            setClosingCash(event.target.value)
                        }
                        placeholder={t("Enter counted cash")}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        required
                        autoFocus
                    />

                    <p className="mt-2 text-xs text-slate-500">
                        <T text="Enter the total physical cash counted in the register." />
                    </p>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                            <T text="Cancel" />
                        </button>

                        <button
                            type="submit"
                            disabled={!hasValidCount}
                            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <T text="Confirm Close" />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CloseShiftModal;