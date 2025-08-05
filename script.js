// --- Initial Data Load ---
let daftarMurid = getFromLocalStorage('daftarMurid') || [];
let daftarBiodata = getFromLocalStorage('biodataWaliKelas') || {};
let daftarProgramKerja = getFromLocalStorage('daftarProgramKerja') || [];
let daftarKehadiranBulanan = getFromLocalStorage('daftarKehadiranBulanan') || [];
let daftarKetuntasan = getFromLocalStorage('daftarKetuntasan') || [];
let daftarBimbingan = getFromLocalStorage('daftarBimbingan') || [];
let daftarMutasi = getFromLocalStorage('daftarMutasi') || [];

// --- Global Variables ---
const months = ["Juli", "Agustus", "September", "Oktober", "November", "Desember", "Januari", "Februari", "Maret", "April", "Mei", "Juni"];
const academicYearStart = 2025; // Tahun awal ajaran (contoh: 2025 untuk 2025/2026)
const academicYearEnd = 2026;   // Tahun akhir ajaran (contoh: 2026 untuk 2025/2026)

// --- Data Tambahan: Jumlah Hari Efektif Tiap Bulan ---
// Anda dapat menyesuaikan data ini sesuai kalender akademik Anda
const effectiveSchoolDays = {
    'juli': 20, 'agustus': 22, 'september': 21, 'oktober': 23,
    'november': 20, 'desember': 15, 'januari': 20, 'februari': 20,
    'maret': 22, 'april': 20, 'mei': 21, 'juni': 18
};

// --- Helper Functions ---
function saveToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getFromLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

// Fungsi untuk mengisi opsi bulan pada select (akan digunakan di beberapa tempat)
const populateMonthSelect = (selectElementId) => {
    const select = document.getElementById(selectElementId);
    if (!select) {
        console.warn(`Element with ID '${selectElementId}' not found.`);
        return;
    }

    select.innerHTML = ''; // Clear existing options
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Pilih Bulan';
    select.appendChild(defaultOption);

    // Generate options for academic year Juli 2025 - Juni 2026
    for (let i = 0; i <= 5; i++) { // Juli (0) to Desember (5)
        const monthName = months[i];
        const value = `${monthName.toLowerCase()}-${academicYearStart}`;
        const text = `${monthName} ${academicYearStart}`;
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
    }

    for (let i = 6; i <= 11; i++) { // Januari (6) to Juni (11)
        const monthName = months[i];
        const value = `${monthName.toLowerCase()}-${academicYearEnd}`;
        const text = `${monthName} ${academicYearEnd}`;
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
    }
};

// Fungsi untuk mendapatkan jumlah hari efektif (rata-rata 20 hari kerja)
const getEffectiveDays = (bulanTahun) => {
    const [monthNameLowerCase] = bulanTahun.split('-');
    return effectiveSchoolDays[monthNameLowerCase] || 20;
};

// NEW: Helper function to get class condition data for a given month
const getClassConditionData = (bulanTahun) => {
    let lakiLaki = 0;
    let perempuan = 0;
    
    // Determine the year for the given month
    const [monthNameLowerCase, yearStr] = bulanTahun.split('-');
    const year = parseInt(yearStr);
    const monthIndex = months.findIndex(m => m.toLowerCase() === monthNameLowerCase);
    const monthEnd = new Date(year, monthIndex + 1, 0); // End of the month

    // Filter murid based on their join date and mutation status
    daftarMurid.forEach(murid => {
        // Find latest mutation for this murid
        const latestMutation = daftarMutasi
            .filter(m => m.nisnMurid === murid.nisn)
            .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))[0];

        let isIncluded = true;
        
        // Check if the murid has joined before the end of the report month
        const joinDate = new Date(murid.tanggalMasuk);
        if (joinDate > monthEnd) {
            isIncluded = false;
        }

        // Check if the murid has a 'keluar' mutation before the end of the month
        if (latestMutation && latestMutation.type === 'keluar') {
            const mutationDate = new Date(latestMutation.tanggal);
            if (mutationDate <= monthEnd) {
                isIncluded = false;
            }
        }
        
        if (isIncluded) {
            if (murid.gender.toLowerCase() === 'laki-laki') {
                lakiLaki++;
            } else if (murid.gender.toLowerCase() === 'perempuan') {
                perempuan++;
            }
        }
    });

    return { lakiLaki, perempuan, total: lakiLaki + perempuan };
};


// --- UI Element Selectors ---
const sidebarLinks = document.querySelectorAll('.sidebar ul li');
const appSections = document.querySelectorAll('.app-section');

// Section elements
const dashboardSection = document.getElementById('dashboard');
const biodataWaliKelasSection = document.getElementById('biodata-wali-kelas');
const dataMuridSection = document.getElementById('data-murid');
const programKerjaSection = document.getElementById('program-kerja');
const rekapKehadiranHarianSection = document.getElementById('rekap-kehadiran-harian');
const rekapKehadiranBulananSection = document.getElementById('rekap-kehadiran-bulanan');
const grafikKehadiranSection = document.getElementById('grafik-kehadiran');
const ketuntasanBelajarSection = document.getElementById('ketuntasan-belajar');
const bimbinganMuridSection = document.getElementById('bimbingan-murid');
const mutasiSiswaSection = document.getElementById('mutasi-siswa');
const rekapLaporanSection = document.getElementById('rekap-laporan');

// Form elements
const formBiodata = document.getElementById('formBiodata');
const formDataMurid = document.getElementById('formDataMurid');
const formProgramKerja = document.getElementById('formProgramKerja');
const formKetuntasan = document.getElementById('formKetuntasan');
const formBimbingan = document.getElementById('formBimbingan');
const formMutasiKeluar = document.getElementById('formMutasiKeluar');
const formMutasiMasuk = document.getElementById('formMutasiMasuk');

// Display elements
const biodataDisplay = document.getElementById('biodataDisplay');
const daftarMuridDisplay = document.getElementById('daftarMurid');
const programKerjaDisplay = document.getElementById('programKerjaDisplay');
const dataRekapKehadiran = document.getElementById('dataRekapKehadiran');
const dataKetuntasan = document.getElementById('dataKetuntasan');
const dataBimbingan = document.getElementById('dataBimbingan');
const dataMutasi = document.getElementById('dataMutasi');
const laporanContentToPrint = document.getElementById('laporan-content-to-print'); // elemen target untuk PDF

// Input elements specific to attendance
const bulanInputKehadiranSelect = document.getElementById('bulanInputKehadiran');
const kehadiranBulananInputContainer = document.getElementById('kehadiranBulananInputContainer');
const saveKehadiranBulananBtn = document.getElementById('saveKehadiranBulananBtn');
const bulanRekapKehadiranSelect = document.getElementById('bulanRekapKehadiran');
const grafikTahunPilih = document.getElementById('grafikTahunPilih');
const bulanLaporanSelect = document.getElementById('bulanLaporan');
const cetakPdfBtn = document.getElementById('cetakPdfButton'); // ID tombol cetak PDF

// Input elements for other forms that need murid data
const muridKetuntasanSelect = document.getElementById('muridKetuntasan');
const muridBimbinganSelect = document.getElementById('muridBimbingan');
const muridMutasiKeluarSelect = document.getElementById('muridMutasiKeluar');

let kehadiranChart; // Global variable for Chart.js instance


// --- Functions to Render Data ---

// Render Biodata Wali Kelas
const renderBiodata = () => {
    const biodata = getFromLocalStorage('biodataWaliKelas');
    if (biodata && Object.keys(biodata).length > 0) {
        biodataDisplay.innerHTML = `
            <p><strong>Nama Wali Kelas:</strong> ${biodata.nama || '-'}</p>
            <p><strong>NIP:</strong> ${biodata.nip || '-'}</p>
            <p><strong>Kelas yang Diampu:</strong> ${biodata.kelas || '-'}</p>
            <button class="btn btn-secondary" onclick="editBiodata()">Edit Biodata</button>
        `;
    } else {
        biodataDisplay.innerHTML = '<p>Belum ada data biodata wali kelas. Silakan isi formulir di atas.</p>';
    }
};

const editBiodata = () => {
    const biodata = getFromLocalStorage('biodataWaliKelas');
    if (biodata) {
        document.getElementById('namaWali').value = biodata.nama || '';
        document.getElementById('nipWali').value = biodata.nip || '';
        document.getElementById('kelasAmpu').value = biodata.kelas || '';
    }
};

// Render Daftar Murid
const renderDaftarMurid = () => {
    daftarMurid = getFromLocalStorage('daftarMurid') || []; // Refresh from storage
    if (daftarMurid.length === 0) {
        daftarMuridDisplay.innerHTML = '<p>Belum ada data murid.</p>';
        return;
    }

    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>NISN</th>
                        <th>Jenis Kelamin</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
    `;
    daftarMurid.forEach((murid, index) => {
        const isMutatedOut = daftarMutasi.some(m => m.nisnMurid === murid.nisn && m.type === 'keluar');
        const status = isMutatedOut ? '<span class="status-mutasi-out">Mutasi Keluar</span>' : '<span class="status-aktif">Aktif</span>';

        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${murid.nama}</td>
                <td>${murid.nisn}</td>
                <td>${murid.gender}</td>
                <td>${status}</td>
                <td>
                    <button class="btn delete-btn" data-nisn="${murid.nisn}">Hapus</button>
                </td>
            </tr>
        `;
    });
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    daftarMuridDisplay.innerHTML = tableHTML;

    daftarMuridDisplay.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const nisnToDelete = event.target.dataset.nisn;
            if (confirm(`Apakah Anda yakin ingin menghapus data murid dengan NISN ${nisnToDelete}? Semua data terkait (kehadiran, ketuntasan, bimbingan) juga akan terhapus.`)) {
                daftarMurid = daftarMurid.filter(murid => murid.nisn !== nisnToDelete);
                daftarKehadiranBulanan = daftarKehadiranBulanan.filter(k => k.nisnMurid !== nisnToDelete);
                daftarKetuntasan = daftarKetuntasan.filter(k => k.nisnMurid !== nisnToDelete);
                daftarBimbingan = daftarBimbingan.filter(b => b.nisnMurid !== nisnToDelete);
                daftarMutasi = daftarMutasi.filter(m => m.nisnMurid !== nisnToDelete); // Hapus juga data mutasinya

                saveToLocalStorage('daftarMurid', daftarMurid);
                saveToLocalStorage('daftarKehadiranBulanan', daftarKehadiranBulanan);
                saveToLocalStorage('daftarKetuntasan', daftarKetuntasan);
                saveToLocalStorage('daftarBimbingan', daftarBimbingan);
                saveToLocalStorage('daftarMutasi', daftarMutasi);

                renderDaftarMurid();
                updateKehadiranChart();
                populateMuridSelects();
            }
        });
    });
    populateMuridSelects();
};

// Render Program Kerja
const renderProgramKerja = () => {
    daftarProgramKerja = getFromLocalStorage('daftarProgramKerja') || [];
    if (daftarProgramKerja.length === 0) {
        programKerjaDisplay.innerHTML = '<p>Belum ada program kerja yang ditambahkan.</p>';
        return;
    }

    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Program</th>
                        <th>Bulan Dikerjakan</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
    `;
    daftarProgramKerja.forEach((program, index) => {
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${program.namaProgram}</td>
                <td>${program.bulanDikerjakan.map(bt => {
            const [monthName, year] = bt.split('-');
            return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
        }).join(', ')}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}">Hapus</button>
                </td>
            </tr>
        `;
    });
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    programKerjaDisplay.innerHTML = tableHTML;

    programKerjaDisplay.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const indexToDelete = parseInt(event.target.dataset.index);
            if (confirm(`Apakah Anda yakin ingin menghapus program kerja ini?`)) {
                daftarProgramKerja.splice(indexToDelete, 1);
                saveToLocalStorage('daftarProgramKerja', daftarProgramKerja);
                renderProgramKerja();
            }
        });
    });
};

// --- Rekap Kehadiran Bulanan (Tab baru untuk input) ---
const renderKehadiranBulananInput = (selectedBulanTahun = null) => {
    kehadiranBulananInputContainer.innerHTML = '';
    if (daftarMurid.length === 0) {
        kehadiranBulananInputContainer.innerHTML = '<p>Silakan tambahkan data murid terlebih dahulu di menu "Data Murid".</p>';
        saveKehadiranBulananBtn.style.display = 'none';
        return;
    }
    if (!selectedBulanTahun) {
        kehadiranBulananInputContainer.innerHTML = '<p>Pilih bulan untuk menginput kehadiran.</p>';
        saveKehadiranBulananBtn.style.display = 'none';
        return;
    }
    saveKehadiranBulananBtn.style.display = 'block';

    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>No.</th>
                    <th>Nama Murid</th>
                    <th>NISN</th>
                    <th>Sakit</th>
                    <th>Izin</th>
                    <th>Alfa</th>
                </tr>
            </thead>
            <tbody>
    `;

    daftarMurid.forEach((murid, index) => {
        const existingKehadiran = daftarKehadiranBulanan.find(k =>
            k.nisnMurid === murid.nisn && k.bulanTahun === selectedBulanTahun
        );
        const sakit = existingKehadiran ? existingKehadiran.sakit : 0;
        const izin = existingKehadiran ? existingKehadiran.izin : 0;
        const alfa = existingKehadiran ? existingKehadiran.alfa : 0;

        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${murid.nama}</td>
                <td>${murid.nisn}</td>
                <td><input type="number" data-nisn="${murid.nisn}" data-status="sakit" value="${sakit}" min="0"></td>
                <td><input type="number" data-nisn="${murid.nisn}" data-status="izin" value="${izin}" min="0"></td>
                <td><input type="number" data-nisn="${murid.nisn}" data-status="alfa" value="${alfa}" min="0"></td>
            </tr>
        `;
    });
    tableHTML += `
            </tbody>
        </table>
    `;
    kehadiranBulananInputContainer.innerHTML = tableHTML;
};

// --- Rekapitulasi Kehadiran Bulanan (Untuk menampilkan rekap, bukan input) ---
const renderRekapitulasiKehadiranBulanan = (selectedBulanTahun) => {
    dataRekapKehadiran.innerHTML = '';
    if (!selectedBulanTahun) {
        dataRekapKehadiran.innerHTML = '<p>Pilih bulan untuk melihat rekapitulasi kehadiran.</p>';
        return;
    }
    if (!selectedBulanTahun.includes('-')) {
        console.error("Invalid bulanTahun format:", selectedBulanTahun);
        dataRekapKehadiran.innerHTML = '<p>Format bulan tidak valid.</p>';
        return;
    }

    const [monthNameLowerCase, yearStr] = selectedBulanTahun.split('-');
    const displayMonthName = monthNameLowerCase.charAt(0).toUpperCase() + monthNameLowerCase.slice(1);
    dataRekapKehadiran.innerHTML = `<h4>Rekap Kehadiran Bulan ${displayMonthName} ${yearStr}</h4>`;

    if (daftarMurid.length === 0) {
        dataRekapKehadiran.innerHTML += '<p>Belum ada data murid.</p>';
        return;
    }

    const rekapData = {};
    daftarMurid.forEach(murid => {
        rekapData[murid.nisn] = {
            nama: murid.nama,
            sakit: 0,
            izin: 0,
            alfa: 0,
            hadir: 0
        };
    });

    const kehadiranBulanIni = daftarKehadiranBulanan.filter(k => k.bulanTahun === selectedBulanTahun);
    kehadiranBulanIni.forEach(entry => {
        if (rekapData[entry.nisnMurid]) {
            rekapData[entry.nisnMurid].sakit = Number(entry.sakit);
            rekapData[entry.nisnMurid].izin = Number(entry.izin);
            rekapData[entry.nisnMurid].alfa = Number(entry.alfa);
        }
    });

    const hariEfektif = getEffectiveDays(selectedBulanTahun);
    Object.keys(rekapData).forEach(nisn => {
        const data = rekapData[nisn] || { nama: daftarMurid.find(m => m.nisn === nisn)?.nama || 'Murid Tidak Ditemukan', sakit: 0, izin: 0, alfa: 0, hadir: 0 };
        data.hadir = hariEfektif - (Number(data.sakit) + Number(data.izin) + Number(data.alfa));
        if (data.hadir < 0) data.hadir = 0;
    });

    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>Sakit (hari)</th>
                        <th>Izin (hari)</th>
                        <th>Alfa (hari)</th>
                        <th>Hadir (hari)</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
    `;

    daftarMurid.forEach((murid, index) => {
        const data = rekapData[murid.nisn] || { nama: murid.nama, sakit: 0, izin: 0, alfa: 0, hadir: 0 };
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${data.nama}</td>
                <td>${data.sakit}</td>
                <td>${data.izin}</td>
                <td>${data.alfa}</td>
                <td>${data.hadir}</td>
                <td>
                    <button class="btn delete-btn" data-nisn="${murid.nisn}" data-bulan="${selectedBulanTahun}">Hapus</button>
                </td>
            </tr>
        `;
    });

    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    dataRekapKehadiran.innerHTML += tableHTML;

    dataRekapKehadiran.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const nisnToDelete = event.target.dataset.nisn;
            const bulanToDelete = event.target.dataset.bulan;

            if (confirm(`Apakah Anda yakin ingin menghapus rekap kehadiran untuk ${nisnToDelete} pada bulan ${bulanToDelete}?`)) {
                daftarKehadiranBulanan = daftarKehadiranBulanan.filter(k =>
                    !(k.nisnMurid === nisnToDelete && k.bulanTahun === bulanToDelete)
                );
                saveToLocalStorage('daftarKehadiranBulanan', daftarKehadiranBulanan);
                renderRekapitulasiKehadiranBulanan(bulanToDelete);
                updateKehadiranChart();
            }
        });
    });
};

// NEW: Helper function to get the chart data
const getKehadiranChartData = () => {
    const chartLabels = [];
    const chartDataSakit = [];
    const chartDataIzin = [];
    const chartDataAlfa = [];
    const activeMonths = [];

    // Get all months in the academic year
    for (let i = 0; i <= 5; i++) activeMonths.push(`${months[i].toLowerCase()}-${academicYearStart}`);
    for (let i = 6; i <= 11; i++) activeMonths.push(`${months[i].toLowerCase()}-${academicYearEnd}`);

    activeMonths.forEach(bulanTahunKey => {
        const [monthNameLowerCase, yearStr] = bulanTahunKey.split('-');
        const displayMonthName = monthNameLowerCase.charAt(0).toUpperCase() + monthNameLowerCase.slice(1);
        chartLabels.push(`${displayMonthName} ${yearStr}`);

        let totalSakitBulanIni = 0;
        let totalIzinBulanIni = 0;
        let totalAlfaBulanIni = 0;
        daftarKehadiranBulanan.filter(k => k.bulanTahun === bulanTahunKey)
            .forEach(k => {
                totalSakitBulanIni += Number(k.sakit);
                totalIzinBulanIni += Number(k.izin);
                totalAlfaBulanIni += Number(k.alfa);
            });
        chartDataSakit.push(totalSakitBulanIni);
        chartDataIzin.push(totalIzinBulanIni);
        chartDataAlfa.push(totalAlfaBulanIni);
    });

    return {
        labels: chartLabels,
        datasets: [{
            label: 'Sakit',
            data: chartDataSakit,
            backgroundColor: 'rgba(231, 76, 60, 0.7)',
            borderColor: 'rgba(231, 76, 60, 1)',
            borderWidth: 1
        }, {
            label: 'Izin',
            data: chartDataIzin,
            backgroundColor: 'rgba(52, 152, 219, 0.7)',
            borderColor: 'rgba(52, 152, 219, 1)',
            borderWidth: 1
        }, {
            label: 'Alfa',
            data: chartDataAlfa,
            backgroundColor: 'rgba(241, 196, 15, 0.7)',
            borderColor: 'rgba(241, 196, 15, 1)',
            borderWidth: 1
        }]
    };
};

// --- Update Grafik Kehadiran ---
const updateKehadiranChart = () => {
    if (kehadiranChart) {
        kehadiranChart.destroy();
    }
    const selectedTahun = '2025/2026'; // Fixed to the academic year
    if (!selectedTahun) {
        const ctx = document.getElementById('kehadiranChart');
        if (ctx) ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
        return;
    }

    const chartData = getKehadiranChartData(); // This function already exists
    const ctx = document.getElementById('kehadiranChart');
    if (ctx) {
        kehadiranChart = new Chart(ctx, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        stacked: true,
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: 'var(--text-color-light)' }
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        title: { display: true, text: 'Jumlah Hari', color: 'var(--text-color-light)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: 'var(--text-color-light)' }
                    }
                },
                plugins: {
                    legend: { labels: { color: 'var(--text-color-light)' } },
                    tooltip: {
                        callbacks: {
                            footer: (tooltipItems) => {
                                let total = 0;
                                tooltipItems.forEach(tooltipItem => { total += Number(tooltipItem.parsed.y); });
                                return 'Total: ' + total;
                            }
                        }
                    }
                }
            }
        });
    }
};

// Render Ketuntasan Belajar
const renderKetuntasanBelajar = () => {
    daftarKetuntasan = getFromLocalStorage('daftarKetuntasan') || [];
    if (daftarKetuntasan.length === 0) {
        dataKetuntasan.innerHTML = '<p>Belum ada data ketuntasan belajar.</p>';
        return;
    }
    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>NISN</th>
                        <th>Mata Pelajaran</th>
                        <th>Tanggal Perbaikan</th>
                        <th>Nilai Awal</th>
                        <th>KKTP</th>
                        <th>Nilai Akhir</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
    `;
    daftarKetuntasan.forEach((data, index) => {
        const murid = daftarMurid.find(m => m.nisn === data.nisnMurid);
        const status = Number(data.nilaiAkhir) >= Number(data.kktp) ? '<span class="status-tuntas">Tuntas</span>' : '<span class="status-belum-tuntas">Belum Tuntas</span>';
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${murid ? murid.nama : 'Murid Tidak Ditemukan'}</td>
                <td>${data.nisnMurid}</td>
                <td>${data.mapel}</td>
                <td>${data.tanggalPerbaikan || '-'}</td>
                <td>${data.nilaiAwal}</td>
                <td>${data.kktp}</td>
                <td>${data.nilaiAkhir}</td>
                <td>${status}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}">Hapus</button>
                </td>
            </tr>
        `;
    });
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    dataKetuntasan.innerHTML = tableHTML;
    dataKetuntasan.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const indexToDelete = parseInt(event.target.dataset.index);
            if (confirm(`Apakah Anda yakin ingin menghapus data ketuntasan ini?`)) {
                daftarKetuntasan.splice(indexToDelete, 1);
                saveToLocalStorage('daftarKetuntasan', daftarKetuntasan);
                renderKetuntasanBelajar();
            }
        });
    });
};

// Render Bimbingan Murid
const renderBimbinganMurid = () => {
    daftarBimbingan = getFromLocalStorage('daftarBimbingan') || [];
    if (daftarBimbingan.length === 0) {
        dataBimbingan.innerHTML = '<p>Belum ada data bimbingan murid.</p>';
        return;
    }
    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>NISN</th>
                        <th>Tanggal Kasus</th>
                        <th>Bentuk Pelanggaran/Masalah</th>
                        <th>Tindak Lanjut</th>
                        <th>Keterangan</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
    `;
    daftarBimbingan.forEach((data, index) => {
        const murid = daftarMurid.find(m => m.nisn === data.nisnMurid);
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${murid ? murid.nama : 'Murid Tidak Ditemukan'}</td>
                <td>${data.nisnMurid}</td>
                <td>${data.tanggalKasus}</td>
                <td>${data.bentukPelanggaran}</td>
                <td>${data.tindakLanjut}</td>
                <td>${data.keterangan || '-'}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}">Hapus</button>
                </td>
            </tr>
        `;
    });
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    dataBimbingan.innerHTML = tableHTML;
    dataBimbingan.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const indexToDelete = parseInt(event.target.dataset.index);
            if (confirm(`Apakah Anda yakin ingin menghapus data bimbingan ini?`)) {
                daftarBimbingan.splice(indexToDelete, 1);
                saveToLocalStorage('daftarBimbingan', daftarBimbingan);
                renderBimbinganMurid();
            }
        });
    });
};

// Render Mutasi Siswa
const renderMutasiSiswa = () => {
    daftarMutasi = getFromLocalStorage('daftarMutasi') || [];
    if (daftarMutasi.length === 0) {
        dataMutasi.innerHTML = '<p>Belum ada data mutasi siswa.</p>';
        return;
    }

    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>NISN</th>
                        <th>Jenis Mutasi</th>
                        <th>Tanggal</th>
                        <th>Keterangan</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
    `;

    daftarMutasi.forEach((data, index) => {
        const murid = daftarMurid.find(m => m.nisn === data.nisnMurid);
        const namaMuridDisplay = murid ? murid.nama : data.namaMurid || 'Murid Tidak Ditemukan';
        const keterangan = data.type === 'keluar' ? `Tujuan: ${data.tujuan}` : `Asal: ${data.asalSekolah}`;

        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${namaMuridDisplay}</td>
                <td>${data.nisnMurid}</td>
                <td>${data.type === 'keluar' ? 'Keluar' : 'Masuk'}</td>
                <td>${data.tanggal}</td>
                <td>${keterangan}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}">Hapus</button>
                </td>
            </tr>
        `;
    });
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    dataMutasi.innerHTML = tableHTML;

    dataMutasi.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const indexToDelete = parseInt(event.target.dataset.index);
            if (confirm(`Apakah Anda yakin ingin menghapus data mutasi ini?`)) {
                const mutasiRecord = daftarMutasi[indexToDelete];
                if (mutasiRecord.type === 'masuk') {
                    daftarMurid = daftarMurid.filter(m => m.nisn !== mutasiRecord.nisnMurid);
                    saveToLocalStorage('daftarMurid', daftarMurid);
                    renderDaftarMurid();
                }
                daftarMutasi.splice(indexToDelete, 1);
                saveToLocalStorage('daftarMutasi', daftarMutasi);
                renderMutasiSiswa();
            }
        });
    });
};


// --- Fungsi untuk mengisi dropdown murid di form lain ---
const populateMuridSelects = () => {
    const muridSelects = [
        muridKetuntasanSelect,
        muridBimbinganSelect,
        muridMutasiKeluarSelect
    ];

    muridSelects.forEach(select => {
        if (!select) return;
        select.innerHTML = '<option value="">Pilih Murid</option>';
        daftarMurid.filter(murid => !daftarMutasi.some(m => m.nisnMurid === murid.nisn && m.type === 'keluar'))
            .forEach(murid => {
                const option = document.createElement('option');
                option.value = murid.nisn;
                option.textContent = `${murid.nama} (${murid.nisn})`;
                select.appendChild(option);
            });
    });
};

// NEW: Helper function to get summary data for the chart table
const getChartSummaryData = () => {
    const chartSummaryData = [];
    const activeMonths = [];

    // Get all months in the academic year
    for (let i = 0; i <= 5; i++) activeMonths.push(`${months[i].toLowerCase()}-${academicYearStart}`);
    for (let i = 6; i <= 11; i++) activeMonths.push(`${months[i].toLowerCase()}-${academicYearEnd}`);

    activeMonths.forEach(bulanTahunKey => {
        let totalSakit = 0;
        let totalIzin = 0;
        let totalAlfa = 0;

        daftarKehadiranBulanan.filter(k => k.bulanTahun === bulanTahunKey)
            .forEach(k => {
                totalSakit += Number(k.sakit);
                totalIzin += Number(k.izin);
                totalAlfa += Number(k.alfa);
            });

        const [monthNameLowerCase, yearStr] = bulanTahunKey.split('-');
        const displayMonthName = monthNameLowerCase.charAt(0).toUpperCase() + monthNameLowerCase.slice(1);

        if (totalSakit > 0 || totalIzin > 0 || totalAlfa > 0) {
            chartSummaryData.push({
                bulan: `${displayMonthName} ${yearStr}`,
                sakit: totalSakit,
                izin: totalIzin,
                alfa: totalAlfa
            });
        }
    });

    return chartSummaryData;
};


// --- NEW FUNCTION: Render Comprehensive Monthly Report Content ---
const renderMonthlyReportContent = (bulanTahun) => {
    laporanContentToPrint.innerHTML = '';

    if (!bulanTahun) {
        laporanContentToPrint.innerHTML = '<p>Pilih bulan di atas untuk melihat laporan dan mencetak PDF.</p>';
        return;
    }
    if (!bulanTahun.includes('-')) {
        laporanContentToPrint.innerHTML = '<p>Format bulan yang dipilih tidak valid.</p>';
        console.error('Invalid `bulanTahun` format in renderMonthlyReportContent:', bulanTahun);
        return;
    }

    const [monthNameLowerCase, yearStr] = bulanTahun.split('-');
    const displayMonthName = monthNameLowerCase.charAt(0).toUpperCase() + monthNameLowerCase.slice(1);
    const waliKelasBiodata = getFromLocalStorage('biodataWaliKelas') || {};

    // --- Start Building HTML for PDF ---
    let reportHTML = `
        <style>
            .pdf-report {
                background-color: #fff;
                font-family: 'Times New Roman', serif;
                font-size: 11pt;
                color: #000;
                line-height: 1.5;
                margin: 0 auto;
                padding: 20px;
            }
            .pdf-report h2, .pdf-report h3, .pdf-report h4 {
                text-align: center;
                margin-bottom: 10px;
                color: #000;
            }
            .pdf-report h2 { font-size: 18pt; margin-top: 20px; }
            .pdf-report h3 { font-size: 14pt; margin-top: 15px; }
            .pdf-report h4 { font-size: 12pt; margin-top: 10px; }
            .pdf-report table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 15px;
                font-size: 10pt;
            }
            .pdf-report th, .pdf-report td {
                border: 1px solid #000;
                padding: 8px;
                text-align: left;
            }
            .pdf-report th {
                font-weight: bold;
                background-color: #fff;
            }
            .pdf-report .section-title {
                margin-top: 25px;
                margin-bottom: 10px;
                font-weight: bold;
                font-size: 13pt;
                border-bottom: 1px solid #ccc;
                padding-bottom: 5px;
            }
            .pdf-report .summary-box {
                border: 1px solid #ddd;
                padding: 10px;
                margin-top: 10px;
                background-color: #f9f9f9;
            }
            .pdf-report .signature-block {
                margin-top: 50px;
                display: flex;
                justify-content: flex-end;
            }
            .pdf-report .signature-item {
                width: 50%;
                text-align: center;
            }
            .pdf-report .signature-line {
                margin-top: 60px;
                border-bottom: 1px solid #000;
                width: 80%;
                margin-left: auto;
                margin-right: auto;
            }
        </style>
        <div class="pdf-report">
            <h2 style="text-transform: uppercase;">Laporan Bulanan Wali Kelas ${waliKelasBiodata.kelas || ''}</h2>
            <h3>SMK N 1 CILAKU CIANJUR</h3>
            <h4>Bulan: ${displayMonthName} ${yearStr}</h4>
            <br>
    `;

    // --- Bagian 1: Rekapitulasi Kehadiran Murid (Top 3 Murid Tidak Hadir) ---
    reportHTML += `<div class="section-title">I. Rekapitulasi Kehadiran Murid (Top 3 Ketidakhadiran)</div>`;
    if (daftarMurid.length === 0) {
        reportHTML += '<p>Belum ada data murid.</p>';
    } else {
        const rekapDataKehadiran = [];
        const hariEfektif = Number(getEffectiveDays(bulanTahun));

        // Populate rekapDataKehadiran with absence totals
        daftarMurid.forEach(murid => {
            const kehadiranBulanIni = daftarKehadiranBulanan.find(k => k.nisnMurid === murid.nisn && k.bulanTahun === bulanTahun);
            const sakit = Number(kehadiranBulanIni ? kehadiranBulanIni.sakit : 0);
            const izin = Number(kehadiranBulanIni ? kehadiranBulanIni.izin : 0);
            const alfa = Number(kehadiranBulanIni ? kehadiranBulanIni.alfa : 0);
            const totalTidakHadir = sakit + izin + alfa;

            if (totalTidakHadir > 0) {
                rekapDataKehadiran.push({
                    nama: murid.nama,
                    sakit,
                    izin,
                    alfa,
                    hadir: hariEfektif - totalTidakHadir,
                    totalTidakHadir
                });
            }
        });

        // Sort by total absence in descending order and take the top 3
        rekapDataKehadiran.sort((a, b) => Number(b.totalTidakHadir) - Number(a.totalTidakHadir));
        const top3Kehadiran = rekapDataKehadiran.slice(0, 3);

        if (top3Kehadiran.length === 0) {
            reportHTML += '<p>Tidak ada murid yang tidak hadir pada bulan ini.</p>';
        } else {
            reportHTML += `
                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Nama Murid</th>
                            <th>Sakit (hari)</th>
                            <th>Izin (hari)</th>
                            <th>Alfa (hari)</th>
                            <th>Total Tidak Hadir</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            top3Kehadiran.forEach((data, index) => {
                reportHTML += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${data.nama}</td>
                        <td>${data.sakit}</td>
                        <td>${data.izin}</td>
                        <td>${data.alfa}</td>
                        <td>${data.totalTidakHadir}</td>
                    </tr>
                `;
            });
            reportHTML += `
                    </tbody>
                </table>
            `;
        }
    }

    // --- Bagian 2: Grafik Kehadiran ---
    reportHTML += `<div class="section-title" style="page-break-before: always;">II. Grafik Kehadiran Murid</div>`;

    // Create a temporary canvas element to render the chart
    const tempChartCanvas = document.createElement('canvas');
    tempChartCanvas.style.width = '1000px';
    tempChartCanvas.style.height = '600px';
    tempChartCanvas.style.display = 'none';
    document.body.appendChild(tempChartCanvas);

    const chartData = getKehadiranChartData(); // This function already exists
    new Chart(tempChartCanvas.getContext('2d'), {
        type: 'bar',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    stacked: true,
                    grid: { color: 'rgba(0, 0, 0, 0.1)' },
                    ticks: { color: '#000' }
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    title: { display: true, text: 'Jumlah Hari', color: '#000' },
                    grid: { color: 'rgba(0, 0, 0, 0.1)' },
                    ticks: { color: '#000' }
                }
            },
            plugins: {
                legend: { labels: { color: '#000' } },
                tooltip: {
                    callbacks: {
                        footer: (tooltipItems) => {
                            let total = 0;
                            tooltipItems.forEach(tooltipItem => { total += Number(tooltipItem.parsed.y); });
                            return 'Total: ' + total;
                        }
                    }
                }
            }
        }
    });

    const chartImgData = tempChartCanvas.toDataURL('image/png');
    reportHTML += `<div style="text-align: center; margin-top: 20px;"><img src="${chartImgData}" style="width: 100%; height: auto; max-width: 500px;" alt="Grafik Kehadiran Murid"></div>`;
    document.body.removeChild(tempChartCanvas);

    // Add a summary table for the chart data
    const chartSummaryData = getChartSummaryData(); // This function already exists
    if (chartSummaryData.length > 0) {
        reportHTML += `
            <div style="margin-top: 20px;">
                <h4>Tabel Ringkasan Grafik Kehadiran Murid</h4>
                <table>
                    <thead>
                        <tr>
                            <th>Bulan</th>
                            <th>Sakit (hari)</th>
                            <th>Izin (hari)</th>
                            <th>Alfa (hari)</th>
                            <th>Total (hari)</th>
                        </tr>
                    </thead>
                    <tbody>
         `;
        chartSummaryData.forEach(item => {
            const total = Number(item.sakit) + Number(item.izin) + Number(item.alfa);
            reportHTML += `
                 <tr>
                     <td>${item.bulan}</td>
                     <td>${item.sakit}</td>
                     <td>${item.izin}</td>
                     <td>${item.alfa}</td>
                     <td>${total}</td>
                 </tr>
             `;
        });
        reportHTML += `
                    </tbody>
                </table>
            </div>
         `;
    }

    // --- Bagian 3: Ringkasan Program Kerja ---
    reportHTML += `<div class="section-title" style="page-break-before: always;">III. Ringkasan Program Kerja</div>`;
    const programsThisMonth = daftarProgramKerja.filter(p => p.bulanDikerjakan.includes(bulanTahun));
    if (programsThisMonth.length === 0) {
        reportHTML += '<p>Tidak ada program kerja yang tercatat untuk bulan ini.</p>';
    } else {
        reportHTML += `
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Program</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
        `;
        programsThisMonth.forEach((program, index) => {
            reportHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${program.namaProgram}</td>
                    <td>Sedang Berjalan/Terlaksana</td>
                </tr>
            `;
        });
        reportHTML += `
                </tbody>
            </table>
        `;
    }

    // --- Bagian 4: Ringkasan Ketuntasan Belajar ---
    reportHTML += `<div class="section-title">IV. Ringkasan Ketuntasan Belajar</div>`;
    const ketuntasanBulanIni = daftarKetuntasan.filter(k => {
        const d = new Date(k.tanggalPerbaikan);
        if (isNaN(d.getTime())) return false;

        const k_bulan = d.toLocaleString('id-ID', { month: 'long' }).toLowerCase();
        const k_tahun = d.getFullYear();

        const [targetMonthName, targetYear] = bulanTahun.split('-');

        return k_bulan === targetMonthName && k_tahun == targetYear;
    });

    if (ketuntasanBulanIni.length === 0) {
        reportHTML += '<p>Tidak ada data ketuntasan belajar yang tercatat untuk bulan ini.</p>';
    } else {
        reportHTML += `
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>Mata Pelajaran</th>
                        <th>Nilai Akhir</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
        `;
        ketuntasanBulanIni.forEach((data, index) => {
            const murid = daftarMurid.find(m => m.nisn === data.nisnMurid);
            const status = Number(data.nilaiAkhir) >= Number(data.kktp) ? 'Tuntas' : 'Belum Tuntas';
            reportHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${murid ? murid.nama : 'Murid Tidak Ditemukan'}</td>
                    <td>${data.mapel}</td>
                    <td>${data.nilaiAkhir}</td>
                    <td>${status}</td>
                </tr>
            `;
        });
        reportHTML += `
                </tbody>
            </table>
        `;
    }

    // --- Bagian 5: Ringkasan Bimbingan Murid (Buku Kasus) ---
    reportHTML += `<div class="section-title">V. Ringkasan Bimbingan Murid (Buku Kasus)</div>`;
    const bimbinganBulanIni = daftarBimbingan.filter(b => {
        const d = new Date(b.tanggalKasus);
        if (isNaN(d.getTime())) return false;

        const b_bulan = d.toLocaleString('id-ID', { month: 'long' }).toLowerCase();
        const b_tahun = d.getFullYear();

        const [targetMonthName, targetYear] = bulanTahun.split('-');

        return b_bulan === targetMonthName && b_tahun == targetYear;
    });

    if (bimbinganBulanIni.length === 0) {
        reportHTML += '<p>Tidak ada data bimbingan murid yang tercatat untuk bulan ini.</p>';
    } else {
        reportHTML += `
            <table>
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Nama Murid</th>
                        <th>Tanggal Kasus</th>
                        <th>Bentuk Pelanggaran/Masalah</th>
                        <th>Tindak Lanjut</th>
                    </tr>
                </thead>
                <tbody>
        `;
        bimbinganBulanIni.forEach((data, index) => {
            const murid = daftarMurid.find(m => m.nisn === data.nisnMurid);
            reportHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${murid ? murid.nama : 'Murid Tidak Ditemukan'}</td>
                    <td>${data.tanggalKasus}</td>
                    <td>${data.bentukPelanggaran}</td>
                    <td>${data.tindakLanjut}</td>
                </tr>
            `;
        });
        reportHTML += `
                </tbody>
            </table>
        `;
    }

    // --- Bagian Baru: Rekap Kondisi Kelas ---
    reportHTML += `<div class="section-title" style="page-break-before: always;">VI. Rekap Kondisi Kelas</div>`;
    
    // Get data for current month
    const kondisiKelasBulanIni = getClassConditionData(bulanTahun);

    // Get data for previous month
    let previousMonthBulanTahun;
    const [currentMonthName, currentYearStr] = bulanTahun.split('-');
    const currentYear = parseInt(currentYearStr);
    const currentMonthIndex = months.findIndex(m => m.toLowerCase() === currentMonthName);
    
    if (currentMonthIndex > 0) {
        // Regular previous month in the same year
        previousMonthBulanTahun = `${months[currentMonthIndex - 1].toLowerCase()}-${currentYear}`;
    } else {
        // Handle transition from Juli to Juni of the previous academic year
        previousMonthBulanTahun = `juni-${currentYear - 1}`;
    }
    const kondisiKelasBulanLalu = getClassConditionData(previousMonthBulanTahun);

    reportHTML += `
        <table>
            <thead>
                <tr>
                    <th>Kondisi</th>
                    <th>Jumlah Laki-laki</th>
                    <th>Jumlah Perempuan</th>
                    <th>Jumlah Keseluruhan</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Bulan Lalu (${previousMonthBulanTahun.split('-')[0].charAt(0).toUpperCase() + previousMonthBulanTahun.split('-')[0].slice(1)})</td>
                    <td>${kondisiKelasBulanLalu.lakiLaki}</td>
                    <td>${kondisiKelasBulanLalu.perempuan}</td>
                    <td>${kondisiKelasBulanLalu.total}</td>
                </tr>
                <tr>
                    <td>Bulan Berjalan (${displayMonthName})</td>
                    <td>${kondisiKelasBulanIni.lakiLaki}</td>
                    <td>${kondisiKelasBulanIni.perempuan}</td>
                    <td>${kondisiKelasBulanIni.total}</td>
                </tr>
            </tbody>
        </table>
    `;
    
    // Add summary of mutations this month
    const mutasiBulanIni = daftarMutasi.filter(m => {
        const d = new Date(m.tanggal);
        if (isNaN(d.getTime())) return false;
        const m_bulan = d.toLocaleString('id-ID', { month: 'long' }).toLowerCase();
        const m_tahun = d.getFullYear();
        const [targetMonthName, targetYear] = bulanTahun.split('-');
        return m_bulan === targetMonthName && m_tahun == targetYear;
    });

    if (mutasiBulanIni.length > 0) {
        reportHTML += `
            <h4>Perubahan (Mutasi) pada Bulan Ini:</h4>
            <ul>
        `;
        mutasiBulanIni.forEach(m => {
            const murid = daftarMurid.find(murid => murid.nisn === m.nisnMurid);
            const nama = murid ? murid.nama : m.namaMurid; // Use murid's name if found
            if (m.type === 'keluar') {
                reportHTML += `<li>Mutasi Keluar: ${nama} (${m.nisnMurid}) ke ${m.tujuan}.</li>`;
            } else {
                reportHTML += `<li>Mutasi Masuk: ${nama} (${m.nisnMurid}) dari ${m.asalSekolah}.</li>`;
            }
        });
        reportHTML += `</ul>`;
    } else {
        reportHTML += `<p>Tidak ada perubahan (mutasi) siswa pada bulan ini.</p>`;
    }

    // --- Bagian Baru: Persentase Kehadiran ---
    reportHTML += `<div class="section-title">VII. Persentase Kehadiran</div>`;
    const totalEffectiveDays = Number(getEffectiveDays(bulanTahun));
    const totalStudents = Number(kondisiKelasBulanIni.total);
    
    let totalKetidakhadiran = 0;
    const kehadiranBulanIni = daftarKehadiranBulanan.filter(k => k.bulanTahun === bulanTahun);

    kehadiranBulanIni.forEach(data => {
        totalKetidakhadiran += (Number(data.sakit) + Number(data.izin) + Number(data.alfa));
    });
    
    const totalHariIdeal = totalEffectiveDays * totalStudents;
    const totalHariHadirSeluruhSiswa = totalHariIdeal - totalKetidakhadiran;
    
    let kehadiranPercentage = 0;
    if (totalHariIdeal > 0) {
        kehadiranPercentage = (totalHariHadirSeluruhSiswa / totalHariIdeal) * 100;
    }
    
    reportHTML += `
        <p>Berdasarkan rekapitulasi kehadiran pada bulan ${displayMonthName}, berikut adalah persentase kehadiran siswa:</p>
        <table>
            <tbody>
                <tr>
                    <td>Jumlah Hari Efektif</td>
                    <td>: ${totalEffectiveDays} hari</td>
                </tr>
                <tr>
                    <td>Jumlah Siswa</td>
                    <td>: ${totalStudents} orang</td>
                </tr>
                <tr>
                    <td>Total Hari Hadir Seluruh Siswa</td>
                    <td>: **${totalHariHadirSeluruhSiswa > 0 ? totalHariHadirSeluruhSiswa : 0} hari**</td>
                </tr>
                <tr>
                    <td>Persentase Kehadiran</td>
                    <td>: **${kehadiranPercentage.toFixed(2)}%**</td>
                </tr>
            </tbody>
        </table>
    `;


    // --- Bagian Tanda Tangan (adjust numbering and add page break) ---
    const today = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = today.toLocaleDateString('id-ID', options);

    reportHTML += `
        <div class="signature-block" style="page-break-before: always;">
            <div class="signature-item">
                <p>Cianjur, ${formattedDate}</p>
                <p>Wali Kelas ${waliKelasBiodata.kelas || ''}</p>
                <div class="signature-line"></div>
                <p>${waliKelasBiodata.nama || '(Nama Wali Kelas)'}</p>
                <p>NIP. ${waliKelasBiodata.nip || '-'}</p>
            </div>
        </div>
        </div>
    `;

    laporanContentToPrint.innerHTML = reportHTML;
};


// --- PDF Generation Logic ---
const generatePdfReport = (bulanTahun) => {
    if (!bulanTahun || bulanTahun === '') {
        alert('Tidak ada konten laporan untuk dicetak. Pastikan Anda sudah memilih bulan dan data sudah terisi.');
        return;
    }
    renderMonthlyReportContent(bulanTahun);

    if (!laporanContentToPrint || laporanContentToPrint.innerHTML.trim() === '' || laporanContentToPrint.innerText.trim() === 'Pilih bulan di atas untuk melihat laporan dan mencetak PDF.') {
        alert('Tidak ada konten laporan untuk dicetak. Pastikan Anda sudah memilih bulan dan data sudah terisi.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'pt', 'a4');

    html2canvas(laporanContentToPrint, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 595;
        const pageHeight = 842;
        const imgHeight = canvas.height * imgWidth / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;
        let padding = 40;

        doc.addImage(imgData, 'PNG', padding, padding, imgWidth - (2 * padding), imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            doc.addPage();
            doc.addImage(imgData, 'PNG', padding, position + padding, imgWidth - (2 * padding), imgHeight);
            heightLeft -= pageHeight;
        }

        const [monthNameLowerCase, yearStr] = bulanTahun.split('-');
        const displayMonthName = monthNameLowerCase.charAt(0).toUpperCase() + monthNameLowerCase.slice(1);
        doc.save(`Laporan_Wali_Kelas_${displayMonthName}_${yearStr}.pdf`);
        laporanContentToPrint.innerHTML = '<p>Pilih bulan di atas untuk melihat laporan dan mencetak PDF.</p>';
    }).catch(error => {
        console.error('Error generating PDF:', error);
        alert('Gagal membuat PDF. Periksa konsol untuk detail error.');
    });
};


// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    renderBiodata();
    renderDaftarMurid();
    renderProgramKerja();
    renderKetuntasanBelajar();
    renderBimbinganMurid();
    renderMutasiSiswa();
    populateMonthSelect('bulanInputKehadiran');
    populateMonthSelect('bulanRekapKehadiran');
    populateMonthSelect('bulanLaporan');
    populateMonthCheckboxes();
    populateMuridSelects();

    updateDashboardSummary();

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const targetSectionId = link.dataset.section;

            appSections.forEach(section => { section.classList.remove('active-section'); });
            sidebarLinks.forEach(item => { item.classList.remove('active'); });

            document.getElementById(targetSectionId).classList.add('active-section');
            link.classList.add('active');

            if (targetSectionId === 'biodata-wali-kelas') renderBiodata();
            if (targetSectionId === 'data-murid') renderDaftarMurid();
            if (targetSectionId === 'program-kerja') renderProgramKerja();
            if (targetSectionId === 'rekap-kehadiran-harian') {
                populateMonthSelect('bulanInputKehadiran');
                renderKehadiranBulananInput(bulanInputKehadiranSelect.value);
            }
            if (targetSectionId === 'rekap-kehadiran-bulanan') {
                populateMonthSelect('bulanRekapKehadiran');
                renderRekapitulasiKehadiranBulanan(bulanRekapKehadiranSelect.value);
            }
            if (targetSectionId === 'grafik-kehadiran') {
                const currentYearOption = document.querySelector('#grafikTahunPilih option[value="2025/2026"]');
                if (!currentYearOption) {
                    const option = document.createElement('option');
                    option.value = '2025/2026';
                    option.textContent = '2025/2026';
                    grafikTahunPilih.appendChild(option);
                }
                grafikTahunPilih.value = '2025/2026';
                updateKehadiranChart();
            }
            if (targetSectionId === 'ketuntasan-belajar') {
                populateMuridSelects();
                renderKetuntasanBelajar();
            }
            if (targetSectionId === 'bimbingan-murid') {
                populateMuridSelects();
                renderBimbinganMurid();
            }
            if (targetSectionId === 'mutasi-siswa') {
                populateMuridSelects();
                renderMutasiSiswa();
            }
            if (targetSectionId === 'rekap-laporan') {
                populateMonthSelect('bulanLaporan');
                if (laporanContentToPrint) {
                    laporanContentToPrint.innerHTML = '<p>Pilih bulan di atas untuk melihat laporan dan mencetak PDF.</p>';
                }
            }
            updateDashboardSummary();
        });
    });

    if (formBiodata) {
        formBiodata.addEventListener('submit', (event) => {
            event.preventDefault();
            const nama = document.getElementById('namaWali').value;
            const nip = document.getElementById('nipWali').value;
            const kelas = document.getElementById('kelasAmpu').value;
            daftarBiodata = { nama, nip, kelas };
            saveToLocalStorage('biodataWaliKelas', daftarBiodata);
            renderBiodata();
            alert('Biodata Wali Kelas berhasil disimpan!');
        });
    }

    if (formDataMurid) {
        formDataMurid.addEventListener('submit', (event) => {
            event.preventDefault();
            const nama = document.getElementById('namaMurid').value;
            const nisn = document.getElementById('nisnMurid').value;
            const gender = document.getElementById('genderMurid').value;
            if (daftarMurid.some(murid => murid.nisn === nisn)) {
                alert('NISN ini sudah terdaftar. Gunakan NISN yang berbeda.');
                return;
            }
            daftarMurid.push({ nama, nisn, gender });
            saveToLocalStorage('daftarMurid', daftarMurid);
            renderDaftarMurid();
            updateDashboardSummary();
            formDataMurid.reset();
            alert('Data murid berhasil ditambahkan!');
        });
    }

    if (formProgramKerja) {
        formProgramKerja.addEventListener('submit', (event) => {
            event.preventDefault();
            const namaProgram = document.getElementById('namaProgram').value;
            const bulanElements = document.querySelectorAll('#bulanProgramKerja input[type="checkbox"]:checked');
            const bulanDikerjakan = Array.from(bulanElements).map(el => el.value);
            if (bulanDikerjakan.length === 0) {
                alert('Pilih setidaknya satu bulan untuk program kerja.');
                return;
            }
            daftarProgramKerja.push({ namaProgram, bulanDikerjakan });
            saveToLocalStorage('daftarProgramKerja', daftarProgramKerja);
            renderProgramKerja();
            updateDashboardSummary();
            formProgramKerja.reset();
            bulanElements.forEach(el => el.checked = false);
            alert('Program kerja berhasil ditambahkan!');
        });
    }

    if (formKetuntasan) {
        formKetuntasan.addEventListener('submit', (event) => {
            event.preventDefault();
            const nisnMurid = document.getElementById('muridKetuntasan').value;
            const mapel = document.getElementById('mapelKetuntasan').value;
            const tanggalPerbaikan = document.getElementById('tanggalPerbaikan').value;
            const nilaiAwal = parseInt(document.getElementById('nilaiAwal').value) || 0;
            const kktp = parseInt(document.getElementById('kktpKetuntasan').value) || 0;
            const nilaiAkhir = parseInt(document.getElementById('nilaiAkhir').value) || 0;
            const existingEntry = daftarKetuntasan.find(item => item.nisnMurid === nisnMurid && item.mapel.toLowerCase() === mapel.toLowerCase());
            if (existingEntry) {
                alert(`Data ketuntasan untuk ${mapel} pada murid ini sudah ada. Silakan edit atau hapus yang sudah ada.`);
                return;
            }
            daftarKetuntasan.push({
                nisnMurid, mapel, tanggalPerbaikan, nilaiAwal, kktp, nilaiAkhir
            });
            saveToLocalStorage('daftarKetuntasan', daftarKetuntasan);
            renderKetuntasanBelajar();
            formKetuntasan.reset();
            alert('Data ketuntasan berhasil disimpan!');
        });
    }

    if (formBimbingan) {
        formBimbingan.addEventListener('submit', (event) => {
            event.preventDefault();
            const nisnMurid = document.getElementById('muridBimbingan').value;
            const tanggalKasus = document.getElementById('tanggalKasus').value;
            const bentukPelanggaran = document.getElementById('bentukPelanggaran').value;
            const tindakLanjut = document.getElementById('tindakLanjut').value;
            const keterangan = document.getElementById('keteranganBimbingan').value;

            daftarBimbingan.push({
                nisnMurid, tanggalKasus, bentukPelanggaran, tindakLanjut, keterangan
            });
            saveToLocalStorage('daftarBimbingan', daftarBimbingan);
            renderBimbinganMurid();
            updateDashboardSummary();
            formBimbingan.reset();
            alert('Data bimbingan murid berhasil disimpan!');
        });
    }

    if (formMutasiKeluar) {
        formMutasiKeluar.addEventListener('submit', (event) => {
            event.preventDefault();
            const nisnMurid = document.getElementById('muridMutasiKeluar').value;
            const tanggalMutasi = document.getElementById('tanggalMutasiKeluar').value;
            const tujuanMutasi = document.getElementById('tujuanMutasi').value;

            if (daftarMutasi.some(m => m.nisnMurid === nisnMurid && m.type === 'keluar')) {
                alert('Murid ini sudah terdaftar sebagai mutasi keluar.');
                return;
            }

            daftarMutasi.push({
                nisnMurid,
                tanggal: tanggalMutasi,
                type: 'keluar',
                tujuan: tujuanMutasi
            });
            saveToLocalStorage('daftarMutasi', daftarMutasi);
            renderMutasiSiswa();
            renderDaftarMurid();
            populateMuridSelects();
            formMutasiKeluar.reset();
            alert('Mutasi keluar berhasil dicatat!');
        });
    }

    if (formMutasiMasuk) {
        formMutasiMasuk.addEventListener('submit', (event) => {
            event.preventDefault();
            const namaMurid = document.getElementById('namaMutasiMasuk').value;
            const nisnMurid = document.getElementById('nisnMutasiMasuk').value;
            const genderMurid = document.getElementById('genderMutasiMasuk').value;
            const tanggalMutasi = document.getElementById('tanggalMutasiMasuk').value;
            const asalSekolah = document.getElementById('asalSekolah').value;

            if (daftarMurid.some(murid => murid.nisn === nisnMurid)) {
                alert('NISN ini sudah terdaftar di daftar murid aktif.');
                return;
            }

            daftarMurid.push({
                nama: namaMurid,
                nisn: nisnMurid,
                gender: genderMurid
            });
            saveToLocalStorage('daftarMurid', daftarMurid);


            daftarMutasi.push({
                namaMurid,
                nisnMurid,
                gender: genderMurid,
                tanggal: tanggalMutasi,
                type: 'masuk',
                asalSekolah: asalSekolah
            });
            saveToLocalStorage('daftarMutasi', daftarMutasi);
            renderMutasiSiswa();
            renderDaftarMurid();
            populateMuridSelects();
            formMutasiMasuk.reset();
            alert('Mutasi masuk berhasil dicatat!');
        });
    }


    if (bulanInputKehadiranSelect) {
        bulanInputKehadiranSelect.addEventListener('change', (event) => {
            const selectedBulanTahun = event.target.value;
            renderKehadiranBulananInput(selectedBulanTahun);
        });
    }

    if (saveKehadiranBulananBtn) {
        saveKehadiranBulananBtn.addEventListener('click', () => {
            const selectedBulanTahun = bulanInputKehadiranSelect.value;
            if (!selectedBulanTahun) {
                alert('Pilih bulan terlebih dahulu.');
                return;
            }
            const inputRows = kehadiranBulananInputContainer.querySelectorAll('tbody tr');
            const updatedKehadiran = [];

            inputRows.forEach(row => {
                const nisn = row.querySelector('input[data-status="sakit"]').dataset.nisn;
                const sakit = parseInt(row.querySelector('input[data-status="sakit"]').value) || 0;
                const izin = parseInt(row.querySelector('input[data-status="izin"]').value) || 0;
                const alfa = parseInt(row.querySelector('input[data-status="alfa"]').value) || 0;

                daftarKehadiranBulanan = daftarKehadiranBulanan.filter(k =>
                    !(k.nisnMurid === nisn && k.bulanTahun === selectedBulanTahun)
                );
                updatedKehadiran.push({
                    nisnMurid: nisn,
                    bulanTahun: selectedBulanTahun,
                    sakit,
                    izin,
                    alfa
                });
            });

            daftarKehadiranBulanan.push(...updatedKehadiran);
            saveToLocalStorage('daftarKehadiranBulanan', daftarKehadiranBulanan);
            alert('Kehadiran bulanan berhasil disimpan!');
            renderRekapitulasiKehadiranBulanan(selectedBulanTahun);
            updateDashboardSummary();
            updateKehadiranChart();
        });
    }

    if (bulanRekapKehadiranSelect) {
        bulanRekapKehadiranSelect.addEventListener('change', (event) => {
            const selectedBulanTahun = event.target.value;
            renderRekapitulasiKehadiranBulanan(selectedBulanTahun);
        });
    }

    if (grafikTahunPilih) {
        grafikTahunPilih.addEventListener('change', updateKehadiranChart);
    }

    if (bulanLaporanSelect) {
        bulanLaporanSelect.addEventListener('change', (event) => {
            const selectedBulanTahun = event.target.value;
            renderMonthlyReportContent(selectedBulanTahun);
        });
    }

    if (cetakPdfBtn) {
        cetakPdfBtn.addEventListener('click', () => {
            const selectedBulanTahun = bulanLaporanSelect.value;
            if (!selectedBulanTahun || selectedBulanTahun === '') {
                alert('Pilih bulan laporan terlebih dahulu.');
                return;
            }
            generatePdfReport(selectedBulanTahun);
        });
    }

    function updateDashboardSummary() {
        const totalMuridAktifElement = document.getElementById('totalMuridAktif');
        const activeMuridCount = daftarMurid.filter(murid => !daftarMutasi.some(m => m.nisnMurid === murid.nisn && m.type === 'keluar')).length;
        if (totalMuridAktifElement) {
            totalMuridAktifElement.textContent = activeMuridCount;
        }

        const programKerjaCountElement = document.getElementById('programKerjaCount');
        const currentMonthIndex = new Date().getMonth();
        let currentYearForProgram = new Date().getFullYear();
        if (currentMonthIndex >= 0 && currentMonthIndex <= 5) currentYearForProgram = academicYearEnd;
        else currentYearForProgram = academicYearStart;
        const currentMonthNameForProgram = months[currentMonthIndex];
        const currentMonthYearForProgram = `${currentMonthNameForProgram.toLowerCase()}-${currentYearForProgram}`;
        const programsThisMonth = daftarProgramKerja.filter(p => p.bulanDikerjakan.includes(currentMonthYearForProgram)).length;
        if (programKerjaCountElement) {
            programKerjaCountElement.textContent = programsThisMonth;
        }

        const bimbinganCountElement = document.getElementById('bimbinganCount');
        const bimbinganThisMonth = daftarBimbingan.filter(b => {
            const caseDate = new Date(b.tanggalKasus);
            return caseDate.getMonth() === new Date().getMonth() && caseDate.getFullYear() === new Date().getFullYear();
        }).length;
        if (bimbinganCountElement) {
            bimbinganCountElement.textContent = bimbinganThisMonth;
        }

        const rataRataKehadiranElement = document.getElementById('rataRataKehadiran');
        const currentMonthAttendanceIndex = new Date().getMonth();
        let currentYearAttendance = (currentMonthAttendanceIndex >= 0 && currentMonthAttendanceIndex <= 5) ? academicYearEnd : academicYearStart;
        const bulanTahunKeyForDashboard = `${months[currentMonthAttendanceIndex].toLowerCase()}-${currentYearAttendance}`;
        const kehadiranBulanIni = daftarKehadiranBulanan.filter(k => k.bulanTahun === bulanTahunKeyForDashboard);
        
        let totalSiswa = activeMuridCount;
        const hariEfektif = getEffectiveDays(bulanTahunKeyForDashboard);
        let totalHariIdeal = Number(totalSiswa) * Number(hariEfektif);

        let totalKetidakhadiran = 0;
        kehadiranBulanIni.forEach(k => {
            totalKetidakhadiran += (Number(k.sakit) + Number(k.izin) + Number(k.alfa));
        });

        let rataRata = 0;
        if (totalSiswa > 0 && totalHariIdeal > 0) {
            const totalHariHadir = totalHariIdeal - totalKetidakhadiran;
            rataRata = (totalHariHadir / totalHariIdeal) * 100;
        }
        
        if (rataRata < 0) rataRata = 0;

        if (rataRataKehadiranElement) {
            rataRataKehadiranElement.textContent = `${rataRata.toFixed(2)}%`;
        }
    }

    const initialActiveSectionId = 'dashboard';
    document.getElementById(initialActiveSectionId).classList.add('active-section');
    document.querySelector(`.sidebar ul li[data-section="${initialActiveSectionId}"]`).classList.add('active');
});

const populateMonthCheckboxes = () => {
    const container = document.getElementById('bulanProgramKerja');
    if (!container) {
        console.warn(`Element with ID 'bulanProgramKerja' not found.`);
        return;
    }
    container.innerHTML = '';
    for (let i = 0; i <= 5; i++) {
        const monthName = months[i];
        const value = `${monthName.toLowerCase()}-${academicYearStart}`;
        const text = `${monthName} ${academicYearStart}`;
        const label = document.createElement('label');
        label.innerHTML = `<input type="checkbox" name="bulanDikerjakan" value="${value}"> ${text}`;
        container.appendChild(label);
    }
    for (let i = 6; i <= 11; i++) {
        const monthName = months[i];
        const value = `${monthName.toLowerCase()}-${academicYearEnd}`;
        const text = `${monthName} ${academicYearEnd}`;
        const label = document.createElement('label');
        label.innerHTML = `<input type="checkbox" name="bulanDikerjakan" value="${value}"> ${text}`;
        container.appendChild(label);
    }
};