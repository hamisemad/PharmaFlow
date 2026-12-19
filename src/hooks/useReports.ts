import { useMemo } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";

import {
    calculateInventoryReport,
    calculateSalesReport,
    calculateFinancialReport,
    calculatePurchasesReport,
    calculateCashFlowReport,
    calculateShiftsReport,
    calculateCustomerDebtReport,
    calculateDisposalsReport,
} from "../utils/reports";

type UseReportsOptions = {
    startDate?: string;
    endDate?: string;
};

export function useReports({
    startDate,
    endDate,
}: UseReportsOptions = {}) {
    // Inventory data
    const medicines = useSelector(
        (state: RootState) => state.medicines.items
    );

    const stockBatches = useSelector(
        (state: RootState) => state.medicines.stockBatches
    );

    const lowStockThreshold = useSelector(
        (state: RootState) => state.medicines.lowStockThreshold
    );

    // Transaction data
    const sales = useSelector(
        (state: RootState) => state.sales.items
    );

    const returns = useSelector(
        (state: RootState) => state.returns.items
    );

    const purchases = useSelector(
        (state: RootState) => state.purchases.items
    );

    const payments = useSelector(
        (state: RootState) => state.payments.items
    );

    const shifts = useSelector(
        (state: RootState) => state.shifts.items
    );

    const customerTransactions = useSelector(
        (state: RootState) => state.customerTransactions.items
    );

    const disposals = useSelector(
        (state: RootState) => state.disposals.items
    );

    // Calculate reports
    const reports = useMemo(() => {
        return {
            inventory: calculateInventoryReport(
                medicines,
                stockBatches,
                lowStockThreshold
            ),

            sales: calculateSalesReport(
                sales,
                startDate,
                endDate
            ),

            financial: calculateFinancialReport(
                sales,
                returns,
                startDate,
                endDate
            ),

            purchases: calculatePurchasesReport(
                purchases,
                startDate,
                endDate
            ),

            cashFlow: calculateCashFlowReport(
                payments,
                startDate,
                endDate
            ),

            shifts: calculateShiftsReport(
                shifts,
                startDate,
                endDate
            ),

            customerDebt: calculateCustomerDebtReport(
                customerTransactions,
                startDate,
                endDate
            ),

            disposals: calculateDisposalsReport(
                disposals,
                startDate,
                endDate
            ),
        };
    }, [
        medicines,
        stockBatches,
        lowStockThreshold,
        sales,
        returns,
        purchases,
        payments,
        shifts,
        customerTransactions,
        disposals,
        startDate,
        endDate,
    ]);

    return reports;
}