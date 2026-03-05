import React, { useState } from "react";
import { connectDatabase } from "../api";
import styles from "./ConnectionForm.module.css";

const DB_DEFAULTS = {
  postgresql: { host: "localhost", port: "5432" },
  mysql: { host: "localhost", port: "3306" },
  mssql: { host: "localhost", port: "1433" },
  sqlite: { host: "", port: "" },
};

export default function ConnectionForm({ sessionId, onConnected, onClose }) {
  const [dbType, setDbType] = useState("postgresql");
  const [form, setForm] = useState({
    host: "localhost",
    port: "5432",
    name: "",
    user: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTypeChange = (type) => {
    setDbType(type);
    setForm((prev) => ({ ...prev, ...DB_DEFAULTS[type] }));
    setError("");
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const dbConfig = { type: dbType, ...form };
      const result = await connectDatabase(dbConfig, sessionId);
      if (result.success) {
        onConnected(dbConfig, result.schema);
      } else {
        setError(result.error || "Connection failed");
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Connection failed");
    } finally {
      setLoading(false);
    }
  };

  const isSQLite = dbType === "sqlite";

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>Connect to Database</h2>
          <button className={styles.close} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.dbTypes}>
            {["postgresql", "mysql", "sqlite", "mssql"].map((type) => (
              <button
                key={type}
                type="button"
                className={`${styles.dbTypeBtn} ${dbType === type ? styles.active : ""}`}
                onClick={() => handleTypeChange(type)}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {isSQLite ? (
            <div className={styles.field}>
              <label>Database File Path</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="/path/to/database.db"
                required
              />
            </div>
          ) : (
            <>
              <div className={styles.row}>
                <div className={styles.field}>
                  <label>Host</label>
                  <input
                    name="host"
                    value={form.host}
                    onChange={handleChange}
                    placeholder="localhost"
                    required
                  />
                </div>
                <div className={`${styles.field} ${styles.narrow}`}>
                  <label>Port</label>
                  <input
                    name="port"
                    value={form.port}
                    onChange={handleChange}
                    placeholder="5432"
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label>Database Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="my_database"
                  required
                />
              </div>
              <div className={styles.field}>
                <label>Username</label>
                <input
                  name="user"
                  value={form.user}
                  onChange={handleChange}
                  placeholder="username"
                  required
                />
              </div>
              <div className={styles.field}>
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
              </div>
            </>
          )}

          {error && <div className={styles.error}>{error}</div>}

          <button type="submit" className={styles.submit} disabled={loading}>
            {loading ? "Connecting..." : "Connect"}
          </button>
        </form>
      </div>
    </div>
  );
}
