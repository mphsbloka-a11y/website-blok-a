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

if (agendaBeranda) {
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxFkV8WXDqDkrwlN6Ih9LxI5pDDCYrl3lACrCKrALLfZ54rGUEeJzg2qdrmIiJgiSI-Qw/exec";

  const callbackName = "agendaBerandaCallback";

  window[callbackName] = function(response) {
    delete window[callbackName];

    if (!response || !response.success) {
      agendaBeranda.textContent = "Gagal memuat agenda kegiatan.";
      return;
    }

    const now = new Date();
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

      const date = document.createElement("small");
      const parts = event.tanggal.split("-");
      date.textContent =
        Number(parts[2]) + " " +
        ["Januari", "Februari", "Maret", "April",
         "Mei", "Juni", "Juli", "Agustus",
         "September", "Oktober", "November", "Desember"][Number(parts[1]) - 1] +
        " " + parts[0];

      const title = document.createElement("strong");
      title.textContent = event.judul;

      const detail = document.createElement("p");
      detail.textContent =
        "Waktu: " + (event.waktu || "-") +
        " | Lokasi: " + (event.lokasi || "-");

      const isDone =
        event.status === true ||
        event.status === "Terlaksana";

      const status = document.createElement("small");
      status.textContent = isDone
        ? "Terlaksana"
        : "Belum terlaksana";

      status.className = isDone
        ? "status-done"
        : "status-pending";

      item.append(date, title, detail, status);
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
