// Gambar default jika produk tidak diunggah fotonya
const DEFAULT_IMG = 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80';

// ================= DATA STATE (Simulasi Database Cloud) =================
let produkList = JSON.parse(localStorage.getItem('glowpos_produk_v2')) || [
  {
    id: 1,
    nama: 'Facial Wash Gentle',
    kategori: 'Skincare',
    harga: 45000,
    stok: 20,
    foto: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 2,
    nama: 'Serum Niacinamide 10%',
    kategori: 'Skincare',
    harga: 85000,
    stok: 15,
    foto: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 3,
    nama: 'Matte Lip Cream Rose',
    kategori: 'Makeup',
    harga: 65000,
    stok: 25,
    foto: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 4,
    nama: 'Body Lotion Brightening',
    kategori: 'Bodycare',
    harga: 55000,
    stok: 18,
    foto: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=400&q=80'
  }
];

let transaksiList = JSON.parse(localStorage.getItem('glowpos_transaksi_v2')) || [];
let keranjang = [];
let fotoBase64Sementara = '';

function syncDatabase() {
  localStorage.setItem('glowpos_produk_v2', JSON.stringify(produkList));
  localStorage.setItem('glowpos_transaksi_v2', JSON.stringify(transaksiList));
  renderAll();
}

function formatRupiah(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

// ================= FITUR LOGIN BARU =================
function togglePassword() {
  const passInput = document.getElementById('password');
  passInput.type = passInput.type === 'password' ? 'text' : 'password';
}

function isiDemo() {
  document.getElementById('username').value = 'admin';
  document.getElementById('password').value = '123';
}

document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value.trim();

  if (user === 'admin' && pass === '123') {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    renderAll();
  } else {
    alert('Username atau Password salah! Klik tombol "Isi Otomatis" untuk akun demo.');
  }
});

function logout() {
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('login-page').classList.remove('hidden');
}

// ================= NAVIGASI HALAMAN =================
function showPage(pageName, btnEl) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById('page-' + pageName).classList.remove('hidden');
  if (btnEl) btnEl.classList.add('active');
}

// ================= UPLOAD & PREVIEW FOTO BARANG =================
function previewFoto(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    fotoBase64Sementara = e.target.result;
    const imgPreview = document.getElementById('foto-preview');
    imgPreview.src = fotoBase64Sementara;
    imgPreview.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

// ================= CRUD DATA PRODUK =================
function tambahProduk() {
  const nama = document.getElementById('prod-nama').value.trim();
  const kategori = document.getElementById('prod-kategori').value;
  const harga = parseInt(document.getElementById('prod-harga').value);
  const stok = parseInt(document.getElementById('prod-stok').value);

  if (!nama || isNaN(harga) || isNaN(stok)) {
    alert('Mohon lengkapi nama, harga, dan stok produk!');
    return;
  }

  produkList.push({
    id: Date.now(),
    nama,
    kategori,
    harga,
    stok,
    foto: fotoBase64Sementara || DEFAULT_IMG
  });

  // Reset form & preview foto
  document.getElementById('prod-nama').value = '';
  document.getElementById('prod-harga').value = '';
  document.getElementById('prod-stok').value = '';
  document.getElementById('prod-foto-file').value = '';
  document.getElementById('foto-preview').classList.add('hidden');
  fotoBase64Sementara = '';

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

  keranjang.forEach(item => {
    totalBelanja += item.harga * item.qty;
    const prodAsli = produkList.find(p => p.id === item.id);
    if (prodAsli) prodAsli.stok -= item.qty;
  });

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
      <td><img src="${p.foto || DEFAULT_IMG}" alt="${p.nama}" class="thumb-produk"></td>
      <td><strong>${p.nama}</strong></td>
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
      <img src="${p.foto || DEFAULT_IMG}" alt="${p.nama}">
      <div class="item-katalog-body">
        <div>
          <h5>${p.nama}</h5>
          <small style="color:#6b7280;">Stok: ${p.stok}</small>
        </div>
        <div>
          <p>${formatRupiah(p.harga)}</p>
          <button class="btn-primary full-width" onclick="tambahKeKeranjang(${p.id})">+ Pilih</button>
        </div>
      </div>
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
