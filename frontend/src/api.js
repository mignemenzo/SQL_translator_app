import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export async function checkHealth() {
  const res = await api.get("/health");
  return res.data;
}

export async function connectDatabase(dbConfig, sessionId) {
  const res = await api.post("/api/connect", {
    db_config: dbConfig,
    session_id: sessionId,
  });
  return res.data;
}

export async function getSchema(sessionId) {
  const res = await api.get("/api/schema", { params: { session_id: sessionId } });
  return res.data;
}

export async function translateQuery(question, sessionId) {
  const res = await api.post("/api/translate", {
    question,
    session_id: sessionId,
  });
  return res.data;
}

export async function executeQuery(sql, sessionId, dbConfig = null) {
  const body = { sql, session_id: sessionId };
  if (dbConfig) body.db_config = dbConfig;
  const res = await api.post("/api/execute", body);
  return res.data;
}

export async function explainQuery(sql, sessionId) {
  const res = await api.post("/api/explain", { sql, session_id: sessionId });
  return res.data;
}

export async function fixQuery(sql, error, sessionId) {
  const res = await api.post("/api/fix", { sql, error, session_id: sessionId });
  return res.data;
}

export async function clearHistory(sessionId) {
  const res = await api.post("/api/clear-history", { session_id: sessionId });
  return res.data;
}
