let hotelData   = [];
let bookingData = JSON.parse(localStorage.getItem('ghBookings') || '[]');
let activeFilter = 'semua';
let searchQuery  = '';

async function loadHotelData() {
  try {
    const base = getBasePath();
    const res  = await fetch(base + 'data/dataHotel.json');
    if (!res.ok) throw new Error('Gagal memuat data');
    hotelData = await res.json();
    return hotelData;
  } catch (err) {
    console.error('loadHotelData:', err);
    showToast('Gagal memuat data hotel', 'error');
    return [];
  }
}

function getBasePath() {
  const path = window.location.pathname;
  if (path.includes('/pages/')) return '../';
  return '';
}

function showToast(msg, type = '') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast-item ${type}`;
  el.innerHTML = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2900);
}

function formatRp(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function countNights(checkIn, checkOut) {
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const diff = Math.ceil((b - a) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    '<i class="bi bi-star-fill"></i>'.repeat(full) +
    (half ? '<i class="bi bi-star-half"></i>' : '') +
    '<i class="bi bi-star"></i>'.repeat(empty)
  );
}

function renderAmenities(list) {
  const icons = {
    'WiFi'         : 'bi-wifi',
    'AC'           : 'bi-thermometer-snow',
    'Breakfast'    : 'bi-cup-hot',
    'Bathtub'      : 'bi-droplet',
    'Mini Bar'     : 'bi-cup-straw',
    'Balkon'       : 'bi-window',
    'Shower'       : 'bi-droplet-half',
    'Work Desk'    : 'bi-laptop',
    'Safe Box'     : 'bi-shield-lock',
    'Coffee Maker' : 'bi-cup',
    'Dapur Kecil'  : 'bi-egg-fried',
    '2 Kamar Tidur': 'bi-door-open',
    'Taman Pribadi': 'bi-tree',
    'default'      : 'bi-check-circle', 
  };
  return list.map(f => {
    const icon = icons[f] || icons['default'];
    return `<span class="amenity-chip"><i class="bi ${icon}"></i>${f}</span>`;
  }).join('');
}

function renderRoomCard(room) {
  const badge = room.badge
    ? `<span class="room-badge" style="background:${badgeColor(room.badge)};color:#fff;">${room.badge}</span>`
    : '';

  const availClass = room.tersedia ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600';
  const availText = room.tersedia ? 'Tersedia' : 'Penuh';
  const availDot  = room.tersedia ? 'dot-available pulse' : 'dot-unavailable';

  const btnAttr = room.tersedia
    ? `onclick="goBooking(${room.id})"`
    : 'disabled style="opacity:0.4;cursor:not-allowed;"';

  const tipeClass = (room.tipe || '').toLowerCase();

  return `
  <div class="card-hover bg-white rounded-2xl overflow-hidden border border-[#e8e0d5] shadow-sm flex flex-col"
       data-category="${tipeClass}" data-id="${room.id}">
    <!-- Image -->
    <div class="img-zoom relative" style="height:220px;">
      <img src="${room.gambar}" alt="${room.nama}"
           class="w-full h-full object-cover"
           onerror="this.src='https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80'">
      ${badge}
      <div class="absolute top-3 right-3">
        <button onclick="toggleWishlist(this, ${room.id})"
                class="w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-gray-300 hover:text-red-500 transition-colors wishlist-btn shadow-sm">
          <i class="bi bi-heart text-base"></i>
        </button>
      </div>
    </div>
    <!-- Body -->
    <div class="p-5 flex flex-col flex-1">
      <p class="text-xs text-[#b8913a] uppercase tracking-widest font-semibold mb-1">${room.tipe}</p>
      <h3 class="font-serif text-lg font-semibold text-[#1c1c1e] mb-2">${room.nama}</h3>
      <div class="flex items-center gap-2 mb-3">
        <span class="stars text-sm">${renderStars(room.rating)}</span>
        <span class="text-sm text-gray-500">${room.rating} (${room.ulasan})</span>
      </div>
      <p class="text-sm text-gray-500 mb-3 line-clamp-2">${room.deskripsi}</p>
      <!-- Amenities -->
      <div class="flex flex-wrap gap-1.5 mb-4">
        ${room.fasilitas.slice(0,3).map(f => `<span class="amenity-chip">${f}</span>`).join('')}
        ${room.fasilitas.length > 3 ? `<span class="amenity-chip">+${room.fasilitas.length - 3}</span>` : ''}
      </div>
      <!-- Footer -->
      <div class="mt-auto flex items-center justify-between pt-3 border-t border-[#e8e0d5]">
        <div>
          <p class="text-xl font-bold text-[#1c1c1e]">${formatRp(room.harga)}</p>
          <p class="text-xs text-gray-400">per malam</p>
        </div>
        <div class="flex flex-col items-end gap-2">
          <span class="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${availClass}">
            <span class="w-1.5 h-1.5 rounded-full inline-block ${availDot}"></span>${availText}
          </span>
          <button ${btnAttr} class="btn-gold text-white text-sm font-semibold px-4 py-2 rounded-xl">
            <i class="bi bi-calendar-check me-1"></i>Pesan
          </button>
        </div>
      </div>
    </div>
  </div>`;
}

function badgeColor(badge) {
  const map = {
    'Most Popular': '#b8913a',
    'Best Value'  : '#2d6a4f',
    'Family Pick' : '#0077b6',
    'New'         : '#7209b7',
  };
  return map[badge] || '#b8913a';
}

function toggleWishlist(btn, id) {
  btn.classList.toggle('active');
  const icon = btn.querySelector('i');
  if (btn.classList.contains('active')) {
    icon.className = 'bi bi-heart-fill text-base text-red-500';
    showToast('<i class="bi bi-heart-fill me-2" style="color:#e63946;"></i>Ditambahkan ke Wishlist', 'info');
  } else {
    icon.className = 'bi bi-heart text-base';
    showToast('Dihapus dari Wishlist', '');
  }
}

function goBooking(id) { window.location.href = getBasePath() + 'pages/booking.html?id=' + id; }
function goKatalog()   { window.location.href = getBasePath() + 'pages/katalog.html'; }

function applyFilters() {
  const cards = document.querySelectorAll('[data-category]');
  let visible = 0;

  cards.forEach(card => {
    const id = parseInt(card.dataset.id);
    const room = hotelData.find(r => r.id === id);
    
    const matchCategory = activeFilter === 'semua' || card.dataset.category === activeFilter.toLowerCase();
    
    let matchSearch = true;
    if (searchQuery && room) {
      matchSearch = room.nama.toLowerCase().includes(searchQuery) ||
                    room.tipe.toLowerCase().includes(searchQuery) ||
                    room.fasilitas.some(f => f.toLowerCase().includes(searchQuery));
    }

    const isMatch = matchCategory && matchSearch;
    card.style.display = isMatch ? '' : 'none';
    if (isMatch) visible++;
  });

  const noResult = document.getElementById('noResult');
  if (noResult) noResult.style.display = visible === 0 ? 'block' : 'none';
}

function filterRooms(category, btn) {
  activeFilter = category;
  
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.remove('bg-[#1c1c1e]', 'text-white', 'border-[#1c1c1e]');
    t.classList.add('bg-white', 'text-[#1c1c1e]', 'border-[#e8e0d5]');
  });
  
  if (btn) {
    btn.classList.remove('bg-white', 'text-[#1c1c1e]', 'border-[#e8e0d5]');
    btn.classList.add('bg-[#1c1c1e]', 'text-white', 'border-[#1c1c1e]');
  }

  applyFilters();
}

function searchRooms(val) {
  searchQuery = val.toLowerCase().trim();
  applyFilters();
}

function initBookingForm(roomId) {
  const room = hotelData.find(r => r.id === roomId);
  if (!room) { showToast('Kamar tidak ditemukan', 'error'); return; }

  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const setImg = (id, src) => { const el = document.getElementById(id); if (el) el.src = src; };
  const setHTML = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  setImg('bookRoomImg', room.gambar);
  setEl('bookRoomName', room.nama);
  setEl('bookRoomType', room.tipe);
  setEl('bookRoomPrice', formatRp(room.harga) + ' / malam');
  setHTML('bookRoomAmenities', renderAmenities(room.fasilitas));

  const checkInEl = document.getElementById('checkIn');
  const checkOutEl = document.getElementById('checkOut');
  const kamarEl = document.getElementById('kamar');

  if (!checkInEl || !checkOutEl) return;

  const today = new Date().toISOString().split('T')[0];
  checkInEl.min  = today;
  checkOutEl.min = today;

  const recalc = () => {
    const ci  = checkInEl.value;
    const co  = checkOutEl.value;
    const qty = parseInt(kamarEl?.value) || 1;
    if (ci && co) {
      if (new Date(co) <= new Date(ci)) {
         setEl('totalHarga', '-');
         return;
      }
      const nights = countNights(ci, co);
      const total  = nights * room.harga * qty;
      setEl('totalMalam', nights + ' malam × ' + qty + ' kamar');
      setEl('totalHarga', formatRp(total));
      const box = document.getElementById('totalBox');
      if (box) box.style.display = 'block';
    }
  };

  checkInEl.addEventListener('change', () => {
    checkOutEl.min = checkInEl.value;
    if (checkOutEl.value && new Date(checkOutEl.value) <= new Date(checkInEl.value)) {
        const nextDay = new Date(new Date(checkInEl.value).getTime() + 86400000);
        checkOutEl.value = nextDay.toISOString().split('T')[0];
    }
    recalc();
  });
  
  checkOutEl.addEventListener('change', recalc);
  kamarEl?.addEventListener('change', recalc);

  document.getElementById('bookingForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitBooking(room);
  });
}

function submitBooking(room) {
  const nama    = document.getElementById('namaTamu')?.value.trim() || '';
  const email   = document.getElementById('emailTamu')?.value.trim() || '';
  const telp    = document.getElementById('telpTamu')?.value.trim() || '';
  const checkIn  = document.getElementById('checkIn')?.value;
  const checkOut = document.getElementById('checkOut')?.value;
  const kamar   = parseInt(document.getElementById('kamar')?.value) || 1;
  const catatan = document.getElementById('catatan')?.value.trim() || '';
  const payment = document.getElementById('metodePembayaran')?.value || '';

  if (!nama || !email || !telp || !checkIn || !checkOut || !payment) {
    showToast('<i class="bi bi-exclamation-circle me-2"></i>Mohon lengkapi semua field yang wajib!', 'error');
    return;
  }
  if (new Date(checkOut) <= new Date(checkIn)) {
    showToast('<i class="bi bi-exclamation-circle me-2"></i>Tanggal check-out harus setelah check-in!', 'error');
    return;
  }

  const nights = countNights(checkIn, checkOut);
  const total  = nights * room.harga * kamar;
  const bookingId = 'GH' + Date.now().toString().slice(-6);

  const booking = {
    id: bookingId, roomId: room.id, roomName: room.nama, roomType: room.tipe,
    hargaPerMalam: room.harga, nama, email, telp, checkIn, checkOut,
    kamar, catatan, payment, nights, total,
    createdAt: new Date().toISOString(), status: 'Confirmed'
  };

  bookingData.push(booking);
  localStorage.setItem('ghBookings', JSON.stringify(bookingData));
  showConfirmation(booking);
}

function showConfirmation(b) {
  const el = document.getElementById('confirmationBox');
  const form = document.getElementById('bookingForm');
  if (!el) return;

  if (form) form.style.display = 'none';
  el.style.display = 'block';
  
  const setEl = (id, val) => { const node = document.getElementById(id); if (node) node.textContent = val; };
  setEl('confId', b.id);
  setEl('confRoom', b.roomName);
  setEl('confGuest', b.nama);
  setEl('confCheckIn', formatDate(b.checkIn));
  setEl('confCheckOut', formatDate(b.checkOut));
  setEl('confNights', b.nights + ' malam × ' + b.kamar + ' kamar');
  setEl('confTotal', formatRp(b.total));
  setEl('confPayment', b.payment);

  showToast('<i class="bi bi-check-circle-fill me-2"></i>Pemesanan berhasil! ID: ' + b.id, 'success');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initFloatingButtons() {
  const btnBack = document.getElementById('btnBack');
  const btnTop  = document.getElementById('btnTop');
  window.addEventListener('scroll', () => {
    const show = window.scrollY > 150;
    if (btnBack) btnBack.style.display = show ? 'block' : 'none';
    if (btnTop)  btnTop.style.display  = show ? 'block' : 'none';
  });
  btnBack?.addEventListener('click', () => window.history.back());
  btnTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function setActiveNav() {
  const page = window.location.pathname.split('/').pop();
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === page || (page === '' && link.dataset.nav === 'index.html')) {
      link.classList.add('nav-active');
    }
  });
}

function animateCounter(el, target, suffix = '') {
  let current = 0;
  const step  = Math.ceil(target / 60);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current.toLocaleString('id-ID') + suffix;
    if (current >= target) clearInterval(timer);
  }, 20);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(el, parseInt(el.dataset.counter), el.dataset.suffix || '');
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

function quickSearch() {
  const checkIn  = document.getElementById('qCheckIn')?.value;
  const checkOut = document.getElementById('qCheckOut')?.value;
  const tipe     = document.getElementById('qTipe')?.value || 'semua';
  const tamu     = document.getElementById('qTamu')?.value || '1';

  if (!checkIn || !checkOut) {
    showToast('<i class="bi bi-exclamation-circle me-2"></i>Pilih tanggal check-in dan check-out!', 'error');
    return;
  }
  const params = new URLSearchParams({ checkIn, checkOut, tipe, tamu });
  window.location.href = getBasePath() + 'pages/katalog.html?' + params.toString();
}

document.addEventListener('DOMContentLoaded', async () => {
  initFloatingButtons();
  setActiveNav();

  const path = window.location.pathname;
  const page = path.split('/').pop();

  if (page === 'index.html' || page === '' || !page.includes('.html')) {
    initCounters();
    await loadHotelData();
    const container = document.getElementById('featuredRooms');
    if (container) {
      const featured = hotelData.filter(r => r.tersedia).slice(0, 3);
      container.innerHTML = featured.map(renderRoomCard).join('');
    }
    const today    = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const ci = document.getElementById('qCheckIn');
    const co = document.getElementById('qCheckOut');
    if (ci) { ci.value = today; ci.min = today; }
    if (co) { co.value = tomorrow; co.min = tomorrow; }
  }

  if (page === 'katalog.html') {
    await loadHotelData();
    const grid = document.getElementById('roomGrid');
    if (grid) grid.innerHTML = hotelData.map(renderRoomCard).join('');

    const params = new URLSearchParams(window.location.search);
    const tipe   = params.get('tipe');
    if (tipe && tipe !== 'semua') {
      const tab = document.querySelector(`[data-filter="${tipe}"]`);
      filterRooms(tipe, tab || null);
    }

    const searchEl = document.getElementById('searchRoom');
    if (searchEl) searchEl.addEventListener('input', e => searchRooms(e.target.value));
  }

  if (page === 'booking.html') {
    await loadHotelData();
    const params = new URLSearchParams(window.location.search);
    const id     = parseInt(params.get('id'));
    if (id) initBookingForm(id);
    else showToast('Kamar tidak ditemukan', 'error');
  }
});