import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { Shift } from "../../types/shift.ts";

type POSHeaderProps = {
    shift: Shift;
    onCloseShift: () => void;
    hasPendingCart: boolean;
};

function POSHeader({
    shift,
    onCloseShift,
    hasPendingCart,
}: POSHeaderProps) {
    const { t } = useLanguage();
    return (
        <div className="flex flex-col gap-4 rounded-xl border border-green-200 bg-green-50 p-4 text-start sm:flex-row sm:items-center sm:justify-between dark:border-emerald-800/70 dark:bg-emerald-950/60">

            <div>
                <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-green-600 dark:bg-emerald-400" />

                    <span className="text-sm font-medium text-green-700 dark:text-emerald-300">
                        <T text="Register Open" />
                    </span>
                </div>

                <h2 className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-100">
                    {t(shift.shiftType === "morning" ? "Morning Shift" : "Evening Shift")}
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                    {shift.employeeName}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        <T text="Opening Cash" />
                    </p>

                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                        {shift.openingCash.toLocaleString("en-EG")} EGP
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onCloseShift}
                    disabled={hasPendingCart}
                    title={
                        hasPendingCart
                            ? t("Complete or clear the current invoice before closing the shift.")
                            : t("Close the current shift")
                    }
                    className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-red-950/70 dark:text-red-300 dark:hover:bg-red-950"
                >
                    <T text="Close Shift" />
                </button>
            </div>
        </div>
    );
}

export default POSHeader;