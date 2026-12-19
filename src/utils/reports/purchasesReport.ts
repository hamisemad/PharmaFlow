import type { PurchaseInvoice } from "../../types/purchase";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type SupplierSpending = {
    supplierId: string;
    supplierName: string;
    invoiceCount: number;
    totalSpent: number;
};

export type MonthlyPurchaseSpending = {
    month: string;
    totalSpent: number;
    invoiceCount: number;
};

export type PurchasesReport = {
    invoiceCount: number;

    totalExpenditure: number;

    totalPackagesPurchased: number;
    totalBaseUnitsPurchased: number;

    averageInvoiceValue: number;

    supplierSpending: SupplierSpending[];

    monthlySpending: MonthlyPurchaseSpending[];
};

// ============================================
// PURCHASE CALCULATIONS
// ============================================

export const calculatePurchasesReport = (
    purchases: PurchaseInvoice[],
    startDate?: string,
    endDate?: string
): PurchasesReport => {
    const filteredPurchases = purchases.filter((invoice) =>
        isWithinDateRange(invoice.date, startDate, endDate)
    );

    let totalExpenditure = 0;
    let totalPackagesPurchased = 0;
    let totalBaseUnitsPurchased = 0;

    const supplierMap = new Map<string, SupplierSpending>();

    const monthlyMap = new Map<string, MonthlyPurchaseSpending>();

    // ========================================
    // 1. PROCESS PURCHASE INVOICES
    // ========================================

    filteredPurchases.forEach((invoice) => {
        let invoiceTotal = 0;

        invoice.items.forEach((item) => {
            const discountMultiplier = 1 - item.discount / 100;

            const itemTotal =
                item.packageQuantity *
                item.purchasePrice *
                discountMultiplier;

            invoiceTotal += itemTotal;

            totalPackagesPurchased += item.packageQuantity;
            totalBaseUnitsPurchased += item.baseQuantity;
        });

        totalExpenditure += invoiceTotal;

        // ====================================
        // 2. SUPPLIER SPENDING
        // ====================================

        const existingSupplier = supplierMap.get(
            invoice.supplierId
        );

        if (existingSupplier) {
            existingSupplier.invoiceCount++;
            existingSupplier.totalSpent += invoiceTotal;
        } else {
            supplierMap.set(invoice.supplierId, {
                supplierId: invoice.supplierId,
                supplierName: invoice.supplierName,
                invoiceCount: 1,
                totalSpent: invoiceTotal,
            });
        }

        // ====================================
        // 3. MONTHLY SPENDING
        // ====================================

        const month = invoice.date.slice(0, 7);

        const existingMonth = monthlyMap.get(month);

        if (existingMonth) {
            existingMonth.totalSpent += invoiceTotal;
            existingMonth.invoiceCount++;
        } else {
            monthlyMap.set(month, {
                month,
                totalSpent: invoiceTotal,
                invoiceCount: 1,
            });
        }
    });

    // ========================================
    // 4. FORMAT SUPPLIER RESULTS
    // ========================================

    const supplierSpending = Array.from(
        supplierMap.values()
    )
        .map((supplier) => ({
            ...supplier,
            totalSpent: roundMoney(supplier.totalSpent),
        }))
        .sort(
            (a, b) => b.totalSpent - a.totalSpent
        );

    // ========================================
    // 5. FORMAT MONTHLY RESULTS
    // ========================================

    const monthlySpending = Array.from(
        monthlyMap.values()
    )
        .map((month) => ({
            ...month,
            totalSpent: roundMoney(month.totalSpent),
        }))
        .sort(
            (a, b) => a.month.localeCompare(b.month)
        );

    // ========================================
    // 6. RETURN REPORT
    // ========================================

    return {
        invoiceCount: filteredPurchases.length,

        totalExpenditure: roundMoney(totalExpenditure),

        totalPackagesPurchased,
        totalBaseUnitsPurchased,

        averageInvoiceValue: filteredPurchases.length
            ? roundMoney(
                totalExpenditure / filteredPurchases.length
            )
            : 0,

        supplierSpending,
        monthlySpending,
    };
};