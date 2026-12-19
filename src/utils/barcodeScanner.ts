export interface ParsedScanPayload {
  raw: string;
  barcode: string;
  expiryDate?: string; // YYYY-MM-DD when GS1 (17) is present
  lotNumber?: string; // GS1 (10) when present
  isRapidScan: boolean;
}

function parseGs1Expiry(yymmdd: string): string | undefined {
  if (!/^\d{6}$/.test(yymmdd)) return undefined;

  const yy = Number(yymmdd.slice(0, 2));
  const mm = yymmdd.slice(2, 4);
  const dd = yymmdd.slice(4, 6);
  const yyyy = yy >= 70 ? 1900 + yy : 2000 + yy;
  const day = dd === "00" ? "01" : dd; // GS1 sometimes uses 00 for end-of-month

  return `${yyyy}-${mm}-${day}`;
}

/**
 * Normalizes 1D barcodes (EAN-13, UPC-A, Code 128) and GS1-128 / DataMatrix
 * application identifiers: (01) GTIN, (17) Expiry YYMMDD, (10) Lot/Batch.
 */
export function parsePharmacyBarcode(
  rawInput: string,
  isRapidScan = false
): ParsedScanPayload {
  const cleaned = rawInput.replace(/[\u0000-\u001F\u007F]/g, "").trim();

  if (!cleaned) {
    return { raw: rawInput, barcode: "", isRapidScan };
  }

  let barcode = cleaned;
  let expiryDate: string | undefined;
  let lotNumber: string | undefined;

  // GS1 format with parentheses, e.g. (01)06223001234567(17)270831(10)LOT12
  if (
    cleaned.includes("(01)") ||
    cleaned.includes("(17)") ||
    cleaned.includes("(10)")
  ) {
    const gtinMatch = cleaned.match(/\(01\)(\d{8,14})/);
    if (gtinMatch?.[1]) {
      // Strip leading zero on 14-digit GTIN when matching 13-digit EAN/NDC barcodes
      barcode =
        gtinMatch[1].length === 14 && gtinMatch[1].startsWith("0")
          ? gtinMatch[1].slice(1)
          : gtinMatch[1];
    }

    const expMatch = cleaned.match(/\(17\)(\d{6})/);
    if (expMatch?.[1]) {
      expiryDate = parseGs1Expiry(expMatch[1]);
    }

    const lotMatch = cleaned.match(/\(10\)([^\(\s]+)/);
    if (lotMatch?.[1]) {
      lotNumber = lotMatch[1].trim();
    }
  } else if (cleaned.startsWith("01") && cleaned.length >= 16) {
    // Raw FNC1 / unparenthesized GS1 starting with AI 01 (14-digit GTIN)
    const gtin14 = cleaned.slice(2, 16);
    if (/^\d{14}$/.test(gtin14)) {
      barcode = gtin14.startsWith("0") ? gtin14.slice(1) : gtin14;
      const rest = cleaned.slice(16);
      const expMatch = rest.match(/^17(\d{6})/);
      if (expMatch?.[1]) {
        expiryDate = parseGs1Expiry(expMatch[1]);
      }
    }
  }

  return {
    raw: rawInput,
    barcode,
    expiryDate,
    lotNumber,
    isRapidScan,
  };
}