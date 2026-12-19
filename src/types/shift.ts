export type Shift = {
  id: string;
  shiftType: "morning" | "evening";
  employeeName: string;
  startTime: string;
  endTime?: string;
  openingCash: number;
  cashSales: number;
  electronicSales: number;
  cashCustomerPayments: number;
  cashRefunds: number;
  nonCashCustomerPayments: number;
  closingCash?: number;
  expectedClosingCash?: number;
  cashDifference?: number;
  status: "open" | "closed";
};