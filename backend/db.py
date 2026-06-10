import pyodbc

SERVER = r".\SQLEXPRESS"
DATABASE = "MIC_DWH"

CONNECTION_STRING = f"""
DRIVER={{ODBC Driver 17 for SQL Server}};
SERVER={SERVER};
DATABASE={DATABASE};
Trusted_Connection=yes;
"""

def get_connection():

    conn = pyodbc.connect(CONNECTION_STRING)

    return conn