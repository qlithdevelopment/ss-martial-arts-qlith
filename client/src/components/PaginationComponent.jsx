import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PaginationComponent = ({
  pagination,
  onPageChange,
  theme = "light",
}) => {
  if (!pagination || pagination.last_page <= 1) return null;

  const { current_page, last_page, total } = pagination;

  const isDark = theme === "dark";

  const maxVisiblePages = 3;
  const safeCurrentPage = Math.min(Math.max(1, current_page), last_page);

  let startPage = 1;
  let endPage = last_page;

  if (last_page > maxVisiblePages) {
    startPage = Math.max(1, safeCurrentPage - 1);
    endPage = startPage + maxVisiblePages - 1;

    if (endPage > last_page) {
      endPage = last_page;
      startPage = endPage - maxVisiblePages + 1;
    }
  }

  const visiblePages = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  );
  const showFirstPage = startPage > 1;
  const showStartEllipsis = startPage > 2;
  const showEndEllipsis = endPage < last_page - 1;
  const showLastPage = endPage < last_page;

  const getPageButtonClass = (isActive) =>
    `min-w-9 h-9 px-2.5 text-sm font-semibold rounded-xl border inline-flex items-center justify-center transition-all duration-150 ${
      isActive
        ? "bg-primary text-white border-primary shadow-sm shadow-primary/30"
        : isDark
        ? "border-gray-700 bg-gray-800/90 text-gray-200 hover:bg-gray-700 hover:border-primary/60 hover:text-primary"
        : "border-gray-200 bg-white text-gray-700 shadow-xs hover:bg-gray-50 hover:border-primary/50 hover:text-primary"
    }`;

  const navButtonClass = `h-9 px-3 text-sm font-medium rounded-xl border inline-flex items-center gap-1 transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${
    isDark
      ? "border-gray-700 bg-gray-800/90 text-gray-200 hover:bg-gray-700 hover:border-gray-600 disabled:hover:bg-gray-800/90 disabled:hover:border-gray-700"
      : "border-gray-200 bg-white text-gray-700 shadow-xs hover:bg-gray-50 hover:border-gray-300 disabled:shadow-none disabled:hover:bg-white disabled:hover:border-gray-200"
  }`;

  const ellipsisClass = `min-w-7 h-9 px-1 inline-flex items-center justify-center text-sm font-semibold select-none ${
    isDark ? "text-gray-500" : "text-gray-400"
  }`;

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mt-4">
      <p
        className={`text-sm ${
          isDark ? "text-gray-300" : "text-gray-600"
        }`}
      >
        Showing Page{" "}
        <span className="font-bold text-primary">{current_page}</span> of{" "}
        <span className="font-bold text-primary">{last_page}</span>
        <span
          className={`mx-2 ${
            isDark ? "text-gray-600" : "text-gray-300"
          }`}
        >
          |
        </span>
        Total Records:{" "}
        <span className="font-bold text-primary">{total}</span>
      </p>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
          className={navButtonClass}
        >
          <ChevronLeft size={15} />
          <span>Previous</span>
        </button>

        {showFirstPage && (
          <button
            type="button"
            aria-label="Page 1"
            onClick={() => onPageChange(1)}
            className={getPageButtonClass(false)}
          >
            1
          </button>
        )}

        {showStartEllipsis && (
          <span aria-hidden="true" className={ellipsisClass}>
            &hellip;
          </span>
        )}

        {visiblePages.map((page) => {
          const isActive = current_page === page;

          return (
            <button
              key={page}
              type="button"
              aria-label={`Page ${page}`}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onPageChange(page)}
              className={getPageButtonClass(isActive)}
            >
              {page}
            </button>
          );
        })}

        {showEndEllipsis && (
          <span aria-hidden="true" className={ellipsisClass}>
            &hellip;
          </span>
        )}

        {showLastPage && (
          <button
            type="button"
            aria-label={`Page ${last_page}`}
            onClick={() => onPageChange(last_page)}
            className={getPageButtonClass(false)}
          >
            {last_page}
          </button>
        )}

        <button
          type="button"
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          className={navButtonClass}
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </nav>
    </div>
  );
};

export default PaginationComponent;