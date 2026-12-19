import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLanguage } from "../../i18n/LanguageProvider";
import PaginationFooter from "./PaginationFooter";

type Column<T> = {
  key: keyof T;
  header: string;
  render?: (row: T) => ReactNode;
};

type TableProps<T> = {
  columns: Column<T>[];
  data: T[];
  getRowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  mobileCard?: (row: T) => ReactNode;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  maxBodyHeightClass?: string;
};

function Table<T>({
  columns,
  data,
  getRowKey,
  onRowClick,
  mobileCard,
  pageSizeOptions = [25, 50, 100],
  defaultPageSize = 25,
  maxBodyHeightClass = "max-h-[34rem]",
}: TableProps<T>) {
  const { t } = useLanguage();
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [totalItems, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return data.slice(startIndex, startIndex + pageSize);
  }, [data, currentPage, pageSize]);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white text-start dark:border-slate-800 dark:bg-slate-900">
      {mobileCard && (
        <div
          className={`${maxBodyHeightClass} overflow-y-auto overscroll-contain sm:hidden`}
        >
          {paginatedData.map((row) => (
            <div
              key={getRowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-slate-200 p-4 transition-colors last:border-b-0 hover:bg-slate-50 dark:border-[#64748b] dark:hover:bg-[#192642] ${
                onRowClick ? "cursor-pointer" : ""
              }`}
            >
              {mobileCard(row)}
            </div>
          ))}
        </div>
      )}

      <div className={mobileCard ? "hidden sm:block" : "block"}>
        <div
          className={`${maxBodyHeightClass} w-full overflow-auto overscroll-contain`}
        >
          <table className="w-full min-w-160 border-collapse text-start">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-900/95">
              <tr>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className="whitespace-nowrap px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5 sm:py-3.5 dark:text-slate-400"
                  >
                    {t(column.header)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paginatedData.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-slate-200 transition-colors last:border-b-0 hover:bg-slate-50 dark:border-[#64748b] dark:hover:bg-[#192642] ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      className="px-3 py-3.5 text-start text-sm text-slate-700 sm:px-5 sm:py-4 dark:text-slate-300"
                    >
                      <div className="min-w-0 wrap-break-word">
                        {column.render
                          ? column.render(row)
                          : String(row[column.key] ?? "—")}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PaginationFooter
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}

export default Table;