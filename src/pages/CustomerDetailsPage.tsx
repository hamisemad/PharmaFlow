import { T } from "../i18n/LanguageProvider";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";

import type { RootState, AppDispatch } from "../store/store";
import type { CustomerTransaction } from "../types/customerTransaction";
import type { PaymentFormValues } from "../components/customers/RecordPaymentModal";
import { calculateCustomerBalance } from "../utils/customerBalance";
import { addTransaction } from "../store/customersTransactionsSlice";
import { recordCustomerPayment } from "../store/shiftsSlice";
import { addPayment } from "../store/paymentsSlice";

import { ArrowLeft, Plus } from "lucide-react";
import CustomerProfile from "../components/customers/CustomerProfile";
import CustomerAccountSummary from "../components/customers/CustomerAccountSummary";
import CustomerTransactionHistory from "../components/customers/CustomerTransactionHistory";
import RecordPaymentModal from "../components/customers/RecordPaymentModal";


// ================================
// Customer Details Page
// ================================

function CustomerDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const dispatch = useDispatch<AppDispatch>();

    // ================================
    // Redux State
    // ================================

    const customers = useSelector(
        (state: RootState) => state.customers.items
    );

    const transactions = useSelector(
        (state: RootState) => state.customerTransactions.items
    );
    const activeShift = useSelector(
        (state: RootState) =>
            state.shifts.items.find(
                (shift) => shift.status === "open"
            )
    );

    // ================================
    // Local State
    // ================================

    const [isPaymentModalOpen, setIsPaymentModalOpen] =
        useState(false);

    // ================================
    // Find Customer
    // ================================

    const customer = customers.find(
        (customer) => customer.id === id
    );

    // ================================
    // Customer Not Found
    // ================================

    if (!customer) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">

                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    <T text="Customer not found" />
                </h2>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
                    <T text="This customer may have been deleted or does not exist." />
                </p>

                <button
                    type="button"
                    onClick={() => navigate("/customers")}
                    className="mt-4 text-emerald-600 transition hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                    <T text="Back to Customers" />
                </button>

            </div>
        );
    }

    // ================================
    // Customer Transactions
    // ================================

    const customerTransactions = transactions
        .filter(
            (transaction) =>
                transaction.customerId === customer.id
        )
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        );

    // ================================
    // Account Calculations
    // ================================

    const balance = calculateCustomerBalance(
        customer.id,
        transactions
    );

    const totalCreditSales = customerTransactions
        .filter(
            (transaction) =>
                transaction.type === "credit-sale"
        )
        .reduce(
            (total, transaction) =>
                total + transaction.amount,
            0
        );

    const totalPayments = customerTransactions
        .filter(
            (transaction) =>
                transaction.type === "payment"
        )
        .reduce(
            (total, transaction) =>
                total + transaction.amount,
            0
        );
    // ================================
    // Record Payment
    // ================================

    const onRecordPayment = (values: PaymentFormValues) => {
        if (!activeShift) return;

        const createdAt = new Date(
            `${values.date}T12:00:00`
        ).toISOString();

        const payment: CustomerTransaction = {
            id: crypto.randomUUID(),
            customerId: customer.id,
            type: "payment",
            amount: values.amount,
            description: "Payment - Cash",
            createdAt,
        };

        // Update customer transaction history.
        dispatch(addTransaction(payment));

        // Create the central payment record.
        dispatch(
            addPayment({
                id: crypto.randomUUID(),
                amount: values.amount,
                method: "cash",
                source: "customer-collection",
                customerId: customer.id,
                customerName: customer.name,
                shiftId: activeShift.id,
                employeeName: activeShift.employeeName,
                createdAt,
            })
        );

        // Update the active shift.
        dispatch(
            recordCustomerPayment({
                shiftId: activeShift.id,
                amount: values.amount,
                paymentType: "cash",
            })
        );

        setIsPaymentModalOpen(false);
    };
    
    // ================================
    // Payment Modal Handlers
    // ================================

    const handleOpenPaymentModal = () => {
        setIsPaymentModalOpen(true);
    };

    const handleClosePaymentModal = () => {
        setIsPaymentModalOpen(false);
    };

    // ================================
    // Render
    // ================================

    return (
        <div className="space-y-6 text-start">

            {/* Back Button */}

            <button
                type="button"
                onClick={() => navigate("/customers")}
                className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
            >
                <ArrowLeft size={18} className="rtl:rotate-180" />

                <T text="Back to Customers" />
            </button>

            {/* Customer Profile */}

            <CustomerProfile
                customer={customer}
            />

            {/* Account Summary */}

            <CustomerAccountSummary
                creditSales={totalCreditSales}
                payments={totalPayments}
                balance={balance}
                creditLimit={customer.creditLimit}
                paymentPeriodDays={customer.paymentPeriodDays}
            />

            {/* Transaction History */}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

                {/* Section Header */}

                <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                            <T text="Transaction History" />
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                            <T text="All credit sales and payments associated with this customer." />
                        </p>
                    </div>

                    {/* Record Payment Button */}

                    <button
                        type="button"
                        onClick={handleOpenPaymentModal}
                        disabled={!activeShift}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                        <Plus size={18} />
                        <T text="Record Payment" />
                    </button>

                    {!activeShift && (
                        <p className="text-sm text-amber-600 dark:text-amber-300">
                            <T text="Open a shift before recording customer payments." />
                        </p>
                    )}
                </div>

                {/* Transaction Table */}

                <div className="p-5">

                    <CustomerTransactionHistory
                        transactions={customerTransactions}
                    />

                </div>
            </div>

            {/* Record Payment Modal */}

            {isPaymentModalOpen && (
                <RecordPaymentModal
                    customerName={customer.name}
                    onClose={handleClosePaymentModal}
                    onSubmit={onRecordPayment}
                />
            )}

        </div>
    );
}

export default CustomerDetailsPage;