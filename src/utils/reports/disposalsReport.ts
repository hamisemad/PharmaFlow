import type {
    StockDisposal,
    DisposalReason,
} from "../../types/disposalTypes";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type DisposalReasonSummary = {
    reason: DisposalReason;
    count: number;
    quantity: number;
    totalCost: number;
};

export type MedicineDisposalSummary = {
    medicineId: string;
    medicineName: string;
    quantity: number;
    totalCost: number;
};

export type MonthlyDisposalSummary = {
    month: string;
    count: number;
    quantity: number;
    totalCost: number;
};

export type DisposalsReport = {
    disposalCount: number;

    totalUnitsDisposed: number;

    totalDisposalCost: number;

    disposalReasons: DisposalReasonSummary[];

    medicineDisposals: MedicineDisposalSummary[];

    monthlyDisposals: MonthlyDisposalSummary[];
};

// ============================================
// DISPOSAL CALCULATIONS
// ============================================

export const calculateDisposalsReport = (
    disposals: StockDisposal[],
    startDate?: string,
    endDate?: string
): DisposalsReport => {
    const filteredDisposals = disposals.filter((disposal) =>
        isWithinDateRange(
            disposal.createdAt,
            startDate,
            endDate
        )
    );

    let totalUnitsDisposed = 0;
    let totalDisposalCost = 0;

    const reasonMap = new Map<
        DisposalReason,
        DisposalReasonSummary
    >();

    const medicineMap = new Map<
        string,
        MedicineDisposalSummary
    >();

    const monthlyMap = new Map<
        string,
        MonthlyDisposalSummary
    >();

    // ========================================
    // 1. PROCESS DISPOSALS
    // ========================================

    filteredDisposals.forEach((disposal) => {
        const quantity = Number.isFinite(disposal.quantity)
            ? Math.max(0, disposal.quantity)
            : 0;

        const cost = Number.isFinite(disposal.totalCost)
            ? Math.max(0, disposal.totalCost)
            : 0;

        totalUnitsDisposed += quantity;
        totalDisposalCost += cost;

        const month = disposal.createdAt.slice(0, 7);

        // ====================================
        // 2. BREAKDOWN BY REASON
        // ====================================

        const existingReason = reasonMap.get(
            disposal.reason
        );

        if (existingReason) {
            existingReason.count++;
            existingReason.quantity += quantity;
            existingReason.totalCost += cost;
        } else {
            reasonMap.set(disposal.reason, {
                reason: disposal.reason,
                count: 1,
                quantity,
                totalCost: cost,
            });
        }

        // ====================================
        // 3. BREAKDOWN BY MEDICINE
        // ====================================

        const existingMedicine = medicineMap.get(
            disposal.medicineId
        );

        if (existingMedicine) {
            existingMedicine.quantity += quantity;
            existingMedicine.totalCost += cost;
        } else {
            medicineMap.set(disposal.medicineId, {
                medicineId: disposal.medicineId,
                medicineName: disposal.medicineName,
                quantity,
                totalCost: cost,
            });
        }

        // ====================================
        // 4. MONTHLY DISPOSALS
        // ====================================

        const existingMonth = monthlyMap.get(month);

        if (existingMonth) {
            existingMonth.count++;
            existingMonth.quantity += quantity;
            existingMonth.totalCost += cost;
        } else {
            monthlyMap.set(month, {
                month,
                count: 1,
                quantity,
                totalCost: cost,
            });
        }
    });

    // ========================================
    // 5. FORMAT REASON RESULTS
    // ========================================

    const disposalReasons = Array.from(
        reasonMap.values()
    )
        .map((item) => ({
            ...item,
            totalCost: roundMoney(item.totalCost),
        }))
        .sort(
            (a, b) => b.totalCost - a.totalCost
        );

    // ========================================
    // 6. FORMAT MEDICINE RESULTS
    // ========================================

    const medicineDisposals = Array.from(
        medicineMap.values()
    )
        .map((item) => ({
            ...item,
            totalCost: roundMoney(item.totalCost),
        }))
        .sort(
            (a, b) => b.totalCost - a.totalCost
        );

    // ========================================
    // 7. FORMAT MONTHLY RESULTS
    // ========================================

    const monthlyDisposals = Array.from(
        monthlyMap.values()
    )
        .map((item) => ({
            ...item,
            totalCost: roundMoney(item.totalCost),
        }))
        .sort(
            (a, b) => a.month.localeCompare(b.month)
        );

    // ========================================
    // 8. RETURN REPORT
    // ========================================

    return {
        disposalCount: filteredDisposals.length,

        totalUnitsDisposed,

        totalDisposalCost: roundMoney(totalDisposalCost),

        disposalReasons,

        medicineDisposals,

        monthlyDisposals,
    };
};