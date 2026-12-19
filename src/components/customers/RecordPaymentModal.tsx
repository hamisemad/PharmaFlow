import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";

// ================================
// Payment Validation Schema
// ================================

const paymentSchema = z.object({
    amount: z.number().positive("Amount must be greater than zero"),
    date: z.string().min(1, "Payment date is required"),
    notes: z.string(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

// ================================
// Helper Functions
// ================================

const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// ================================
// Component Props
// ================================

type RecordPaymentModalProps = {
    customerName: string;
    onClose: () => void;
    onSubmit: (values: PaymentFormValues) => void;
};

// ================================
// Record Payment Modal
// ================================

function RecordPaymentModal({
    customerName,
    onClose,
    onSubmit,
}: RecordPaymentModalProps) {
    const { t } = useLanguage();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<PaymentFormValues>({
        resolver: zodResolver(paymentSchema),

        defaultValues: {
            amount: 0,
            date: getTodayDate(),
            notes: "",
        },
    });

    // ================================
    // Close Modal
    // ================================

    const handleClose = () => {
        reset({
            amount: 0,
            date: getTodayDate(),
            notes: "",
        });

        onClose();
    };

    // ================================
    // Render
    // ================================

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 text-start dark:bg-slate-950/75">

            <div className="w-full max-w-md rounded-2xl bg-white shadow-xl dark:border dark:border-slate-800 dark:bg-slate-900">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                            <T text="Record Payment" />
                        </h2>

                        <p className="text-sm text-slate-500 dark:text-slate-300">
                            <T text="Record a payment from" /> {customerName}.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Modal Body */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5 p-6"
                >

                    {/* Amount */}
                    <div>

                        <label
                            htmlFor="payment-amount"
                            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                        >
                            <T text="Payment Amount *" />
                        </label>

                        <input
                            id="payment-amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder={t("0.00")}
                            {...register("amount", {
                                valueAsNumber: true,
                            })}
                            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
                        />

                        {errors.amount && (
                            <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                                {t(errors.amount.message)}
                            </p>
                        )}

                    </div>

                    {/* Date */}
                    <div>

                        <label
                            htmlFor="payment-date"
                            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                        >
                            <T text="Payment Date *" />
                        </label>

                        <input
                            id="payment-date"
                            type="date"
                            {...register("date")}
                            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
                        />

                        {errors.date && (
                            <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                                {t(errors.date.message)}
                            </p>
                        )}

                    </div>

                    {/* Notes */}
                    <div>

                        <label
                            htmlFor="payment-notes"
                            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                        >
                            <T text="Notes" />
                        </label>

                        <textarea
                            id="payment-notes"
                            rows={3}
                            placeholder={t("Optional payment notes...")}
                            {...register("notes")}
                            className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-950"
                        />

                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">

                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <T text="Cancel" />
                        </button>

                        <button
                            type="submit"
                            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                        >
                            <T text="Record Payment" />
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default RecordPaymentModal;