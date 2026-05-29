document.addEventListener('DOMContentLoaded', function() {

    // ======================================================= //
    // --- ELEMEN-ELEMEN DOM YANG SERING DIGUNAKAN --- //
    // ======================================================= //
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navbar = document.querySelector('.navbar');
    const productGrid = document.querySelector('.product-grid');
    const cartIcon = document.querySelector('.cart-icon');
    const cartModal = document.getElementById('cart-modal');
    const loginModal = document.getElementById('login-modal');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const loginForm = document.getElementById('login-form');
    const checkoutBtn = document.querySelector('.checkout-btn');
    const ctaButton = document.querySelector('.cta-button');
    const contactForm = document.getElementById('contact-form');

    // TAMBahan: Elemen untuk Modal Pengembang
    const developerModal = document.getElementById('developerModal');
    const modalAvatar = document.getElementById('modalAvatar');
    const modalName = document.getElementById('modalName');
    const modalRole = document.getElementById('modalRole');
    const modalBio = document.getElementById('modalBio');
    const modalDetailLink = document.getElementById('modalDetailLink');
    const closeModalBtn = document.querySelector('.close-modal');

    // ======================================================= //
    // --- VARIABEL GLOBAL --- //
    // ======================================================= //
    const API_URL = 'http://localhost:5000/api';
    let cart = [];
    let currentUser = JSON.parse(sessionStorage.getItem('currentUser')) || null;
    let isLoggedIn = currentUser !== null;
    let currentPage = 'home';

    // ======================================================= //
    // --- FUNGSI-FUNGSI UTAMA --- //
    // ======================================================= //

    // Fungsi untuk menampilkan notifikasi
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: #8b4513;
            color: #f8f5f2;
            padding: 15px 25px;
            border-radius: 5px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
            z-index: 1002;
            transform: translateY(100px);
            opacity: 0;
            transition: transform 0.3s ease, opacity 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateY(0)';
            notification.style.opacity = '1';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateY(100px)';
            notification.style.opacity = '0';
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }

    // Fungsi untuk menambahkan produk ke keranjang
    function addToCart(productCard) {
        const productId = parseInt(productCard.dataset.id);
        const productName = productCard.dataset.name;
        const productPrice = parseInt(productCard.dataset.price);
        const productImage = productCard.dataset.image;

        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ 
                id: productId, 
                name: productName, 
                price: productPrice, 
                image: productImage,
                quantity: 1 
            });
        }
        
        updateCartUI();
        showNotification(`${productName} ditambahkan ke keranjang`);
    }

    // Fungsi untuk memperbarui tampilan keranjang
    function updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        const cartItems = document.querySelector('.cart-items');
        const totalPrice = document.getElementById('total-price');
        
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
        
        cartItems.innerHTML = '';
        
        if (cart.length === 0) {
            cartItems.innerHTML = '<p>Keranjang belanja Anda kosong</p>';
        } else {
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">Rp ${item.price.toLocaleString('id-ID')}</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });
            
            document.querySelectorAll('.quantity-btn.decrease').forEach(button => {
                button.addEventListener('click', function() {
                    const productId = parseInt(this.getAttribute('data-id'));
                    updateQuantity(productId, -1);
                });
            });
            
            document.querySelectorAll('.quantity-btn.increase').forEach(button => {
                button.addEventListener('click', function() {
                    const productId = parseInt(this.getAttribute('data-id'));
                    updateQuantity(productId, 1);
                });
            });
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalPrice.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    }

    // Fungsi untuk memperbarui jumlah item di keranjang
    function updateQuantity(productId, change) {
        const item = cart.find(item => item.id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(item => item.id !== productId);
            }
            updateCartUI();
        }
    }

    // Fungsi untuk menampilkan produk berdasarkan kategori
    function displayProducts(category = 'all') {
        const allProductCards = document.querySelectorAll('.product-card');
        
        allProductCards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    // Fungsi untuk menampilkan halaman tertentu dan menyembunyikan yang lain
    function showPage(pageId) {
        // Sembunyikan semua bagian halaman
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Tampilkan halaman yang dipilih
        const targetSection = document.getElementById(pageId);
        if (targetSection) {
            targetSection.classList.add('active');
            currentPage = pageId;
            
            // Update active state pada navigasi
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-page') === pageId) {
                    link.classList.add('active');
                }
            });
            
            // Scroll ke atas halaman
            window.scrollTo(0, 0);
        }
    }

    // ======================================================= //
    // --- EVENT LISTENER UNTUK NAVIGASI --- //
    // ======================================================= //
    
    // Toggle menu mobile
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Tutup menu mobile saat klik link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            if (!this.classList.contains('cart-icon') && !this.classList.contains('profile-icon')) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    });
    
    // Navigasi untuk link halaman
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('data-page');
            showPage(pageId);
        });
    });

    // Footer links navigation
    document.querySelectorAll('.footer-links a[data-page]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('data-page');
            showPage(pageId);
        });
    });

    // ======================================================= //
    // --- EVENT LISTENER UNTUK PRODUK --- //
    // ======================================================= //

    // Event listener untuk tombol filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const category = this.getAttribute('data-filter');
            displayProducts(category);
        });
    });

    // Event listener untuk tombol "Tambah ke Keranjang"
    // Gunakan event delegation karena tombol ada di HTML
    productGrid.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart')) {
            const productCard = e.target.closest('.product-card');
            addToCart(productCard);
        }
    });


    // ======================================================= //
    // --- EVENT LISTENER UNTUK KERANJANG & MODAL --- //
    // ======================================================= //

    // Buka modal keranjang
    cartIcon.addEventListener('click', function(e) {
        e.preventDefault();
        cartModal.style.display = 'block';
    });
    
    // Tutup modal
    document.querySelectorAll('.close').forEach(button => {
        button.addEventListener('click', function() {
            cartModal.style.display = 'none';
            loginModal.style.display = 'none';
        });
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === cartModal) cartModal.style.display = 'none';
        if (e.target === loginModal) loginModal.style.display = 'none';
    });

    // Tombol Checkout
    checkoutBtn.addEventListener('click', function() {
        if (cart.length > 0) {
            if (!isLoggedIn || !currentUser) {
                showNotification('Silakan login terlebih dahulu untuk melakukan checkout.');
                loginModal.style.display = 'block';
            } else {
                const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                
                checkoutBtn.disabled = true;
                checkoutBtn.textContent = 'Memproses...';
                
                fetch(`${API_URL}/orders`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_id: currentUser.id,
                        total_price: total,
                        items: cart
                    })
                })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(err => { throw new Error(err.message || 'Gagal checkout'); });
                    }
                    return response.json();
                })
                .then(data => {
                    showNotification('Terima kasih! Pesanan Anda berhasil dibuat.');
                    cart = [];
                    updateCartUI();
                    cartModal.style.display = 'none';
                })
                .catch(error => {
                    showNotification(`Error: ${error.message}`);
                    console.error('Checkout error:', error);
                })
                .finally(() => {
                    checkoutBtn.disabled = false;
                    checkoutBtn.textContent = 'Checkout';
                });
            }
        } else {
            showNotification('Keranjang belanja Anda kosong');
        }
    });


    // ======================================================= //
    // --- EVENT LISTENER UNTUK AUTENTIKASI USER --- //
    // ======================================================= //

    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const goToRegisterLink = document.getElementById('go-to-register');
    const goToLoginLink = document.getElementById('go-to-login');
    const registerForm = document.getElementById('register-form');

    // Toggle ke Registrasi
    if (goToRegisterLink) {
        goToRegisterLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginSection.style.display = 'none';
            registerSection.style.display = 'block';
        });
    }

    // Toggle ke Login
    if (goToLoginLink) {
        goToLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerSection.style.display = 'none';
            loginSection.style.display = 'block';
        });
    }

    // Buka modal login
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        if (loginSection) loginSection.style.display = 'block';
        if (registerSection) registerSection.style.display = 'none';
        loginModal.style.display = 'block';
    });
    
    // Proses form login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const submitBtn = loginForm.querySelector('.login-submit-btn');
        
        if (email && password) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Memproses...';
            
            fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => { throw new Error(err.message || 'Email atau password salah!'); });
                }
                return response.json();
            })
            .then(data => {
                currentUser = data.user;
                isLoggedIn = true;
                sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                loginBtn.style.display = 'none';
                logoutBtn.style.display = 'block';
                loginModal.style.display = 'none';
                showNotification(`Login berhasil! Selamat datang kembali, ${currentUser.name}.`);
                loginForm.reset();
            })
            .catch(error => {
                showNotification(`Error: ${error.message}`);
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Login';
            });
        }
    });

    // Proses form register
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm-password').value;
            const submitBtn = registerForm.querySelector('.login-submit-btn');

            if (password !== confirmPassword) {
                showNotification('Password dan Konfirmasi Password tidak cocok!');
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Mendaftar...';

            fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => { throw new Error(err.message || 'Registrasi gagal!'); });
                }
                return response.json();
            })
            .then(data => {
                showNotification(data.message || 'Registrasi berhasil! Silakan login.');
                registerForm.reset();
                registerSection.style.display = 'none';
                loginSection.style.display = 'block';
            })
            .catch(error => {
                showNotification(`Error: ${error.message}`);
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Daftar';
            });
        });
    }
    
    // Proses logout
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        currentUser = null;
        isLoggedIn = false;
        sessionStorage.removeItem('currentUser');
        loginBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
        showNotification('Anda telah berhasil logout.');
    });


    // ======================================================= //
    // --- EVENT LISTENER UNTUK INTERAKSI LAINNYA --- //
    // ======================================================= //

    // Tombol CTA dengan animasi delay
    ctaButton.addEventListener('click', function() {
        const originalText = this.textContent;
        this.textContent = 'Memuat...';
        this.disabled = true;
        
        setTimeout(() => {
            showPage('produk');
            this.textContent = originalText;
            this.disabled = false;
        }, 1000);
    });
    
    // Form kontak dengan backend MySQL
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const message = document.getElementById('message').value;
        
        if (name && email && message) {
            const submitBtn = this.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Mengirim...';
            submitBtn.disabled = true;
            
            fetch(`${API_URL}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, phone, message })
            })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => { throw new Error(err.message || 'Gagal mengirim pesan'); });
                }
                return response.json();
            })
            .then(data => {
                showNotification(data.message || 'Pesan Anda telah terkirim!');
                contactForm.reset();
            })
            .catch(error => {
                showNotification(`Error: ${error.message}`);
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
        }
    });


    // ======================================================= //
    // --- JAVASCRIPT HALAMAN ADMIN --- //
    // ======================================================= //

    const adminPanel = document.getElementById('admin-panel');
    const adminLogin = document.getElementById('admin-login');
    const ordersContainer = document.getElementById('orders-container');
    const adminPasswordInput = document.getElementById('admin-password');
    const adminLoginBtn = document.getElementById('admin-login-btn');
    const adminLogoutBtn = document.getElementById('admin-logout-btn');
    const ordersTableBody = document.getElementById('orders-table-body');
    const ADMIN_PASSWORD = 'admin123';

    // Fungsi untuk menampilkan pesanan di tabel admin dari database
    function displayOrders() {
        ordersTableBody.innerHTML = '<tr><td colspan="5">Memuat data pesanan...</td></tr>';

        fetch(`${API_URL}/orders`)
        .then(response => {
            if (!response.ok) throw new Error('Gagal mengambil data pesanan');
            return response.json();
        })
        .then(orders => {
            ordersTableBody.innerHTML = '';

            if (orders.length === 0) {
                ordersTableBody.innerHTML = '<tr><td colspan="5">Belum ada pesanan masuk.</td></tr>';
                return;
            }

            orders.forEach(order => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${order.id}</td>
                    <td>${order.date_ordered}</td>
                    <td>Rp ${order.total_price.toLocaleString('id-ID')}</td>
                    <td>${order.items.map(item => `${item.product_name} (x${item.quantity})`).join(', ')} <br> <small style="color: #8b4513; font-weight: bold;">Customer: ${order.customer_name} (${order.customer_email})</small></td>
                    <td><button class="delete-btn" data-id="${order.id}">Hapus</button></td>
                `;
                ordersTableBody.appendChild(row);
            });
        })
        .catch(error => {
            showNotification(`Error: ${error.message}`);
            ordersTableBody.innerHTML = '<tr><td colspan="5" style="color: red;">Gagal memuat pesanan.</td></tr>';
        });
    }

    // Fungsi untuk menghapus pesanan dari database
    function deleteOrder(orderId) {
        const isConfirmed = confirm('Apakah Anda yakin ingin menghapus pesanan ini?');
        if (!isConfirmed) return;

        fetch(`${API_URL}/orders/${orderId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) throw new Error('Gagal menghapus pesanan');
            return response.json();
        })
        .then(data => {
            displayOrders();
            showNotification('Pesanan berhasil dihapus.');
        })
        .catch(error => {
            showNotification(`Error: ${error.message}`);
        });
    }

    // Event listener untuk tombol login admin
    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', function() {
            if (adminPasswordInput.value === ADMIN_PASSWORD) {
                adminLogin.style.display = 'none';
                ordersContainer.style.display = 'block';
                displayOrders();
            } else {
                showNotification('Password salah!');
            }
        });
    }

    // Event listener untuk tombol logout admin
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', function() {
            adminLogin.style.display = 'block';
            ordersContainer.style.display = 'none';
            adminPasswordInput.value = '';
            showPage('home');
        });
    }

    // Event listener untuk tombol hapus pesanan (event delegation)
    if(ordersTableBody) {
        ordersTableBody.addEventListener('click', function(e) {
            if (e.target.classList.contains('delete-btn')) {
                const orderId = parseInt(e.target.getAttribute('data-id'));
                deleteOrder(orderId);
            }
        });
    }

    // Fungsi untuk mengatur tampilan admin panel
    function handleAdminPanel() {
        if (window.location.hash === '#admin-panel') {
            showPage('admin-panel');
        }
    }

    // Event listener untuk perubahan hash di URL
    window.addEventListener('hashchange', handleAdminPanel);


    // ======================================================= //
    // --- JAVASCRIPT HALAMAN PENGEMBANG --- //
    // ======================================================= //

    // Data developer
    const developers = {
        1: {
            name: "sofiah rida",
            role: "UI/UX Designer",
            bio: "Spesialis dalam desain antarmuka pengguna dengan pengalaman 5 tahun di industri transportasi digital.",
            PortofolioLink: "",
        },
        2: {
            name: "vita aprilia",
            role: "Frontend Developer",
            bio: "Ahli dalam pengembangan frontend dengan teknologi modern seperti React dan Vue.js.",
            PortofolioLink: "https://github.com/pvitaaprillia-jpg/vitaaprilliaputri.porofolio.git",
        },
        3: {
            name: "nalunk pradita",
            role: "Backend Developer",
            bio: "ahli backend developer",
            PortofolioLink: "https://nalunkpradita8-svg.github.io/porto-nalunk/",
        },
        4: {
            name: "Muhamad jhuhan ixsa alviano",
            role: "Mobile Developer",
            bio: "Spesialis dalam pengembangan aplikasi mobile untuk platform Android.",
            PortofolioLink: " https://muhamadjhuhan.github.io/portofolio_jhuhan/",
        },
        5: {
            name: "Sapta mulya putra",
            role: "Data Analyst",
            bio: "Analis data dengan fokus pengalaman pengguna.",
            PortofolioLink: "https://saptamulya.github.io/website.porto/",
        },
    };

    // Fungsi untuk membuka modal
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        }
    }

    // Fungsi untuk menutup semua modal
    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }

    // Add click event to all developer avatars
    document.querySelectorAll(".developer-avatar").forEach((avatar) => {
        avatar.addEventListener("click", function () {
            const developerId = this.getAttribute("data-developer");
            const developer = developers[developerId];

            // Update modal content dengan data developer
            modalAvatar.src = this.querySelector("img").src;
            modalName.textContent = developer.name;
            modalRole.textContent = developer.role;
            modalBio.textContent = developer.bio;
            modalDetailLink.href = developer.PortofolioLink;

            // Tambahkan atribut untuk tracking
            modalDetailLink.setAttribute("data-developer-id", developerId);

            // Show modal dengan animasi
            openModal('developerModal');
        });
    });

    // Close modal saat tombol close diklik
    closeModalBtn.addEventListener("click", function () {
        closeAllModals();
    });

    // Close modal saat area di luar modal diklik
    window.addEventListener("click", function (event) {
        if (event.target.classList.contains('modal')) {
            closeAllModals();
        }
    });

    // Close modal saat tombol ESC ditekan
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeAllModals();
        }
    });

    // Track klik pada link detail 
    modalDetailLink.addEventListener("click", function (e) {
        const developerId = this.getAttribute("data-developer-id");
        const developer = developers[developerId];

        // Log untuk analytics (opsional)
        console.log(`User clicked detail link for ${developer.name}`);

        // Buka di tab baru
        e.target.setAttribute("target", "_blank");
        e.target.setAttribute("rel", "noopener noreferrer");
    });


    // ======================================================= //
    // --- INISIALISASI --- //
    // ======================================================= //
    
    // Tampilkan halaman home saat halaman dimuat
    showPage('home');
    
    // Tampilkan semua produk saat halaman dimuat
    displayProducts();
    
    // Inisialisasi UI keranjang
    updateCartUI();
    
    // Inisialisasi UI Login/Logout berdasarkan status sesi
    if (isLoggedIn) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'block';
    } else {
        loginBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
    }
    
    // Cek hash URL untuk admin panel
    handleAdminPanel();
});