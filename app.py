import os
import pymysql
import pymysql.cursors
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Izinkan cross-origin requests dari frontend

# =========================
# KONFIGURASI DATABASE
# =========================
DB_CONFIG = {
    'host':     os.getenv('DB_HOST', 'localhost'),
    'port':     int(os.getenv('DB_PORT', 3306)),
    'user':     os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'dwi_jaloka_db'),
    'charset':  'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor,
    'autocommit': True,
}

def get_db():
    """Membuka koneksi ke database MySQL."""
    return pymysql.connect(**DB_CONFIG)


# =========================
# HALAMAN UTAMA
# =========================
@app.route('/')
def home():
    return render_template('index.html')


# =========================
# API: REGISTER
# =========================
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    name     = data.get('name', '').strip()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not name or not email or not password:
        return jsonify({'message': 'Semua field wajib diisi!'}), 400

    if len(password) < 6:
        return jsonify({'message': 'Password minimal 6 karakter!'}), 400

    hashed = generate_password_hash(password)

    try:
        conn = get_db()
        with conn.cursor() as cur:
            # Cek apakah email sudah terdaftar
            cur.execute('SELECT id FROM users WHERE email = %s', (email,))
            if cur.fetchone():
                return jsonify({'message': 'Email sudah terdaftar!'}), 409

            cur.execute(
                'INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)',
                (name, email, hashed)
            )
        conn.close()
        return jsonify({'message': 'Registrasi berhasil! Silakan login.'}), 201

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# =========================
# API: LOGIN
# =========================
@app.route('/api/login', methods=['POST'])
def login():
    data     = request.get_json()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'message': 'Email dan password wajib diisi!'}), 400

    try:
        conn = get_db()
        with conn.cursor() as cur:
            cur.execute('SELECT * FROM users WHERE email = %s', (email,))
            user = cur.fetchone()
        conn.close()

        if not user or not check_password_hash(user['password_hash'], password):
            return jsonify({'message': 'Email atau password salah!'}), 401

        # Jangan kirim password_hash ke frontend
        user_data = {
            'id':    user['id'],
            'name':  user['name'],
            'email': user['email'],
        }
        return jsonify({'message': 'Login berhasil!', 'user': user_data}), 200

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# =========================
# API: ORDERS (Checkout)
# =========================
@app.route('/api/orders', methods=['POST'])
def create_order():
    data       = request.get_json()
    user_id    = data.get('user_id')
    total      = data.get('total_price')
    items      = data.get('items', [])

    if not user_id or not total or not items:
        return jsonify({'message': 'Data pesanan tidak lengkap!'}), 400

    try:
        conn = get_db()
        with conn.cursor() as cur:
            # Simpan pesanan
            cur.execute(
                'INSERT INTO orders (user_id, total_price) VALUES (%s, %s)',
                (user_id, total)
            )
            order_id = cur.lastrowid

            # Simpan setiap item pesanan
            for item in items:
                cur.execute(
                    'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (%s, %s, %s, %s, %s)',
                    (order_id, item['id'], item['name'], item['price'], item['quantity'])
                )
        conn.close()
        return jsonify({'message': 'Pesanan berhasil dibuat!', 'order_id': order_id}), 201

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# =========================
# API: GET ALL ORDERS (Admin)
# =========================
@app.route('/api/orders', methods=['GET'])
def get_orders():
    try:
        conn = get_db()
        with conn.cursor() as cur:
            # Ambil semua pesanan beserta info customer
            cur.execute('''
                SELECT o.id, o.total_price, o.date_ordered,
                       u.name AS customer_name, u.email AS customer_email
                FROM orders o
                JOIN users u ON o.user_id = u.id
                ORDER BY o.date_ordered DESC
            ''')
            orders = cur.fetchall()

            # Konversi date_ordered ke string agar bisa di-JSON
            for order in orders:
                order['date_ordered'] = str(order['date_ordered'])

            # Untuk setiap pesanan, ambil item-itemnya
            for order in orders:
                cur.execute(
                    'SELECT product_name, quantity, price FROM order_items WHERE order_id = %s',
                    (order['id'],)
                )
                order['items'] = cur.fetchall()

        conn.close()
        return jsonify(orders), 200

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# =========================
# API: DELETE ORDER (Admin)
# =========================
@app.route('/api/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    try:
        conn = get_db()
        with conn.cursor() as cur:
            cur.execute('DELETE FROM orders WHERE id = %s', (order_id,))
            affected = cur.rowcount
        conn.close()

        if affected == 0:
            return jsonify({'message': 'Pesanan tidak ditemukan!'}), 404

        return jsonify({'message': 'Pesanan berhasil dihapus!'}), 200

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# =========================
# API: CONTACT (Form Kontak)
# =========================
@app.route('/api/contact', methods=['POST'])
def contact():
    data    = request.get_json()
    name    = data.get('name', '').strip()
    email   = data.get('email', '').strip()
    phone   = data.get('phone', '').strip()
    message = data.get('message', '').strip()

    if not name or not email or not message:
        return jsonify({'message': 'Nama, email, dan pesan wajib diisi!'}), 400

    try:
        conn = get_db()
        with conn.cursor() as cur:
            cur.execute(
                'INSERT INTO contacts (name, email, phone, message) VALUES (%s, %s, %s, %s)',
                (name, email, phone, message)
            )
        conn.close()
        return jsonify({'message': 'Pesan Anda telah terkirim! Kami akan segera menghubungi Anda.'}), 201

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# =========================
# RUN
# =========================
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
