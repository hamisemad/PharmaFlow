import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { selectShiftReconciliationById } from "../../store/paymentsSelectors";
import type { RootState } from "../../store/store";
import type { Shift } from "../../types/shift";

type ShiftFinancialSummaryProps = {
    selectedDate: string;
};

type ShiftReconciliation = NonNullable<
    ReturnType<ReturnType<typeof selectShiftReconciliationById>>
>;

function isSameLocalDate(dateTime: string, selectedDate: string) {
    const date = new Date(dateTime);
    if (Number.isNaN(date.getTime())) return false;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}` === selectedDate;
}

function formatCurrency(amount: number | null | undefined) {
    if (amount === null || amount === undefined) return "—";
    return `${new Intl.NumberFormat("en-EG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount)} EGP`;
}

function Metric({ label, value, emphasize = false }: {
    label: string;
    value: string;
    emphasize?: boolean;
}) {
    const { t } = useLanguage();
    return (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
            <span className="text-sm text-slate-500">{t(label)}</span>
            <span className={`text-sm ${emphasize ? "font-semibold text-slate-900" : "font-medium text-slate-700"}`}>
                {value}
            </span>
        </div>
    );
}

function ShiftCard({
    shift,
    reconciliation,
    title,
}: {
    shift?: Shift;
    reconciliation?: ShiftReconciliation | null;
    title: string;
}) {
    const { t } = useLanguage();
    if (!shift || !reconciliation) {
        return (
            <article className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">{t(title)}</h3>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500"><T text="Not started" /></span>
                </div>
                <p className="mt-4 text-sm text-slate-500"><T text="No shift recorded for this date." /></p>
            </article>
        );
    }

    const isClosed = shift.status === "closed";

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h3 className="font-semibold text-slate-900">{t(title)}</h3>
                    <p className="mt-1 text-sm text-slate-500">{shift.employeeName}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${isClosed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                    {isClosed ? <T text="Closed" /> : <T text="Open" />}
                </span>
            </div>

            <div className="mt-4">
                <Metric label="Opening Cash" value={formatCurrency(reconciliation.openingCash)} />
                <Metric label="Cash In" value={formatCurrency(reconciliation.cashIn)} />
                <Metric label="Cash Refunds" value={formatCurrency(reconciliation.cashRefunds)} />
                <Metric label="Electronic Sales" value={formatCurrency(reconciliation.electronicSales)} />
                <Metric label="Expected Closing Cash" value={formatCurrency(reconciliation.expectedDrawerCash)} emphasize />
                <Metric label="Actual Closing Cash" value={formatCurrency(reconciliation.countedCash)} emphasize />
                <Metric label="Cash Difference" value={formatCurrency(reconciliation.cashVariance)} emphasize />
            </div>
        </article>
    );
}

function ShiftFinancialSummary({ selectedDate }: ShiftFinancialSummaryProps) {
    const state = useSelector((rootState: RootState) => rootState);
    const shifts = state.shifts.items;

    const dailyShifts = useMemo(
        () => shifts.filter((shift) => isSameLocalDate(shift.startTime, selectedDate)),
        [shifts, selectedDate]
    );
    const morningShift = dailyShifts.find((shift) => shift.shiftType === "morning");
    const eveningShift = dailyShifts.find((shift) => shift.shiftType === "evening");

    const morningReconciliation = useMemo(
        () => (morningShift ? selectShiftReconciliationById(morningShift.id)(state) : null),
        [morningShift, state]
    );
    const eveningReconciliation = useMemo(
        () => (eveningShift ? selectShiftReconciliationById(eveningShift.id)(state) : null),
        [eveningShift, state]
    );

    const dailyReconciliations = useMemo(
        () =>
            dailyShifts
                .map((shift) => selectShiftReconciliationById(shift.id)(state))
                .filter((item): item is ShiftReconciliation => item !== null),
        [dailyShifts, state]
    );

    const bothClosed = Boolean(morningShift?.status === "closed" && eveningShift?.status === "closed");
    const cashReceived = dailyReconciliations.reduce((sum, item) => sum + item.cashIn, 0);
    const electronicReceived = dailyReconciliations.reduce((sum, item) => sum + item.electronicSales, 0);
    const totalReceived = cashReceived + electronicReceived;
    const totalDifference = dailyReconciliations.reduce((sum, item) => sum + (item.cashVariance ?? 0), 0);
    const expectedFinalCash = eveningReconciliation?.expectedDrawerCash;

    return (
        <section className="space-y-5">
            <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-slate-900"><T text="Shift Breakdown" /></h2>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${bothClosed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {bothClosed ? <T text="Daily shifts completed" /> : <T text="Daily summary is provisional" />}
                    </span>
                </div>
                <p className="mt-1 text-sm text-slate-500"><T text="Expected drawer cash, actual counted cash, and discrepancies are calculated from cash movements only." /></p>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <ShiftCard shift={morningShift} reconciliation={morningReconciliation} title="Morning Shift" />
                <ShiftCard shift={eveningShift} reconciliation={eveningReconciliation} title="Evening Shift" />
            </div>

            <article className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-semibold text-slate-900"><T text="Daily Financial Summary" /></h3>
                <p className="mt-1 text-sm text-slate-500"><T text="Combined cash and electronic receipts and final drawer position for the selected date." /></p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500"><T text="Cash Received" /></p>
                        <p className="mt-2 text-xl font-bold text-slate-900">{formatCurrency(cashReceived)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500"><T text="Electronic Received" /></p>
                        <p className="mt-2 text-xl font-bold text-slate-900">{formatCurrency(electronicReceived)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500"><T text="Total Money Received" /></p>
                        <p className="mt-2 text-xl font-bold text-slate-900">{formatCurrency(totalReceived)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500"><T text="Expected Final Cash" /></p>
                        <p className="mt-2 text-xl font-bold text-slate-900">{formatCurrency(expectedFinalCash)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500"><T text="Final Cash in Drawer" /></p>
                        <p className="mt-2 text-xl font-bold text-slate-900">{formatCurrency(eveningShift?.closingCash)}</p>
                        <p className="mt-1 text-xs text-slate-400"><T text="Evening closing count; not the sum of both shift counts." /></p>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                        <p className="text-sm text-slate-500"><T text="Combined Cash Difference" /></p>
                        <p className={`mt-1 text-lg font-bold ${totalDifference < 0 ? "text-red-600" : totalDifference > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                            {formatCurrency(totalDifference)}
                        </p>
                    </div>
                    <p className="text-xs text-slate-500"><T text="Sum of each shift's cash difference. Final daily figures are complete after both shifts close." /></p>
                </div>
            </article>
        </section>
    );
}

export default ShiftFinancialSummary;