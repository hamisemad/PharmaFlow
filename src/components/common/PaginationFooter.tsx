import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageProvider";

type PaginationFooterProps = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

function PaginationFooter({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions = [25, 50, 100],
  onPageChange,
  onPageSizeChange,
}: PaginationFooterProps) {
  const { t, language } = useLanguage();
  const isRtl =
    language === "ar" ||
    (typeof document !== "undefined" && document.documentElement.dir === "rtl");

  if (totalItems === 0) return null;

  const startRow = (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(totalItems, currentPage * pageSize);

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-600 sm:flex-row sm:px-5 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          {startRow}–{endRow} {t("of")} {totalItems}
        </span>

        <label className="inline-flex items-center gap-1.5">
          <span>{t("Rows")}:</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-[#5EE9B5]"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          aria-label={t("Previous page")}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-[#5EE9B5] dark:hover:text-[#5EE9B5]"
        >
          <PrevIcon size={14} />
          <span>{t("Prev")}</span>
        </button>

        <span className="px-2 font-medium text-slate-700 dark:text-slate-200">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          aria-label={t("Next page")}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-[#5EE9B5] dark:hover:text-[#5EE9B5]"
        >
          <span>{t("Next")}</span>
          <NextIcon size={14} />
        </button>
      </div>
    </div>
  );
}

export default PaginationFooter;