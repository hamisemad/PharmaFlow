// ============================================
// CURRENCY HELPERS
// ============================================

export const roundMoney = (amount: number): number =>
    Number(amount.toFixed(2));

export const toCents = (amount: number): number =>
    Math.round(amount * 100);

export const fromCents = (cents: number): number =>
    cents / 100;

// ============================================
// DATE HELPERS
// ============================================

export const getLocalDateString = (): string => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export const isValidDateOnly = (date: string): boolean => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (!match) return false;

    const [, year, month, day] = match;

    const parsedDate = new Date(
        Date.UTC(Number(year), Number(month) - 1, Number(day))
    );

    return (
        parsedDate.getUTCFullYear() === Number(year) &&
        parsedDate.getUTCMonth() === Number(month) - 1 &&
        parsedDate.getUTCDate() === Number(day)
    );
};

export const addDaysToDate = (
    date: string,
    days: number
): string => {
    const [year, month, day] = date.split("-").map(Number);

    const result = new Date(
        Date.UTC(year, month - 1, day + days)
    );

    return [
        result.getUTCFullYear(),
        String(result.getUTCMonth() + 1).padStart(2, "0"),
        String(result.getUTCDate()).padStart(2, "0"),
    ].join("-");
};

// ============================================
// DATE RANGE FILTER
// ============================================

export const isWithinDateRange = (
    date: string,
    startDate?: string,
    endDate?: string
): boolean => {
    if (!date || !isValidDateOnly(date.slice(0, 10))) {
        return false;
    }

    if (startDate && !isValidDateOnly(startDate)) {
        return false;
    }

    if (endDate && !isValidDateOnly(endDate)) {
        return false;
    }

    const dateOnly = date.slice(0, 10);

    if (startDate && dateOnly < startDate) return false;
    if (endDate && dateOnly > endDate) return false;

    return true;
};