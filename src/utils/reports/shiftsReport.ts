import type { Shift } from "../../types/shift";

import {
    roundMoney,
    isWithinDateRange,
} from "./shared";

// ============================================
// TYPES
// ============================================

export type ShiftTypeSummary = {
    shiftType: "morning" | "evening";

    shiftCount: number;
    closedShiftCount: number;
    openShiftCount: number;

    cashSales: number;
    averageSalesPerShift: number;

    customerPayments: number;
    averageCustomerPaymentsPerShift: number;

    cashRefunds: number;

    cashDifference: number;
    averageCashDifference: number;
};

export type EmployeeShiftSummary = {
    employeeName: string;
    shiftCount: number;
    cashSales: number;
    customerPayments: number;
    cashRefunds: number;
    cashDifference: number;
};

export type ShiftsReport = {
    totalShifts: number;

    openShifts: number;
    closedShifts: number;

    totalOpeningCash: number;
    totalExpectedClosingCash: number;
    totalActualClosingCash: number;

    totalCashSales: number;
    totalCustomerPayments: number;
    totalCashRefunds: number;

    totalCashDifference: number;

    morningShift: ShiftTypeSummary;
    eveningShift: ShiftTypeSummary;

    employeePerformance: EmployeeShiftSummary[];
};

// ============================================
// SHIFT REPORT CALCULATIONS
// ============================================

export const calculateShiftsReport = (
    shifts: Shift[],
    startDate?: string,
    endDate?: string
): ShiftsReport => {
    const filteredShifts = shifts.filter((shift) =>
        isWithinDateRange(
            shift.startTime,
            startDate,
            endDate
        )
    );

    let totalOpeningCash = 0;
    let totalExpectedClosingCash = 0;
    let totalActualClosingCash = 0;

    let totalCashSales = 0;
    let totalCustomerPayments = 0;
    let totalCashRefunds = 0;

    let totalCashDifference = 0;

    let openShifts = 0;
    let closedShifts = 0;

    // ========================================
    // EMPTY SHIFT TYPE SUMMARY
    // ========================================

    const createEmptyTypeSummary = (
        shiftType: "morning" | "evening"
    ): ShiftTypeSummary => ({
        shiftType,

        shiftCount: 0,
        closedShiftCount: 0,
        openShiftCount: 0,

        cashSales: 0,
        averageSalesPerShift: 0,

        customerPayments: 0,
        averageCustomerPaymentsPerShift: 0,

        cashRefunds: 0,

        cashDifference: 0,
        averageCashDifference: 0,
    });

    const morningShift = createEmptyTypeSummary("morning");
    const eveningShift = createEmptyTypeSummary("evening");

    // These values are used to calculate averages
    // using completed shifts only.

    const closedShiftSales = {
        morning: 0,
        evening: 0,
    };

    const closedShiftCustomerPayments = {
        morning: 0,
        evening: 0,
    };

    const employeeMap = new Map<
        string,
        EmployeeShiftSummary
    >();

    // ========================================
    // 1. PROCESS SHIFTS
    // ========================================

    filteredShifts.forEach((shift) => {
        totalOpeningCash += shift.openingCash;

        totalCashSales += shift.cashSales;
        totalCustomerPayments += shift.cashCustomerPayments;
        totalCashRefunds += shift.cashRefunds;

        if (shift.status === "open") {
            openShifts++;
        } else {
            closedShifts++;

            totalExpectedClosingCash +=
                shift.expectedClosingCash ?? 0;

            totalActualClosingCash +=
                shift.closingCash ?? 0;

            totalCashDifference +=
                shift.cashDifference ?? 0;
        }

        // ====================================
        // 2. SHIFT TYPE SUMMARY
        // ====================================

        const typeSummary =
            shift.shiftType === "morning"
                ? morningShift
                : eveningShift;

        typeSummary.shiftCount++;

        typeSummary.cashSales += shift.cashSales;

        typeSummary.customerPayments +=
            shift.cashCustomerPayments;

        typeSummary.cashRefunds += shift.cashRefunds;

        if (shift.status === "open") {
            typeSummary.openShiftCount++;
        } else {
            typeSummary.closedShiftCount++;

            typeSummary.cashDifference +=
                shift.cashDifference ?? 0;

            // Only completed shifts contribute
            // to average performance calculations.

            if (shift.shiftType === "morning") {
                closedShiftSales.morning += shift.cashSales;

                closedShiftCustomerPayments.morning +=
                    shift.cashCustomerPayments;
            } else {
                closedShiftSales.evening += shift.cashSales;

                closedShiftCustomerPayments.evening +=
                    shift.cashCustomerPayments;
            }
        }

        // ====================================
        // 3. EMPLOYEE PERFORMANCE
        // ====================================

        const existingEmployee = employeeMap.get(
            shift.employeeName
        );

        if (existingEmployee) {
            existingEmployee.shiftCount++;

            existingEmployee.cashSales += shift.cashSales;

            existingEmployee.customerPayments +=
                shift.cashCustomerPayments;

            existingEmployee.cashRefunds += shift.cashRefunds;

            if (shift.status === "closed") {
                existingEmployee.cashDifference +=
                    shift.cashDifference ?? 0;
            }
        } else {
            employeeMap.set(shift.employeeName, {
                employeeName: shift.employeeName,
                shiftCount: 1,
                cashSales: shift.cashSales,
                customerPayments: shift.cashCustomerPayments,
                cashRefunds: shift.cashRefunds,

                cashDifference:
                    shift.status === "closed"
                        ? shift.cashDifference ?? 0
                        : 0,
            });
        }
    });

    // ========================================
    // 4. CALCULATE SHIFT TYPE AVERAGES
    // ========================================

    const formatTypeSummary = (
        summary: ShiftTypeSummary,
        completedSales: number,
        completedCustomerPayments: number
    ): ShiftTypeSummary => ({
        ...summary,

        cashSales: roundMoney(summary.cashSales),

        averageSalesPerShift: roundMoney(
            summary.closedShiftCount > 0
                ? completedSales / summary.closedShiftCount
                : 0
        ),

        customerPayments: roundMoney(
            summary.customerPayments
        ),

        averageCustomerPaymentsPerShift: roundMoney(
            summary.closedShiftCount > 0
                ? completedCustomerPayments / summary.closedShiftCount
                : 0
        ),

        cashRefunds: roundMoney(summary.cashRefunds),

        cashDifference: roundMoney(summary.cashDifference),

        averageCashDifference: roundMoney(
            summary.closedShiftCount > 0
                ? summary.cashDifference / summary.closedShiftCount
                : 0
        ),
    });

    // ========================================
    // 5. FORMAT EMPLOYEE PERFORMANCE
    // ========================================

    const employeePerformance = Array.from(
        employeeMap.values()
    )
        .map((employee) => ({
            ...employee,

            cashSales: roundMoney(employee.cashSales),

            customerPayments: roundMoney(
                employee.customerPayments
            ),

            cashRefunds: roundMoney(employee.cashRefunds),

            cashDifference: roundMoney(
                employee.cashDifference
            ),
        }))
        .sort(
            (a, b) => b.cashSales - a.cashSales
        );

    // ========================================
    // 6. RETURN REPORT
    // ========================================

    return {
        totalShifts: filteredShifts.length,

        openShifts,
        closedShifts,

        totalOpeningCash: roundMoney(totalOpeningCash),

        totalExpectedClosingCash: roundMoney(
            totalExpectedClosingCash
        ),

        totalActualClosingCash: roundMoney(
            totalActualClosingCash
        ),

        totalCashSales: roundMoney(totalCashSales),

        totalCustomerPayments: roundMoney(
            totalCustomerPayments
        ),

        totalCashRefunds: roundMoney(totalCashRefunds),

        totalCashDifference: roundMoney(
            totalCashDifference
        ),

        morningShift: formatTypeSummary(
            morningShift,
            closedShiftSales.morning,
            closedShiftCustomerPayments.morning
        ),

        eveningShift: formatTypeSummary(
            eveningShift,
            closedShiftSales.evening,
            closedShiftCustomerPayments.evening
        ),

        employeePerformance,
    };
};