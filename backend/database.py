from sqlalchemy import create_engine, text, inspect
from sqlalchemy.exc import SQLAlchemyError
import pandas as pd


def build_connection_string(db_config: dict) -> str:
    db_type = db_config.get("type", "").lower()
    host = db_config.get("host", "localhost")
    port = db_config.get("port", "")
    name = db_config.get("name", "")
    user = db_config.get("user", "")
    password = db_config.get("password", "")

    if db_type == "postgresql":
        port = port or "5432"
        return f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{name}"
    elif db_type == "mysql":
        port = port or "3306"
        return f"mysql+pymysql://{user}:{password}@{host}:{port}/{name}"
    elif db_type == "sqlite":
        return f"sqlite:///{name}"
    elif db_type == "mssql":
        port = port or "1433"
        return f"mssql+pyodbc://{user}:{password}@{host}:{port}/{name}?driver=ODBC+Driver+17+for+SQL+Server"
    else:
        raise ValueError(f"Unsupported database type: {db_type}")


def get_schema(db_config: dict) -> dict:
    conn_str = build_connection_string(db_config)
    engine = create_engine(conn_str)
    inspector = inspect(engine)
    schema = {}

    for table_name in inspector.get_table_names():
        columns = inspector.get_columns(table_name)
        schema[table_name] = [
            {"name": col["name"], "type": str(col["type"])}
            for col in columns
        ]

    engine.dispose()
    return schema


def execute_query(db_config: dict, sql: str) -> dict:
    conn_str = build_connection_string(db_config)
    engine = create_engine(conn_str)

    try:
        with engine.connect() as conn:
            result = conn.execute(text(sql))
            if result.returns_rows:
                df = pd.DataFrame(result.fetchall(), columns=result.keys())
                return {
                    "success": True,
                    "columns": list(df.columns),
                    "rows": df.values.tolist(),
                    "row_count": len(df),
                }
            else:
                conn.commit()
                return {
                    "success": True,
                    "columns": [],
                    "rows": [],
                    "row_count": result.rowcount,
                    "message": f"{result.rowcount} row(s) affected",
                }
    except SQLAlchemyError as e:
        return {"success": False, "error": str(e)}
    finally:
        engine.dispose()


def test_connection(db_config: dict) -> dict:
    try:
        conn_str = build_connection_string(db_config)
        engine = create_engine(conn_str)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        engine.dispose()
        return {"success": True, "message": "Connection successful"}
    except Exception as e:
        return {"success": False, "error": str(e)}
