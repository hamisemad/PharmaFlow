import { T, useLanguage } from "../../i18n/LanguageProvider";
import type { FormEvent } from "react";

type ShiftType = "morning" | "evening";

type StartShiftModalProps = {
  employeeName: string;
  shiftType: ShiftType;
  openingCash: string;
  onEmployeeNameChange: (value: string) => void;
  onShiftTypeChange: (value: ShiftType) => void;
  onOpeningCashChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

const SHIFTS: { value: ShiftType; title: string; subtitle: string }[] = [
  { value: "morning", title: "Morning", subtitle: "Morning shift" },
  { value: "evening", title: "Evening", subtitle: "Evening shift" },
];

function StartShiftModal({
  employeeName,
  shiftType,
  openingCash,
  onEmployeeNameChange,
  onShiftTypeChange,
  onOpeningCashChange,
  onSubmit,
}: StartShiftModalProps) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid md:grid-cols-2">
          {/* Left section */}
          <div className="flex flex-col justify-between bg-slate-50 p-8 dark:bg-slate-950/60 md:p-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />
                <T text="Register Closed" />
              </div>

              <h2 className="mt-8 text-3xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                <T text="Start your shift" />
              </h2>

              <p className="mt-3 max-w-sm leading-7 text-slate-500 dark:text-slate-400">
                <T text="Set up your register before processing sales. Record your opening cash and shift details to get started." />
              </p>
            </div>
          </div>

          {/* Right section */}
          <div className="p-8 dark:bg-slate-900 md:p-10">
            <form onSubmit={onSubmit} className="space-y-6">
              {/* Employee name */}
              <div>
                <label
                  htmlFor="employeeName"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  <T text="Employee Name" />
                </label>

                <input
                  id="employeeName"
                  type="text"
                  value={employeeName}
                  onChange={(event) => onEmployeeNameChange(event.target.value)}
                  placeholder={t("Enter employee name")}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20"
                />
              </div>

              {/* Shift selection */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  <T text="Shift" />
                </label>

                <div className="grid grid-cols-2 gap-3" role="radiogroup">
                  {SHIFTS.map((shift) => {
                    const isSelected = shiftType === shift.value;

                    return (
                      <button
                        key={shift.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onShiftTypeChange(shift.value)}
                        className={`cursor-pointer rounded-lg border p-4 text-start transition ${
                          isSelected
                            ? "border-emerald-700 bg-green-50 ring-1 ring-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:ring-emerald-500/50"
                            : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-800/70"
                        }`}
                      >
                        <p
                          className={`font-medium ${
                            isSelected
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <T text={shift.title} />
                        </p>
                        <p
                          className={`mt-1 text-xs ${
                            isSelected
                              ? "text-emerald-600/90 dark:text-emerald-200/80"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          <T text={shift.subtitle} />
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Opening cash */}
              <div>
                <label
                  htmlFor="openingCash"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  <T text="Opening Cash" />
                </label>

                <input
                  id="openingCash"
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingCash}
                  onChange={(event) => onOpeningCashChange(event.target.value)}
                  placeholder={t("0.00")}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-start text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20"
                />

                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                  <T text="Enter the cash currently available in the register." />
                </p>
              </div>

              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 font-medium text-white transition hover:bg-emerald-800 active:bg-emerald-900"
              >
                <T text="Start Shift" />
                <span aria-hidden="true" className="inline-block rtl:rotate-180">
                  →
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StartShiftModal;