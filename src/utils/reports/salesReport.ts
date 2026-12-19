import type { Sale } from "../../types/sale";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type BestSellingMedicine = {
    medicineId: string;
    medicineName: string;
    quantitySold: number;
    revenue: number;
};

export type SalesReport = {
    salesCount: number;

    totalRevenue: number;
    totalDiscounts: number;

    totalItemsSold: number;

    averageSaleValue: number;

    bestSellingMedicines: BestSellingMedicine[];
};

// ============================================
// SALES CALCULATIONS
// ============================================

export const calculateSalesReport = (
    sales: Sale[],
    startDate?: string,
    endDate?: string
): SalesReport => {
    const filteredSales = sales.filter((sale) =>
        isWithinDateRange(sale.createdAt, startDate, endDate)
    );

    let totalRevenue = 0;
    let totalDiscounts = 0;
    let totalItemsSold = 0;

    const medicineSales = new Map<string, BestSellingMedicine>();

    // ========================================
    // 1. CALCULATE SALES TOTALS
    // ========================================

    filteredSales.forEach((sale) => {
        totalRevenue += sale.total;

        totalDiscounts +=
            sale.medicineDiscountTotal +
            sale.invoiceDiscountAmount;

        sale.items.forEach((item) => {
            totalItemsSold += item.quantity;

            const existing = medicineSales.get(item.medicineId);

            if (existing) {
                existing.quantitySold += item.quantity;
                existing.revenue += item.totalAfterDiscount;
            } else {
                medicineSales.set(item.medicineId, {
                    medicineId: item.medicineId,
                    medicineName: item.medicineName,
                    quantitySold: item.quantity,
                    revenue: item.totalAfterDiscount,
                });
            }
        });
    });

    // ========================================
    // 2. RANK BEST-SELLING MEDICINES
    // ========================================

    const bestSellingMedicines = Array.from(
        medicineSales.values()
    )
        .map((medicine) => ({
            ...medicine,
            revenue: roundMoney(medicine.revenue),
        }))
        .sort(
            (a, b) => b.quantitySold - a.quantitySold
        );

    // ========================================
    // 3. RETURN REPORT
    // ========================================

    return {
        salesCount: filteredSales.length,

        totalRevenue: roundMoney(totalRevenue),
        totalDiscounts: roundMoney(totalDiscounts),

        totalItemsSold,

        averageSaleValue: filteredSales.length
            ? roundMoney(totalRevenue / filteredSales.length)
            : 0,

        bestSellingMedicines,
    };
};