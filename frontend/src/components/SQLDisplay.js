import React, { useState } from "react";
import styles from "./SQLDisplay.module.css";

function highlightSQL(sql) {
  const keywords = [
    "SELECT", "FROM", "WHERE", "JOIN", "LEFT", "RIGHT", "INNER", "OUTER",
    "FULL", "CROSS", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT",
    "OFFSET", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
    "CREATE", "TABLE", "DROP", "ALTER", "ADD", "COLUMN", "INDEX",
    "DISTINCT", "AS", "AND", "OR", "NOT", "IN", "EXISTS", "BETWEEN",
    "LIKE", "IS", "NULL", "COUNT", "SUM", "AVG", "MIN", "MAX",
    "CASE", "WHEN", "THEN", "ELSE", "END", "UNION", "ALL", "WITH",
    "ASC", "DESC", "PRIMARY", "KEY", "FOREIGN", "REFERENCES", "UNIQUE",
  ];
  const pattern = new RegExp(`\\b(${keywords.join("|")})\\b`, "gi");
  return sql.replace(pattern, (match) => `<span class="kw">${match.toUpperCase()}</span>`);
}

export default function SQLDisplay({ sql, question, onExecute, onExplain, onFix, executing, explaining }) {
  const [copied, setCopied] = useState(false);
  const [edited, setEdited] = useState(sql);
  const [isEditing, setIsEditing] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(isEditing ? edited : sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEdit = () => {
    setEdited(sql);
    setIsEditing(true);
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const currentSQL = isEditing ? edited : sql;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.questionLabel}>
          <span className={styles.icon}>?</span>
          <span className={styles.question}>{question}</span>
        </div>
        <div className={styles.actions}>
          {!isEditing ? (
            <button className={styles.action} onClick={handleEdit} title="Edit SQL">
              ✏️ Edit
            </button>
          ) : (
            <button className={styles.action} onClick={handleSave} title="Save edits">
              ✓ Done
            </button>
          )}
          <button className={styles.action} onClick={handleCopy} title="Copy SQL">
            {copied ? "✓ Copied" : "⎘ Copy"}
          </button>
          <button
            className={styles.action}
            onClick={() => onExplain(currentSQL)}
            disabled={explaining}
            title="Explain this SQL"
          >
            {explaining ? "..." : "? Explain"}
          </button>
          <button
            className={`${styles.action} ${styles.run}`}
            onClick={() => onExecute(currentSQL)}
            disabled={executing}
            title="Run query"
          >
            {executing ? "Running..." : "▶ Run"}
          </button>
        </div>
      </div>

      <div className={styles.sqlWrapper}>
        {isEditing ? (
          <textarea
            className={styles.editor}
            value={edited}
            onChange={(e) => setEdited(e.target.value)}
            rows={Math.max(3, edited.split("\n").length + 1)}
            spellCheck={false}
          />
        ) : (
          <pre
            className={styles.sql}
            dangerouslySetInnerHTML={{ __html: highlightSQL(sql) }}
          />
        )}
      </div>
    </div>
  );
}
