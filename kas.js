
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
  console.log("DATA TRANSAKSI:", transaksi);
console.log("JUMLAH TRANSAKSI:", transaksi.length);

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
  document.getElementById("filterTahun").addEventListener("change", renderTransaksi);

  document.getElementById("btnDownloadPDF").addEventListener("click", function() {
    cetakLaporanKas(transaksi);
  });

  renderTransaksi();
}


window.tampilkanKas = tampilkanKas;

const scriptKas = document.createElement("script");
scriptKas.src = URL_KAS + "?kas=1&callback=tampilkanKas";
scriptKas.onerror = function() {
  document.getElementById("ringkasan-kas").innerHTML =
    "<p>Gagal menghubungkan data kas. Silakan coba lagi nanti.</p>";
};
document.body.appendChild(scriptKas);




f
function cetakLaporanKas(transaksi) {
  const bulan = document.getElementById("filterBulan").value;
  const tahun = document.getElementById("filterTahun").value;

  const hasil = transaksi.filter(t => {
    const tanggal = new Date(t.tanggal);
    return (bulan === "" || tanggal.getMonth() == bulan) &&
           (tahun === "" || tanggal.getFullYear() == tahun);
  });

  const totalMasuk = hasil.reduce((s, t) => s + (Number(t.kasMasuk) || 0), 0);
  const totalKeluar = hasil.reduce((s, t) => s + (Number(t.kasKeluar) || 0), 0);
  const saldoAkhir = hasil.length ? Number(hasil[hasil.length - 1].saldo) || 0 : 0;

  const namaBulan = bulan === ""
    ? "Semua Bulan"
    : new Date(2026, Number(bulan)).toLocaleDateString("id-ID", { month: "long" });

  const periode = tahun === "" ? namaBulan : `${namaBulan} ${tahun}`;

  const barisTransaksi = hasil.map(t => `
    <tr>
      <td>${formatTanggal(t.tanggal)}</td>
      <td>${t.keterangan || "-"}</td>
      <td class="angka">${Number(t.kasMasuk) ? formatRupiah(t.kasMasuk) : "-"}</td>
      <td class="angka">${Number(t.kasKeluar) ? formatRupiah(t.kasKeluar) : "-"}</td>
      <td class="angka">${formatRupiah(t.saldo)}</td>
    </tr>
  `).join("");

  const jendela = window.open("", "_blank");

  if (!jendela) {
    alert("Pop-up diblokir browser. Izinkan pop-up untuk mencetak laporan.");
    return;
  }

  jendela.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Laporan Kas Blok A</title>
      <style>
        @page {
          size: A4 landscape;
          margin: 12mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #26332d;
          font-size: 11px;
          margin: 0;
        }

        .header {
          display: flex;
          align-items: center;
          gap: 18px;
          border-bottom: 3px solid #173f35;
          padding-bottom: 14px;
          margin-bottom: 18px;
        }

        .logo-pdf {
          width: 78px;
          height: 78px;
          object-fit: contain;
          flex-shrink: 0;
        }

        .identitas h1 {
          color: #173f35;
          font-size: 23px;
          margin: 0 0 5px;
        }

        .identitas p {
          margin: 3px 0;
          font-size: 11px;
        }

        .alamat {
          color: #59675f;
        }

        .periode {
          margin: 0 0 15px;
          font-size: 12px;
        }

        h2 {
          color: #173f35;
          font-size: 14px;
          margin: 18px 0 10px;
        }

        .ringkasan {
          display: flex;
          gap: 12px;
          margin-bottom: 18px;
        }

        .kartu {
          flex: 1;
          border: 1px solid #d8e2db;
          border-radius: 6px;
          padding: 12px 15px;
          background: #f5f8f5;
        }

        .kartu span {
          display: block;
          color: #64736a;
          margin-bottom: 7px;
          font-size: 10px;
        }

        .kartu strong {
          font-size: 17px;
          color: #173f35;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        th, td {
          border: 1px solid #d5ddd7;
          padding: 8px 9px;
          vertical-align: middle;
        }

        th {
          background: #eaf1ec;
          color: #173f35;
          font-size: 10px;
          text-align: center;
        }

        td {
          font-size: 10px;
        }

        th:nth-child(1) { width: 17%; }
        th:nth-child(2) { width: 29%; }
        th:nth-child(3) { width: 18%; }
        th:nth-child(4) { width: 18%; }
        th:nth-child(5) { width: 18%; }

        .angka {
          text-align: right;
          white-space: nowrap;
        }

        tbody tr:nth-child(even) {
          background: #f7f9f7;
        }

        .kosong {
          text-align: center;
          padding: 15px;
        }

        .tanggal-cetak {
          margin-top: 12px;
          color: #68756d;
          font-size: 10px;
        }

        .ttd {
          display: flex;
          justify-content: space-between;
          margin-top: 35px;
          text-align: center;
          page-break-inside: avoid;
        }

        .ttd div {
          width: 35%;
        }

        .ttd .nama {
          margin-top: 48px;
          font-weight: bold;
        }

        @media print {
          thead {
            display: table-header-group;
          }

          tr {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>

    <body>
      <div class="header">
        <img
          src="https://mphsbloka-a11y.github.io/website-blok-a/logo-blok-a.webp"
          class="logo-pdf"
          alt="Logo Blok A"
        >

        <div class="identitas">
          <h1>LAPORAN KAS BLOK A</h1>
          <p><strong>MUTIARA PURI HARMONI SEPATAN</strong></p>
          <p>Laporan Keuangan Lingkungan</p>
          <p class="alamat">
            Mutiara Puri Harmoni Sepatan Blok A, Kelurahan Sukasari,
            Kecamatan Rajeg, Kabupaten Tangerang, Provinsi Banten 15540.
          </p>
        </div>
      </div>

      <p class="periode"><strong>Periode:</strong> ${periode}</p>

      <h2>Ringkasan Keuangan</h2>

      <div class="ringkasan">
        <div class="kartu">
          <span>Total Kas Masuk</span>
          <strong>${formatRupiah(totalMasuk)}</strong>
        </div>

        <div class="kartu">
          <span>Total Kas Keluar</span>
          <strong>${formatRupiah(totalKeluar)}</strong>
        </div>

        <div class="kartu">
          <span>Saldo Akhir</span>
          <strong>${formatRupiah(saldoAkhir)}</strong>
        </div>
      </div>

      <h2>Buku Besar Kas</h2>

      <table>
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Keterangan</th>
            <th>Kas Masuk</th>
            <th>Kas Keluar</th>
            <th>Saldo</th>
          </tr>
        </thead>
        <tbody>
          ${barisTransaksi || '<tr><td colspan="5" class="kosong">Tidak ada transaksi pada periode ini.</td></tr>'}
        </tbody>
      </table>

      <p class="tanggal-cetak">
        Dicetak pada: ${new Date().toLocaleDateString("id-ID")}
      </p>

      <div class="ttd">
        <div>
          <strong>Ketua Blok A</strong>
          <p class="nama">(................................)</p>
        </div>

        <div>
          <strong>Bendahara Blok A</strong>
          <p class="nama">(................................)</p>
        </div>
      </div>

      <script>
        window.onload = function() {
          const logo = document.querySelector(".logo-pdf");

          if (logo && !logo.complete) {
            logo.onload = () => window.print();
            logo.onerror = () => window.print();
          } else {
            window.print();
          }
        };
      <\/script>
    </body>
    </html>
  `);

  jendela.document.close();
}
