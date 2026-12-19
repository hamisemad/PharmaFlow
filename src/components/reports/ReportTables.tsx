import { useEffect, useMemo, useState } from "react";
import { T, useLanguage } from "../../i18n/LanguageProvider";
import PaginationFooter from "../common/PaginationFooter";
import {
    formatColumnName,
    formatTableValue,
    type DataRecord,
    type ReportTableData,
} from "../../utils/reports/pageHelpers";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

type ReportTablesProps = {
    tables: ReportTableData[];
};

function getRowKey(row: DataRecord, index: number): string {
    const idCandidate =
        row.id ??
        row.medicineId ??
        row.customerId ??
        row.supplierId ??
        row.month ??
        row.shiftType;

    if (typeof idCandidate === "string" || typeof idCandidate === "number") {
        return `${String(idCandidate)}-${index}`;
    }

    return String(index);
}

function ReportTable({
    title,
    rows,
}: ReportTableData) {
    const { t } = useLanguage();
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(1);

    const totalItems = rows.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    useEffect(() => {
        setCurrentPage(1);
    }, [title, totalItems, pageSize]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedRows = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return rows.slice(startIndex, startIndex + pageSize);
    }, [rows, currentPage, pageSize]);

    if (rows.length === 0) {
        return null;
    }

    const columns = Object.keys(rows[0]);

    const renderCellValue = (column: string, rawValue: unknown) => {
        const formatted = formatTableValue(column, rawValue);

        if (typeof rawValue === "string" || typeof rawValue === "boolean") {
            return t(formatted);
        }

        return formatted;
    };

    return (
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    <T text={title} />
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                    {rows.length.toLocaleString("en-EG")}{" "}
                    <T text="records" />
                </p>
            </div>

            <div className="max-h-136 w-full overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden">
                <table className="w-full border-collapse text-start text-sm">
                    <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/95">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column}
                                    className="whitespace-nowrap px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                                >
                                    <T text={formatColumnName(column)} />
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {paginatedRows.map((row, index) => {
                            const absoluteIndex = (currentPage - 1) * pageSize + index;

                            return (
                                <tr
                                    key={getRowKey(row, absoluteIndex)}
                                    className="transition-colors hover:bg-slate-50 dark:hover:bg-[#192642]"
                                >
                                    {columns.map((column) => (
                                        <td
                                            key={column}
                                            className="whitespace-nowrap px-5 py-3.5 text-start text-slate-700 dark:text-slate-300"
                                        >
                                            {renderCellValue(column, row[column])}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <PaginationFooter
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
            />
        </section>
    );
}

export default function ReportTables({
    tables,
}: ReportTablesProps) {
    if (tables.length === 0) {
        return null;
    }

    return (
        <div className="space-y-6">
            {tables.map((table) => (
                <ReportTable
                    key={table.title}
                    title={table.title}
                    rows={table.rows}
                />
            ))}
        </div>
    );
}