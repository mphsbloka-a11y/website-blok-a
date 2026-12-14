
const URL_KAS = "https://script.google.com/macros/s/AKfycbxFkV8WXDqDkrwlN6Ih9LxI5pDDCYrl3lACrCKrALLfZ54rGUEeJzg2qdrmIiJgiSI-Qw/exec";

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(angka) || 0);
}

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta"
  });
}

function tampilkanKas(data) {
  const ringkasan = document.getElementById("ringkasan-kas");
  const bukuBesar = document.getElementById("buku-besar");

  if (!data.success) {
    ringkasan.innerHTML = "<p>Data kas gagal dimuat.</p>";
    return;
  }

  ringkasan.innerHTML = `
    <h2>Ringkasan Kas</h2>
    <div class="kas-cards">
      <div class="kas-card">
        <span>Total Kas Masuk</span>
        <strong>${formatRupiah(data.kasMasuk)}</strong>
      </div>
      <div class="kas-card">
        <span>Total Kas Keluar</span>
        <strong>${formatRupiah(data.kasKeluar)}</strong>
      </div>
      <div class="kas-card">
        <span>Saldo Akhir</span>
        <strong>${formatRupiah(data.saldo)}</strong>
      </div>
    </div>
  `;

  const transaksi = data.transaksi || [];

 bukuBesar.innerHTML = `
    <h2>Buku Besar Kas</h2>

    <button type="button" id="btnDownloadPDF" class="btn-download-pdf">
      ↓ Download Laporan PDF
    </button>

    <div class="kas-filter">
      <label for="filterBulan">Bulan:</label>
      <select id="filterBulan">
        <option value="">Semua Bulan</option>
        ${Array.from({length: 12}, (_, i) =>
          `<option value="${i}">${new Date(2026, i).toLocaleDateString("id-ID", {month:"long"})}</option>`
        ).join("")}
      </select>

      <label for="filterTahun">Tahun:</label>
      <select id="filterTahun">
        <option value="">Semua Tahun</option>
        ${[...new Set(transaksi.map(t => new Date(t.tanggal).getFullYear()))]
          .sort((a,b) => b-a)
          .map(tahun => `<option value="${tahun}">${tahun}</option>`)
          .join("")}
      </select>
    </div>

    <div class="kas-table-wrapper">
      <table class="kas-table">
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Keterangan</th>
            <th>Kas Masuk</th>
            <th>Kas Keluar</th>
            <th>Saldo</th>
          </tr>
        </thead>
        <tbody id="daftarTransaksi"></tbody>
      </table>
    </div>
    <p id="jumlahTransaksi"></p>
  `;

  function renderTransaksi() {
    const bulan = document.getElementById("filterBulan").value;
    const tahun = document.getElementById("filterTahun").value;

    const hasil = transaksi.filter(t => {
      const tanggal = new Date(t.tanggal);
      const cocokBulan = bulan === "" || tanggal.getMonth() == bulan;
      const cocokTahun = tahun === "" || tanggal.getFullYear() == tahun;
      return cocokBulan && cocokTahun;
    });

    document.getElementById("daftarTransaksi").innerHTML =
      hasil.map(t => `
        <tr>
          <td>${formatTanggal(t.tanggal)}</td>
          <td>${t.keterangan || "-"}</td>
          <td>${Number(t.kasMasuk) ? formatRupiah(t.kasMasuk) : "-"}</td>
          <td>${Number(t.kasKeluar) ? formatRupiah(t.kasKeluar) : "-"}</td>
          <td>${formatRupiah(t.saldo)}</td>
        </tr>
      `).join("") || `<tr><td colspan="5">Tidak ada transaksi.</td></tr>`;

    document.getElementById("jumlahTransaksi").textContent =
      `Menampilkan ${hasil.length} transaksi.`;
  }

  document.getElementById("filterBulan").addEventListener("change", renderTransaksi);
 document.getElementById("btnDownloadPDF").addEventListener("click", function() {
  cetakLaporanKas(transaksi);
});
}

window.tampilkanKas = tampilkanKas;

const scriptKas = document.createElement("script");
scriptKas.src = URL_KAS + "?kas=1&callback=tampilkanKas";
scriptKas.onerror = function() {
  document.getElementById("ringkasan-kas").innerHTML =
    "<p>Gagal menghubungkan data kas. Silakan coba lagi nanti.</p>";
};
document.body.appendChild(scriptKas);
