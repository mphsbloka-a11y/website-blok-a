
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


function cetakLaporanKas(transaksi) {
  const bulan = document.getElementById("filterBulan").value;
  const tahun = document.getElementById("filterTahun").value;

  const hasil = transaksi.filter(t => {
    const tanggal = new Date(t.tanggal);
    const cocokBulan = bulan === "" || tanggal.getMonth() == bulan;
    const cocokTahun = tahun === "" || tanggal.getFullYear() == tahun;
    return cocokBulan && cocokTahun;
  });

  const totalMasuk = hasil.reduce((total, t) => total + (Number(t.kasMasuk) || 0), 0);
  const totalKeluar = hasil.reduce((total, t) => total + (Number(t.kasKeluar) || 0), 0);
  const saldoAkhir = hasil.length
    ? Number(hasil[hasil.length - 1].saldo) || 0
    : 0;

  const namaBulan = bulan === ""
    ? "Semua Bulan"
    : new Date(2026, Number(bulan)).toLocaleDateString("id-ID", { month: "long" });

  const periode = tahun === ""
    ? namaBulan
    : `${namaBulan} ${tahun}`;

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
    alert("Pop-up diblokir browser. Izinkan pop-up untuk mengunduh laporan.");
    return;
  }

  jendela.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Laporan Kas Blok A</title>
      <style>
     .logo-pdf {
  width: 90px;
  height: 90px;
  object-fit: contain;
  flex-shrink: 0;
  margin: 0;
}

.header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  border-bottom: 2px solid #173f35;
  padding-bottom: 15px;
  margin-bottom: 25px;
  text-align: left;
}

.header-text {
  flex: 1;
}
        body {
          font-family: Arial, sans-serif;
          color: #222;
          padding: 30px;
          font-size: 12px;
        }
        h1, h2, p { margin: 0; }
        
        .header h1 {
          font-size: 22px;
          color: #173f35;
          margin-bottom: 6px;
        }
        .header p { font-size: 12px; }
        .periode { margin-bottom: 18px; }
        .ringkasan {
          display: flex;
          gap: 12px;
          margin-bottom: 25px;
        }
        .kartu {
          flex: 1;
          border: 1px solid #ccc;
          padding: 12px;
        }
        .kartu span {
          display: block;
          color: #555;
          margin-bottom: 8px;
        }
        .kartu strong { font-size: 14px; }
        h2 {
          color: #173f35;
          font-size: 15px;
          margin-bottom: 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          border: 1px solid #ccc;
          padding: 8px;
          text-align: left;
        }
        th {
          background: #edf3ef;
          color: #173f35;
        }
        .angka { text-align: right; white-space: nowrap; }
        .kosong { text-align: center; padding: 20px; }
        .tanggal-cetak {
          margin-top: 18px;
          font-size: 11px;
          color: #555;
        }
        .ttd {
          display: flex;
          justify-content: space-between;
          margin-top: 65px;
          text-align: center;
        }
        .ttd div { width: 40%; }
        .ttd .nama { margin-top: 65px; }
        @media print {
          body { padding: 0; }
          tr { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
     <div class="header">
  <img
    src="https://mphsbloka-a11y.github.io/website-blok-a/logo-blok-a.webp"
    alt="Logo Blok A"
    class="logo-pdf"
  >

  <div class="header-text">
    <h1>LAPORAN KAS BLOK A</h1>
    <p>MUTIARA PURI HARMONI SEPATAN</p>
    <p>Laporan Keuangan Lingkungan</p>
    <p>Mutiara Puri Harmoni Sepatan Blok A, Kelurahan Sukasari, Kecamatan Rajeg, Kabupaten Tangerang, Provinsi Banten 15540.</p>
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

          if (logo) {
            if (logo.complete && logo.naturalWidth > 0) {
              window.print();
            } else {
              logo.onload = () => window.print();
              logo.onerror = () => {
                alert("Logo gagal dimuat.");
                window.print();
              };
            }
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
