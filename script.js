// ================= DATA STATE (Simulasi Database Cloud) =================
let produkList = JSON.parse(localStorage.getItem('glowpos_produk')) || [
  { id: 1, nama: 'Facial Wash Gentle', kategori: 'Skincare', harga: 45000, stok: 20 },
  { id: 2, nama: 'Serum Niacinamide 10%', kategori: 'Skincare', harga: 85000, stok: 15 },
  { id: 3, nama: 'Matte Lip Cream Rose', kategori: 'Makeup', harga: 65000, stok: 25 },
  { id: 4, nama: 'Body Lotion Brightening', kategori: 'Bodycare', harga: 55000, stok: 18 }
];

let transaksiList = JSON.parse(localStorage.getItem('glowpos_transaksi')) || [];
let keranjang = [];

// Simpan perubahan ke penyimpanan lokal / cloud
function syncDatabase() {
  localStorage.setItem('glowpos_produk', JSON.stringify(produkList));
  localStorage.setItem('glowpos_transaksi', JSON.stringify(transaksiList));
  renderAll();
}

// Format angka ke Rupiah
function formatRupiah(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

// ================= AUTENTIKASI LOGIN =================
document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const user = document.getElementById('username').value;
  const pass = document.getElementById('password').value;

  if (user === 'admin' && pass === '123') {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    renderAll();
  } else {
    alert('Login gagal! Gunakan username: admin dan password: 123');
  }
});

function logout() {
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('login-page').classList.remove('hidden');
}

// ================= NAVIGASI HALAMAN =================
function showPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById('page-' + pageName).classList.remove('hidden');
  event.target.classList.add('active');
}

// ================= CRUD DATA PRODUK =================
function tambahProduk() {
  const nama = document.getElementById('prod-nama').value.trim();
  const kategori = document.getElementById('prod-kategori').value;
  const harga = parseInt(document.getElementById('prod-harga').value);
  const stok = parseInt(document.getElementById('prod-stok').value);

  if (!nama || isNaN(harga) || isNaN(stok)) {
    alert('Mohon lengkapi semua data produk!');
    return;
  }

  produkList.push({
    id: Date.now(),
    nama,
    kategori,
    harga,
    stok
  });

  // Reset input form
  document.getElementById('prod-nama').value = '';
  document.getElementById('prod-harga').value = '';
  document.getElementById('prod-stok').value = '';

  syncDatabase();
}

function hapusProduk(id) {
  if (confirm('Hapus produk ini?')) {
    produkList = produkList.filter(p => p.id !== id);
    syncDatabase();
  }
}

// ================= TRANSAKSI KASIR (POS) =================
function tambahKeKeranjang(id) {
  const produk = produkList.find(p => p.id === id);
  if (!produk || produk.stok <= 0) {
    alert('Stok produk habis!');
    return;
  }

  const itemDiCart = keranjang.find(item => item.id === id);
  if (itemDiCart) {
    if (itemDiCart.qty < produk.stok) {
      itemDiCart.qty++;
    } else {
      alert('Melebihi batas stok tersedia!');
    }
  } else {
    keranjang.push({ ...produk, qty: 1 });
  }

  renderKeranjang();
}

function checkout() {
  if (keranjang.length === 0) {
    alert('Keranjang belanja masih kosong!');
    return;
  }

  let totalBelanja = 0;

  // Kurangi stok produk & hitung total
  keranjang.forEach(item => {
    totalBelanja += item.harga * item.qty;
    const prodAsli = produkList.find(p => p.id === item.id);
    if (prodAsli) prodAsli.stok -= item.qty;
  });

  // Simpan riwayat transaksi
  transaksiList.push({
    id: 'INV-' + Date.now(),
    tanggal: new Date().toLocaleDateString('id-ID'),
    total: totalBelanja
  });

  alert('Transaksi Berhasil!\nTotal Pembayaran: ' + formatRupiah(totalBelanja));
  keranjang = [];
  syncDatabase();
}

// ================= RENDER TAMPILAN =================
function renderAll() {
  renderDashboard();
  renderTabelProduk();
  renderKatalogKasir();
  renderKeranjang();
}

function renderDashboard() {
  const totalPendapatan = transaksiList.reduce((sum, trx) => sum + trx.total, 0);
  document.getElementById('stat-pendapatan').textContent = formatRupiah(totalPendapatan);
  document.getElementById('stat-transaksi').textContent = transaksiList.length;
  document.getElementById('stat-produk').textContent = produkList.length;
}

function renderTabelProduk() {
  const tbody = document.getElementById('tabel-produk');
  tbody.innerHTML = produkList.map(p => `
    <tr>
      <td>${p.nama}</td>
      <td>${p.kategori}</td>
      <td>${formatRupiah(p.harga)}</td>
      <td>${p.stok}</td>
      <td><button class="btn-danger" onclick="hapusProduk(${p.id})">Hapus</button></td>
    </tr>
  `).join('');
}

function renderKatalogKasir() {
  const katalog = document.getElementById('katalog-list');
  katalog.innerHTML = produkList.map(p => `
    <div class="item-katalog">
      <h5>${p.nama}</h5>
      <small>Stok: ${p.stok}</small>
      <p>${formatRupiah(p.harga)}</p>
      <button class="btn-primary" onclick="tambahKeKeranjang(${p.id})">+ Pilih</button>
    </div>
  `).join('');
}

function renderKeranjang() {
  const list = document.getElementById('cart-list');
  let total = 0;

  list.innerHTML = keranjang.map(item => {
    const subtotal = item.harga * item.qty;
    total += subtotal;
    return `
      <li>
        <span>${item.nama} (x${item.qty})</span>
        <strong>${formatRupiah(subtotal)}</strong>
      </li>
    `;
  }).join('');

  document.getElementById('cart-total').textContent = formatRupiah(total);
}