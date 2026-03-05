import React, { useState } from "react";
import styles from "./ResultsTable.module.css";

const PAGE_SIZE = 50;

export default function ResultsTable({ result, explanation, error, onFix, sql }) {
  const [page, setPage] = useState(0);

  if (error) {
    return (
      <div className={styles.error}>
        <div className={styles.errorHeader}>
          <span className={styles.errorIcon}>✕</span>
          <span>Query Error</span>
        </div>
        <pre className={styles.errorMessage}>{error}</pre>
        {onFix && sql && (
          <button className={styles.fixBtn} onClick={() => onFix(sql, error)}>
            ✨ Auto-fix with Claude
          </button>
        )}
      </div>
    );
  }

  if (explanation) {
    return (
      <div className={styles.explanation}>
        <div className={styles.expHeader}>
          <span className={styles.expIcon}>💡</span>
          <span>SQL Explanation</span>
        </div>
        <p className={styles.expText}>{explanation}</p>
      </div>
    );
  }

  if (!result) return null;

  if (!result.success) {
    return (
      <div className={styles.error}>
        <div className={styles.errorHeader}>
          <span className={styles.errorIcon}>✕</span>
          <span>Execution Error</span>
        </div>
        <pre className={styles.errorMessage}>{result.error}</pre>
        {onFix && sql && (
          <button className={styles.fixBtn} onClick={() => onFix(sql, result.error)}>
            ✨ Auto-fix with Claude
          </button>
        )}
      </div>
    );
  }

  if (result.message) {
    return (
      <div className={styles.success}>
        <span className={styles.successIcon}>✓</span>
        <span>{result.message}</span>
      </div>
    );
  }

  const { columns, rows, row_count } = result;
  const totalPages = Math.ceil(rows.length / PAGE_SIZE);
  const pageRows = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className={styles.container}>
      <div className={styles.resultHeader}>
        <span className={styles.rowCount}>{row_count} row{row_count !== 1 ? "s" : ""}</span>
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className={styles.pageBtn}
            >
              ←
            </button>
            <span className={styles.pageInfo}>
              {page + 1} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(page + 1)}
              className={styles.pageBtn}
            >
              →
            </button>
          </div>
        )}
      </div>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} className={styles.th}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? styles.even : styles.odd}>
                {row.map((cell, j) => (
                  <td key={j} className={styles.td}>
                    {cell === null ? (
                      <span className={styles.null}>NULL</span>
                    ) : typeof cell === "boolean" ? (
                      <span className={cell ? styles.true : styles.false}>
                        {String(cell)}
                      </span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
