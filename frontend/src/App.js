import React, { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import styles from "./App.module.css";
import ConnectionForm from "./components/ConnectionForm";
import SchemaViewer from "./components/SchemaViewer";
import SQLDisplay from "./components/SQLDisplay";
import ResultsTable from "./components/ResultsTable";
import QueryInput from "./components/QueryInput";
import {
  translateQuery,
  executeQuery,
  explainQuery,
  fixQuery,
  clearHistory,
} from "./api";

export default function App() {
  const [sessionId] = useState(() => uuidv4());
  const [showConnect, setShowConnect] = useState(false);
  const [dbConfig, setDbConfig] = useState(null);
  const [schema, setSchema] = useState({});
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  const handleConnected = (config, schemaData) => {
    setDbConfig(config);
    setSchema(schemaData || {});
    setShowConnect(false);
  };

  const handleTranslate = async (question) => {
    setLoading(true);
    const id = uuidv4();
    setEntries((prev) => [
      ...prev,
      { id, question, sql: null, result: null, error: null, explanation: null, loading: true },
    ]);

    try {
      const res = await translateQuery(question, sessionId);
      if (res.success) {
        setEntries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, sql: res.sql, loading: false } : e))
        );
      } else {
        setEntries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, error: res.error, loading: false } : e))
        );
      }
    } catch (err) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === id ? { ...e, error: err.message, loading: false } : e
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async (sql, entryId) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, executing: true, result: null, explanation: null } : e))
    );
    try {
      const res = await executeQuery(sql, sessionId);
      setEntries((prev) =>
        prev.map((e) => (e.id === entryId ? { ...e, result: res, executing: false } : e))
      );
    } catch (err) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entryId
            ? { ...e, result: { success: false, error: err.message }, executing: false }
            : e
        )
      );
    }
  };

  const handleExplain = async (sql, entryId) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, explaining: true, explanation: null } : e))
    );
    try {
      const res = await explainQuery(sql, sessionId);
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entryId
            ? { ...e, explanation: res.explanation, explaining: false }
            : e
        )
      );
    } catch (err) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entryId ? { ...e, error: err.message, explaining: false } : e
        )
      );
    }
  };

  const handleFix = async (sql, error, entryId) => {
    try {
      const res = await fixQuery(sql, error, sessionId);
      if (res.success) {
        setEntries((prev) =>
          prev.map((e) => (e.id === entryId ? { ...e, sql: res.sql, result: null, error: null } : e))
        );
      }
    } catch (err) {
      console.error("Fix failed:", err);
    }
  };

  const handleClear = async () => {
    await clearHistory(sessionId);
    setEntries([]);
  };

  return (
    <div className={styles.app}>
      {/* Sidebar */}
      <div className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⬡</span>
          <span className={styles.logoText}>NL-SQL Explorer</span>
        </div>

        <div className={styles.dbStatus}>
          {dbConfig ? (
            <div className={styles.connected}>
              <span className={styles.dot} />
              <div>
                <div className={styles.connLabel}>Connected</div>
                <div className={styles.connDetail}>
                  {dbConfig.type}
                  {dbConfig.name ? ` · ${dbConfig.name}` : ""}
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.notConnected}>No database connected</div>
          )}
          <button
            className={styles.connectBtn}
            onClick={() => setShowConnect(true)}
          >
            {dbConfig ? "Reconnect" : "Connect DB"}
          </button>
        </div>

        <div className={styles.schemaArea}>
          <SchemaViewer schema={schema} />
        </div>

        <div className={styles.sidebarFooter}>
          <p>Powered by Claude AI</p>
          <p>{entries.length} quer{entries.length !== 1 ? "ies" : "y"} this session</p>
        </div>
      </div>

      {/* Main content */}
      <div className={styles.main}>
        <div className={styles.scrollArea}>
          {entries.length === 0 ? (
            <div className={styles.welcome}>
              <div className={styles.welcomeIcon}>⬡</div>
              <h1>Natural Language SQL Explorer</h1>
              <p>
                Ask questions in plain English and get SQL queries powered by Claude AI.
                {!dbConfig && " Connect a database to run queries and explore your data."}
              </p>
            </div>
          ) : (
            <div className={styles.entries}>
              {entries.map((entry) => (
                <div key={entry.id} className={styles.entry}>
                  {entry.loading ? (
                    <div className={styles.translating}>
                      <span className={styles.spinner}>⟳</span>
                      Translating: <em>"{entry.question}"</em>
                    </div>
                  ) : entry.sql ? (
                    <>
                      <SQLDisplay
                        sql={entry.sql}
                        question={entry.question}
                        onExecute={(sql) => handleExecute(sql, entry.id)}
                        onExplain={(sql) => handleExplain(sql, entry.id)}
                        onFix={(sql, err) => handleFix(sql, err, entry.id)}
                        executing={entry.executing}
                        explaining={entry.explaining}
                      />
                      {(entry.result || entry.explanation) && (
                        <ResultsTable
                          result={entry.result}
                          explanation={entry.explanation}
                          sql={entry.sql}
                          onFix={(sql, err) => handleFix(sql, err, entry.id)}
                        />
                      )}
                    </>
                  ) : (
                    <div className={styles.entryError}>
                      <span>✕ Error translating: "{entry.question}"</span>
                      <span className={styles.errMsg}>{entry.error}</span>
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <QueryInput
          onSubmit={handleTranslate}
          onClear={handleClear}
          loading={loading}
          disabled={false}
        />
      </div>

      {showConnect && (
        <ConnectionForm
          sessionId={sessionId}
          onConnected={handleConnected}
          onClose={() => setShowConnect(false)}
        />
      )}
    </div>
  );
}
