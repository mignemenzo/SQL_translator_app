import React, { useState } from "react";
import styles from "./SchemaViewer.module.css";

export default function SchemaViewer({ schema }) {
  const [expanded, setExpanded] = useState({});

  const toggleTable = (table) => {
    setExpanded((prev) => ({ ...prev, [table]: !prev[table] }));
  };

  const tables = Object.entries(schema);

  if (tables.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No schema loaded. Connect to a database to see tables.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.title}>
        <span>Schema</span>
        <span className={styles.count}>{tables.length} tables</span>
      </div>
      <div className={styles.tables}>
        {tables.map(([table, columns]) => (
          <div key={table} className={styles.table}>
            <button
              className={styles.tableHeader}
              onClick={() => toggleTable(table)}
            >
              <span className={styles.tableIcon}>⬡</span>
              <span className={styles.tableName}>{table}</span>
              <span className={styles.colCount}>{columns.length}</span>
              <span className={styles.arrow}>{expanded[table] ? "▲" : "▼"}</span>
            </button>
            {expanded[table] && (
              <div className={styles.columns}>
                {columns.map((col) => (
                  <div key={col.name} className={styles.column}>
                    <span className={styles.colName}>{col.name}</span>
                    <span className={styles.colType}>{col.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
