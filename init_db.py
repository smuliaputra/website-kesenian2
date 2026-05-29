import os
import pymysql
import pymysql.cursors
from dotenv import load_dotenv

# Load environmental variables
load_dotenv()

db_host = os.getenv("DB_HOST", "localhost")
db_port = int(os.getenv("DB_PORT", 3306))
db_user = os.getenv("DB_USER", "root")
db_password = os.getenv("DB_PASSWORD", "")
db_name = os.getenv("DB_NAME", "dwi_jaloka_db")

print(f"Connecting to MySQL server at {db_host}:{db_port} as user '{db_user}'...")

# DDL statements untuk semua tabel
TABLE_SQLS = [
    """CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",

    """CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        total_price BIGINT NOT NULL,
        date_ordered TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",

    """CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        product_name VARCHAR(150) NOT NULL,
        price BIGINT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",

    """CREATE TABLE IF NOT EXISTS contacts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        phone VARCHAR(20),
        message TEXT NOT NULL,
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4""",
]

try:
    # Koneksi tanpa nama database untuk membuat database jika belum ada
    connection = pymysql.connect(
        host=db_host,
        port=db_port,
        user=db_user,
        password=db_password,
        autocommit=True,
        cursorclass=pymysql.cursors.DictCursor
    )

    with connection.cursor() as cursor:
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        print(f"Database '{db_name}' berhasil dibuat/diperiksa.")

    connection.select_db(db_name)

    with connection.cursor() as cursor:
        for sql in TABLE_SQLS:
            cursor.execute(sql)

        cursor.execute("SHOW TABLES")
        tables = [list(row.values())[0] for row in cursor.fetchall()]
        print("Tabel yang tersedia:")
        for t in tables:
            print(f"  - {t}")

    print(f"\n[OK] Database '{db_name}' siap digunakan!")
    print("     Sekarang jalankan: python app.py")

except pymysql.err.OperationalError as e:
    print(f"\n[ERROR] Gagal terhubung ke MySQL: {e}")
    print("\nPastikan:")
    print("  1. XAMPP sudah dijalankan dan MySQL sudah aktif")
    print("  2. Kredensial di file .env sudah benar")
    print("  3. Port 3306 tidak diblokir")
except Exception as e:
    print(f"\n[ERROR] {e}")
finally:
    if 'connection' in locals() and connection.open:
        connection.close()
