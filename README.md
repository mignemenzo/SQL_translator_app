# NL-SQL Explorer

A Natural Language to SQL translator powered by Claude AI. Ask questions in plain English and get accurate SQL queries instantly.

![NL-SQL Explorer](https://img.shields.io/badge/Powered%20by-Claude%20AI-orange)
![Python](https://img.shields.io/badge/Backend-Flask-blue)
![React](https://img.shields.io/badge/Frontend-React-61dafb)

## Features

- **Natural Language Translation** — Convert plain English questions to SQL using Claude
- **Multi-turn Conversations** — Follow-up questions use conversation context
- **Database Connection** — Connect to PostgreSQL, MySQL, SQLite, or MSSQL
- **Schema Explorer** — Browse your database tables and columns in the sidebar
- **Live Query Execution** — Run generated SQL directly against your database
- **SQL Editor** — Edit generated queries before running
- **Auto-Fix** — Let Claude automatically fix SQL errors
- **SQL Explanation** — Get plain-English explanations of any query
- **Syntax Highlighting** — Color-coded SQL display

## Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### 1. Clone and set up environment

```bash
git clone https://github.com/mignemenzo/SQL_translator_app.git
cd SQL_translator_app
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### 2. Start the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The API server starts at `http://localhost:5000`.

### 3. Start the frontend

```bash
cd frontend
npm install
npm start
```

The app opens at `http://localhost:3000`.

## Usage

1. **Connect a database** (optional) — Click "Connect DB" in the sidebar and enter your connection details. Without a connection, you can still translate queries using the schema description.

2. **Ask a question** — Type your question in the input box at the bottom:
   - *"Show me the top 10 customers by revenue"*
   - *"How many orders were placed last week?"*
   - *"Find products with less than 10 units in stock"*

3. **Run the query** — Click ▶ Run to execute against your database.

4. **Iterate** — Ask follow-up questions naturally; the conversation history is maintained.

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/connect` | POST | Connect to database and load schema |
| `/api/schema` | GET | Get current schema |
| `/api/translate` | POST | Translate NL question to SQL |
| `/api/execute` | POST | Execute a SQL query |
| `/api/explain` | POST | Explain a SQL query in plain English |
| `/api/fix` | POST | Auto-fix a failing SQL query |
| `/api/clear-history` | POST | Clear conversation history |

## Project Structure

```
SQL_translator_app/
├── .env.example          # Environment variable template
├── .gitignore
├── README.md
├── backend/
│   ├── app.py            # Flask API server
│   ├── config.py         # Configuration
│   ├── database.py       # DB connection & query execution
│   ├── translator.py     # Claude AI integration
│   └── requirements.txt
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js        # Main app component
        ├── App.module.css
        ├── api.js        # API client
        ├── index.js
        ├── index.css
        └── components/
            ├── ConnectionForm.js    # DB connection modal
            ├── QueryInput.js        # Question input
            ├── SQLDisplay.js        # SQL with syntax highlight
            ├── ResultsTable.js      # Query results / errors
            └── SchemaViewer.js      # DB schema sidebar
```

## Supported Databases

| Database | Driver |
|----------|--------|
| PostgreSQL | psycopg2 |
| MySQL | pymysql |
| SQLite | built-in |
| Microsoft SQL Server | pyodbc |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key | required |
| `PORT` | Backend server port | `5000` |
| `FLASK_DEBUG` | Enable Flask debug mode | `0` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3000` |

## License

MIT
