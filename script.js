
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    });
  });
}


const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// ===================================
// AGENDA KEGIATAN BERANDA
// ===================================

const agendaBeranda = document.getElementById("agendaBeranda");
const bulanAgenda = document.getElementById("bulanAgenda");

if (agendaBeranda) {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxFkV8WXDqDkrwlN6Ih9LxI5pDDCYrl3lACrCKrALLfZ54rGUEeJzg2qdrmIiJgiSI-Qw/exec";

  const callbackName = "agendaBerandaCallback";

  window[callbackName] = function(response) {
    delete window[callbackName];

    if (!response || !response.success) {
      agendaBeranda.textContent = "Gagal memuat agenda.";
      return;
    }

    const now = new Date();

    const monthNames = [
      "Januari", "Februari", "Maret", "April",
      "Mei", "Juni", "Juli", "Agustus",
      "September", "Oktober", "November", "Desember"
    ];

    if (bulanAgenda) {
      bulanAgenda.textContent =
        monthNames[now.getMonth()] + " " + now.getFullYear();
    }

    const monthPrefix =
      now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0");

    const monthlyEvents = response.agenda
      .filter(event => event.tanggal.startsWith(monthPrefix))
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

    agendaBeranda.innerHTML = "";

    if (monthlyEvents.length === 0) {
      agendaBeranda.textContent =
        "Belum ada kegiatan pada bulan ini.";
      return;
    }

    monthlyEvents.forEach(event => {
      const item = document.createElement("div");
      item.className = "agenda-home-item";

      const parts = event.tanggal.split("-");

      const date = document.createElement("strong");
      date.textContent =
        Number(parts[2]) + " " +
        monthNames[Number(parts[1]) - 1] + " " +
        parts[0];

      const title = document.createElement("p");
      title.textContent = event.judul;

      item.append(date, title);
      agendaBeranda.appendChild(item);
    });
  };

  const script = document.createElement("script");
  script.src =
    SCRIPT_URL + "?agenda=1&callback=" + callbackName;

  script.onerror = function() {
    delete window[callbackName];
    agendaBeranda.textContent =
      "Koneksi agenda gagal. Silakan coba lagi.";
  };

  document.body.appendChild(script);
}


// ===================================
// PENGUMUMAN OTOMATIS DARI GOOGLE SHEETS
// ===================================

const judulPengumuman = document.getElementById("judulPengumuman");
const tanggalPengumuman = document.getElementById("tanggalPengumuman");
const isiPengumuman = document.getElementById("isiPengumuman");

if (isiPengumuman) {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxFkV8WXDqDkrwlN6Ih9LxI5pDDCYrl3lACrCKrALLfZ54rGUEeJzg2qdrmIiJgiSI-Qw/exec";

  const callbackName = "pengumumanCallback";

  window[callbackName] = function(response) {
    delete window[callbackName];

    if (!response || !response.success || !response.pengumuman) {
      isiPengumuman.textContent = "Belum ada pengumuman.";
      return;
    }

    const data = response.pengumuman;

    if (judulPengumuman) {
      judulPengumuman.textContent = data.judul;
    }

    if (tanggalPengumuman && data.tanggal) {
      const parts = data.tanggal.split("-");
      const bulan = [
        "Januari", "Februari", "Maret", "April",
        "Mei", "Juni", "Juli", "Agustus",
        "September", "Oktober", "November", "Desember"
      ];

      tanggalPengumuman.textContent =
        Number(parts[2]) + " " +
        bulan[Number(parts[1]) - 1] + " " +
        parts[0];
    }

    // Mengubah format teks WhatsApp menjadi HTML aman
    const isiAman = document.createElement("div");
    isiAman.textContent = data.isi || "";

    let teks = isiAman.innerHTML;

    teks = teks.replace(/\*(.*?)\*/g, "<strong>$1</strong>");
    teks = teks.replace(/\n/g, "<br>");

    isiPengumuman.innerHTML = teks;
  };

  const script = document.createElement("script");

  script.src =
    SCRIPT_URL + "?pengumuman=1&callback=" + callbackName;

  script.onerror = function() {
    delete window[callbackName];
    isiPengumuman.textContent =
      "Koneksi pengumuman gagal. Silakan coba lagi.";
  };

  document.body.appendChild(script);
}


// ===================================
// GALERI FOTO OTOMATIS DARI GOOGLE DRIVE
// ===================================

const galeriBeranda = document.getElementById("galeriBeranda");

if (galeriBeranda) {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxFkV8WXDqDkrwlN6Ih9LxI5pDDCYrl3lACrCKrALLfZ54rGUEeJzg2qdrmIiJgiSI-Qw/exec";

  const callbackName = "galeriBerandaCallback";

  window[callbackName] = function(response) {
    delete window[callbackName];

    if (!response || !response.success || !response.foto || response.foto.length === 0) {
      galeriBeranda.textContent = "Belum ada foto dokumentasi.";
      return;
    }

    galeriBeranda.innerHTML = "";

    const grid = document.createElement("div");
    grid.className = "galeri-beranda-grid";

    response.foto.slice(0, 4).forEach(function(foto) {
      const link = document.createElement("a");
      link.href = "https://drive.google.com/file/d/" + encodeURIComponent(foto.id) + "/view";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "galeri-beranda-item";
      link.title = foto.nama;

      const img = document.createElement("img");
      img.src = foto.url;
      img.alt = foto.nama;
      img.loading = "lazy";

      link.appendChild(img);
      grid.appendChild(link);
    });

    galeriBeranda.appendChild(grid);
  };

  const script = document.createElement("script");

  script.src = SCRIPT_URL + "?galeri=1&callback=" + callbackName;

  script.onerror = function() {
    delete window[callbackName];
    galeriBeranda.textContent = "Galeri gagal dimuat.";
  };

  document.body.appendChild(script);
}
