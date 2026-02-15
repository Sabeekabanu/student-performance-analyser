import mysql.connector
from mysql.connector import pooling

connection_pool = None

def initialize_pool():
    global connection_pool
    connection_pool = pooling.MySQLConnectionPool(
        pool_name="college_pool",
        pool_size=5,
        host="localhost",
        user="root",          # 🔴 your MySQL username
        password="Root@MySql123",          # 🔴 your MySQL password
        database="college_analyzer"
    )

def test_connection():
    conn = connection_pool.get_connection()
    if conn.is_connected():
        print("✅ MySQL connection successful")
    conn.close()

def execute_query(query, params=None, fetch=False):
    conn = connection_pool.get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute(query, params)

    if fetch:
        result = cursor.fetchall()
    else:
        conn.commit()
        result = cursor.lastrowid

    cursor.close()
    conn.close()
    return result
