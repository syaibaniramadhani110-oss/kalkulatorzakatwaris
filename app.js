let zakatType = 'maal';
let anakLaki = 0;
let anakPerempuan = 0;
let lastShareText = '';

// 1. Splash Screen Sequence
window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  const statusEl = document.getElementById('splashStatus');
  const splashEl = document.getElementById('splashScreen');
  setTimeout(() => { statusEl.textContent = 'Menghubungkan algoritma...'; }, 800);
  setTimeout(() => { splashEl.classList.add('hidden'); }, 1650);
});

// 2. Default Dark Mode Initialization & Toggle (Desktop + Mobile)
function initTheme() {
  const saved = localStorage.getItem('smart_hisab_dark_mode');
  const isDark = saved === null ? true : saved === 'true';
  applyTheme(isDark);
}

function applyTheme(isDark) {
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  document.querySelectorAll('.icon-sun').forEach(el => el.style.display = isDark ? 'block' : 'none');
  document.querySelectorAll('.icon-moon').forEach(el => el.style.display = isDark ? 'none' : 'block');
  const labelEl = document.getElementById('themeLabelText');
  if (labelEl) labelEl.textContent = isDark ? 'Mode Gelap Aktif' : 'Mode Terang Aktif';
}

function toggleTheme() {
  const currentDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const nextDark = !currentDark;
  localStorage.setItem('smart_hisab_dark_mode', String(nextDark));
  applyTheme(nextDark);
}

document.getElementById('btnThemeToggleDesktop').addEventListener('click', toggleTheme);
document.getElementById('btnThemeToggleMobile').addEventListener('click', toggleTheme);

// 3. Tab Navigation (Syncs Desktop Sidebar + Mobile Bottom Nav)
function switchTab(tabName) {
  document.querySelectorAll('.tab-page').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.side-nav-item').forEach(el => el.classList.remove('active'));

  document.getElementById('page-' + tabName).classList.add('active');
  const mNav = document.getElementById('nav-' + tabName);
  const sNav = document.getElementById('snav-' + tabName);
  if (mNav) mNav.classList.add('active');
  if (sNav) sNav.classList.add('active');
}

// 4. Currency Formatting & Presets
function parseRupiah(str) {
  const cleaned = String(str || '').replace(/\D/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

function formatRupiah(num) {
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

function formatInputRupiah(input) {
  const val = parseRupiah(input.value);
  input.value = val > 0 ? val.toLocaleString('id-ID') : '';
}

function addPreset(inputId, amount) {
  const input = document.getElementById(inputId);
  const current = parseRupiah(input.value);
  const next = current + amount;
  input.value = next.toLocaleString('id-ID');
}

function resetInput(inputId) {
  document.getElementById(inputId).value = '';
}

// 5. Zakat Calculator
function setZakatType(type) {
  zakatType = type;
  document.getElementById('btnTypeMaal').classList.toggle('active', type === 'maal');
  document.getElementById('btnTypeProfesi').classList.toggle('active', type === 'profesi');

  const hargaEmas = parseRupiah(document.getElementById('inputHargaEmas').value) || 1100000;
  const nisabTahunan = 85 * hargaEmas;
  const nisab = type === 'maal' ? nisabTahunan : Math.round(nisabTahunan / 12);

  document.getElementById('lblZakatInput').textContent =
    type === 'maal' ? 'Total Harta Simpanan / Tabungan (Rp)' : 'Total Penghasilan / Gaji Bulanan (Rp)';
  document.getElementById('lblNisabRow').textContent =
    type === 'maal' ? 'Nisab (85g emas / 1 thn):' : 'Nisab Bulanan (85g / 12):';
  document.getElementById('nisabHelperNote').textContent =
    type === 'maal'
      ? `Default Nisab = 85 gram emas (${formatRupiah(nisab)})`
      : `Nisab Penghasilan Bulanan = ${formatRupiah(nisab)}`;
  document.getElementById('valNisab').textContent = formatRupiah(nisab);
}

function animateRollUp(element, targetAmount, duration = 500) {
  const startTime = performance.now();
  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = formatRupiah(targetAmount * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function hitungZakat() {
  const harta = parseRupiah(document.getElementById('inputZakatHarta').value);
  const hargaEmas = parseRupiah(document.getElementById('inputHargaEmas').value) || 1100000;
  const nisabTahunan = 85 * hargaEmas;
  const nisab = zakatType === 'maal' ? nisabTahunan : Math.round(nisabTahunan / 12);
  const wajib = harta >= nisab && harta > 0;
  const zakat = wajib ? Math.round(harta * 0.025) : 0;
  const jenisLabel = zakatType === 'maal' ? 'Zakat Maal (Tabungan)' : 'Zakat Penghasilan';

  document.getElementById('zakatBadge').textContent = wajib ? 'Wajib Zakat' : 'Belum Mencapai Nisab';
  document.getElementById('valNisab').textContent = formatRupiah(nisab);
  document.getElementById('valZakatHarta').textContent = formatRupiah(harta);
  animateRollUp(document.getElementById('valZakatTotal'), zakat);
  document.getElementById('btnShareZakatCard').style.display = 'block';

  document.getElementById('modalBadge').textContent = wajib ? 'WAJIB ZAKAT' : 'BELUM WAJIB ZAKAT';
  document.getElementById('modalHeadline').textContent = wajib
    ? 'Anda Wajib Membayar Zakat'
    : 'Harta Belum Mencapai Nisab';
  animateRollUp(document.getElementById('modalHeroAmount'), zakat);
  document.getElementById('modalSubnote').textContent = wajib
    ? '2,5% dari Total Harta'
    : 'Tetap dianjurkan berinfak / bersedekah';

  document.getElementById('modalDetailsBox').innerHTML = `
    <div class="result-row"><span>Total Harta:</span><strong>${formatRupiah(harta)}</strong></div>
    <div class="result-row"><span>Batas Nisab:</span><strong>${formatRupiah(nisab)}</strong></div>
    <div class="result-row"><span>Status Nisab:</span><strong>${wajib ? 'Terpenuhi' : 'Belum Terpenuhi'}</strong></div>
    <div class="result-row"><span>Jenis:</span><strong>${jenisLabel}</strong></div>
  `;

  lastShareText =
    `*Hasil Perhitungan Smart Hisab*\n` +
    `Jenis: ${jenisLabel}\n` +
    `Total Harta: ${formatRupiah(harta)}\n` +
    `Batas Nisab: ${formatRupiah(nisab)}\n` +
    `Status: ${wajib ? 'Wajib Zakat' : 'Belum Mencapai Nisab'}\n` +
    `Zakat Wajib (2,5%): *${formatRupiah(zakat)}*`;

  openResultModal();
}

// 6. Faraid (Waris) Calculator
function updateCounter(who, delta) {
  if (who === 'anakLaki') {
    anakLaki = Math.max(0, anakLaki + delta);
    document.getElementById('countAnakLaki').textContent = anakLaki;
  } else {
    anakPerempuan = Math.max(0, anakPerempuan + delta);
    document.getElementById('countAnakPerempuan').textContent = anakPerempuan;
  }
}

function hitungWaris() {
  const totalHarta = parseRupiah(document.getElementById('inputWarisHarta').value);
  const utang = parseRupiah(document.getElementById('inputWarisUtang').value);
  const tirkah = Math.max(0, totalHarta - utang);

  if (tirkah <= 0) {
    showToast('Masukkan nominal harta peninggalan bersih terlebih dahulu.');
    return;
  }

  const pasangan = document.querySelector('input[name="pasangan"]:checked').value;
  const adaAyah = document.getElementById('chkAyah').checked;
  const adaIbu = document.getElementById('chkIbu').checked;
  const adaAnak = anakLaki > 0 || anakPerempuan > 0;

  let shares = [];
  let fixedFractionSum = 0;

  if (pasangan === 'suami') {
    const frac = adaAnak ? 1 / 4 : 1 / 2;
    shares.push({ name: 'Suami', porsi: adaAnak ? '1/4 (Ada anak)' : '1/2 (Tanpa anak)', frac });
    fixedFractionSum += frac;
  } else if (pasangan === 'istri') {
    const frac = adaAnak ? 1 / 8 : 1 / 4;
    shares.push({ name: 'Istri', porsi: adaAnak ? '1/8 (Ada anak)' : '1/4 (Tanpa anak)', frac });
    fixedFractionSum += frac;
  }

  if (adaIbu) {
    const frac = adaAnak ? 1 / 6 : 1 / 3;
    shares.push({ name: 'Ibu Kandung', porsi: adaAnak ? '1/6 (Ada anak)' : '1/3 (Tanpa anak)', frac });
    fixedFractionSum += frac;
  }

  if (adaAyah && anakLaki > 0) {
    const frac = 1 / 6;
    shares.push({ name: 'Ayah Kandung', porsi: '1/6 (Ada anak laki-laki)', frac });
    fixedFractionSum += frac;
  } else if (adaAyah && anakLaki === 0 && anakPerempuan > 0) {
    const frac = 1 / 6;
    shares.push({ name: 'Ayah Kandung (Fardh)', porsi: "1/6 + Sisa ('Ashabah)", frac, isAyahAshabah: true });
    fixedFractionSum += frac;
  }

  if (anakLaki === 0 && anakPerempuan > 0) {
    const frac = anakPerempuan === 1 ? 1 / 2 : 2 / 3;
    shares.push({
      name: `Anak Perempuan (${anakPerempuan} org)`,
      porsi: anakPerempuan === 1 ? '1/2 (Tunggal)' : '2/3 (Bersama)',
      frac
    });
    fixedFractionSum += frac;
  }

  let scale = fixedFractionSum > 1 ? 1 / fixedFractionSum : 1;
  let remainder = Math.max(0, 1 - fixedFractionSum);

  let results = shares.map(s => ({
    name: s.name,
    porsi: fixedFractionSum > 1 ? `${s.porsi} ('Aul)` : s.porsi,
    amount: tirkah * (s.frac * scale),
    isAyahAshabah: s.isAyahAshabah
  }));

  if (remainder > 0.0001) {
    if (anakLaki > 0) {
      const totalParts = anakLaki * 2 + anakPerempuan * 1;
      const sisaHarta = tirkah * remainder;
      results.push({
        name: `Anak Laki-laki (${anakLaki} org)`,
        porsi: `'Ashabah (2 bagian/org)`,
        amount: sisaHarta * ((anakLaki * 2) / totalParts)
      });
      if (anakPerempuan > 0) {
        results.push({
          name: `Anak Perempuan (${anakPerempuan} org)`,
          porsi: `'Ashabah bil Ghair (1 bagian/org)`,
          amount: sisaHarta * (anakPerempuan / totalParts)
        });
      }
    } else if (adaAyah) {
      const existingAyah = results.find(r => r.isAyahAshabah);
      if (existingAyah) {
        existingAyah.amount += tirkah * remainder;
      } else {
        results.push({
          name: 'Ayah Kandung',
          porsi: `'Ashabah (Sisa harta)`,
          amount: tirkah * remainder
        });
      }
    } else if (results.length > 0) {
      const nonSpouse = results.filter(r => !r.name.startsWith('Suami') && !r.name.startsWith('Istri'));
      const targetPool = nonSpouse.length > 0 ? nonSpouse : results;
      const poolCurrent = targetPool.reduce((acc, r) => acc + r.amount, 0);
      const sisaHarta = tirkah * remainder;
      targetPool.forEach(r => {
        r.amount += sisaHarta * (r.amount / poolCurrent);
        r.porsi += ' + Radd';
      });
    } else {
      results.push({
        name: 'Baitul Mal / Kerabat Dzawil Arham',
        porsi: 'Seluruh sisa harta',
        amount: tirkah
      });
    }
  }

  const listHtml = results.map(r => `
    <div class="heir-result-item">
      <div>
        <div class="heir-result-name">${r.name}</div>
        <div class="heir-result-portion">${r.porsi}</div>
      </div>
      <div class="heir-result-money">${formatRupiah(r.amount)}</div>
    </div>
  `).join('');

  document.getElementById('valTirkahBersih').textContent = formatRupiah(tirkah);
  document.getElementById('warisPersistentList').innerHTML = listHtml;
  document.getElementById('btnShareWarisCard').style.display = 'block';

  document.getElementById('modalBadge').textContent = 'HASIL FARAID';
  document.getElementById('modalHeadline').textContent = 'Pembagian Harta Waris';
  animateRollUp(document.getElementById('modalHeroAmount'), tirkah);
  document.getElementById('modalSubnote').textContent = 'Tirkah Bersih Siap Dibagikan';
  document.getElementById('modalDetailsBox').innerHTML = `<div class="heir-result-list" style="margin-top:0;">${listHtml}</div>`;

  lastShareText =
    `*Hasil Pembagian Waris (Smart Hisab)*\n` +
    `Total Harta Bersih: *${formatRupiah(tirkah)}*\n\n` +
    results.map(r => `• ${r.name} (${r.porsi}): *${formatRupiah(r.amount)}*`).join('\n');

  openResultModal();
}

// 7. Modal & Share Controls
function openResultModal() {
  document.getElementById('resultModalBackdrop').classList.add('open');
}

function closeResultModal() {
  document.getElementById('resultModalBackdrop').classList.remove('open');
}

async function shareResult() {
  try {
    await navigator.clipboard.writeText(lastShareText);
    showToast('Rincian berhasil disalin ke clipboard!');
  } catch (_) {}

  if (navigator.share) {
    try {
      await navigator.share({ title: 'Smart Hisab', text: lastShareText });
    } catch (_) {}
  }
}

function showToast(msg) {
  const t = document.getElementById('toastMsg');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
}
