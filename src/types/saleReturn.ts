
export type ReturnDisposition = "restock" | "dispose";

export type ReturnBatchAllocation = {
    batchId: string;
    expiryDate: string;

    // All quantities are stored in base units
    restockedQuantity: number;
    disposedQuantity: number;
};

export type SaleReturnItem = {
    // Identifies the exact item in the original sale
    saleItemIndex: number;

    medicineId: string;
    medicineName: string;

    sellingUnit: "package" | "base";
    unitLabel: string;

    // Quantity expressed in the original selling unit
    quantity: number;

    // Equivalent quantity expressed in base units
    baseQuantity: number;

    unitPrice: number;
    refundAmount: number;

    // How the returned quantity was handled
    batchAllocations: ReturnBatchAllocation[];
};

export type SaleReturn = {
    id: string;
    returnNumber: string;

    saleId: string;
    invoiceNumber: string;

    customerId: string | null;
    customerName: string | null;

    items: SaleReturnItem[];

    // Total value of returned products
    totalRefund: number;

    // Financial breakdown
    debtCreditAmount: number;
    cashRefundAmount: number;

    // Shift information
    shiftId: string;
    employeeName: string;

    reason: string;
    createdAt: string;
};
