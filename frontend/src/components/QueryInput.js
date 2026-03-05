import React, { useState, useRef } from "react";
import styles from "./QueryInput.module.css";

export default function QueryInput({ onSubmit, onClear, loading, disabled }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim() && !loading) {
      onSubmit(value.trim());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleClear = () => {
    setValue("");
    onClear();
    textareaRef.current?.focus();
  };

  const examples = [
    "Show me the top 10 customers by total orders",
    "How many users signed up last month?",
    "Find all products with stock less than 5",
    "What's the average order value by region?",
  ];

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question in plain English... (Enter to submit, Shift+Enter for new line)"
          rows={3}
          disabled={disabled || loading}
        />
        <div className={styles.actions}>
          <div className={styles.examples}>
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                className={styles.example}
                onClick={() => setValue(ex)}
                disabled={loading}
              >
                {ex}
              </button>
            ))}
          </div>
          <div className={styles.buttons}>
            <button
              type="button"
              className={styles.clearBtn}
              onClick={handleClear}
              disabled={loading}
            >
              Clear History
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={!value.trim() || loading || disabled}
            >
              {loading ? (
                <span className={styles.spinner}>⟳</span>
              ) : (
                "Translate →"
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
