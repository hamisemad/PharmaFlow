import { T } from "../i18n/LanguageProvider";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
} from "lucide-react";

import type { RootState } from "../store/store";

import {
    getRemainingReturnableQuantity,
} from "../utils/returnCalculations";

import ReturnForm from "../components/returns/ReturnForm";
import ReturnsHistory from "../components/returns/ReturnsHistory";

function ReturnsPage() {
    const { id: routeSaleId } = useParams<{ id: string }>();

    // ----------------------------------
    // Redux state
    // ----------------------------------

    const returns = useSelector(
        (state: RootState) => state.returns.items
    );

    const sales = useSelector(
        (state: RootState) => state.sales.items
    );

    const transactions = useSelector(
        (state: RootState) => state.customerTransactions.items
    );

    const shifts = useSelector(
        (state: RootState) => state.shifts.items
    );

    // ----------------------------------
    // Find invoice and active shift
    // ----------------------------------

    const sale = routeSaleId
        ? sales.find((item) => item.id === routeSaleId)
        : undefined;

    const activeShift = shifts.find(
        (shift) => shift.status === "open"
    );

    // ----------------------------------
    // Returns history
    // ----------------------------------

    if (!routeSaleId) {
        return <ReturnsHistory returns={returns} />;
    }

    // ----------------------------------
    // Invoice not found
    // ----------------------------------

    if (!sale) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <AlertCircle
                    size={32}
                    className="mx-auto text-slate-400"
                />

                <h2 className="mt-4 text-lg font-semibold text-slate-800">
                    <T text="Invoice not found" />
                </h2>

                <Link
                    to="/sales"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-600"
                >
                    <ArrowLeft size={16} className="rtl:rotate-180" />
                    <T text="Back to Sales" />
                </Link>
            </div>
        );
    }

    // ----------------------------------
    // Check remaining returnable items
    // ----------------------------------

    const hasReturnableItems = sale.items.some(
        (_, index) =>
            getRemainingReturnableQuantity(
                sale,
                index,
                returns
            ) > 0
    );

    if (!hasReturnableItems) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <CheckCircle2
                    size={32}
                    className="mx-auto text-emerald-500"
                />

                <h2 className="mt-4 text-lg font-semibold text-slate-800">
                    <T text="All items have been returned" />
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    <T text="This invoice has no remaining returnable quantities." />
                </p>

                <Link
                    to="/returns"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-600"
                >
                    <ArrowLeft size={16} className="rtl:rotate-180" />
                    <T text="Back to Returns" />
                </Link>
            </div>
        );
    }

    // ----------------------------------
    // Return form
    // ----------------------------------

    return (
        <ReturnForm
            sale={sale}
            returns={returns}
            transactions={transactions}
            activeShift={activeShift}
        />
    );
}

export default ReturnsPage;