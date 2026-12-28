(() => {
  'use strict';
  const D = window.PAB_DATA;
  const TOTAL = D.slides.length; // 14 exact Canva slides ending at Slide 14 Terima Kasih

  const MODES = [
    { id: 'mode-blueprint', label: 'Blueprint' },
    { id: 'mode-aperture', label: 'Aperture' },
    { id: 'mode-editorial', label: 'Editorial' },
    { id: 'mode-instant', label: 'Instant' },
  ];

  // Contextual interactive simulators available on analytical slides (zero alteration to Canva layout!)
  const SIM_SLIDES = {
    5: { label: '⚡ Simulasi 4 Sistem & Failover N+1', title: 'Simulator 4 Sistem Terintegrasi PAB-1' },
    7: { label: '⚡ Uji Dampak Slip W17', title: 'Simulator Jalur Kritis & Konvergensi W17' },
    8: { label: '⚡ Cash Call B5 & CAPEX Stress', title: 'Simulator Cash Call B5 & Sensitivitas CAPEX' },
    9: { label: '⚡ Simulasi Sensitivitas NPV', title: 'Simulator Kelayakan Finansial 10 Tahun (3 Skenario)' },
    11: { label: '⚡ Risk Radar 5×5 (R01–R15)', title: 'Inspektor Interaktif 15 Risiko PAB-1' },
    12: { label: '⚡ Dial EVM W16 & Alur CCB', title: 'Simulator EVM Minggu 16 & Wewenang Change Control' },
  };

  let videoMap = {};
  let current = 1;
  let modeIdx = 0;
  let busy = false;
  let simState = {
    sys: 'power', failover: false,
    slip: 0,
    capexStress: 0,
    fin: 'base',
    risk: 'R01',
    ccb: 'pm',
  };

  // DOM refs
  const stageFrame = document.getElementById('stageFrame');
  const viewport = document.getElementById('slideViewport');
  const slideStage = document.getElementById('slideStage');
  const slideImg = document.getElementById('canvaSlideImg');
  const teamScaler = document.getElementById('teamSlideScaler');
  const teamCanvas = document.getElementById('teamSlideCanvas');
  const videoLayer = document.getElementById('videoLayer');
  const interactiveLayer = document.getElementById('interactiveLayer');
  const sweep = document.getElementById('blueprintSweep');
  const portal = document.getElementById('chapterPortal');
  const portalKicker = document.getElementById('portalKicker');
  const portalTitle = document.getElementById('portalTitle');

  const speakerLabel = document.getElementById('speakerLabel');
  const chapterCrumb = document.getElementById('chapterCrumb');
  const slideCounter = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const bottomTitle = document.getElementById('bottomTitle');
  const transitionLabel = document.getElementById('transitionLabel');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');

  const simModal = document.getElementById('simModal');
  const simModalKicker = document.getElementById('simModalKicker');
  const simModalTitle = document.getElementById('simModalTitle');
  const simModalBody = document.getElementById('simModalBody');
  const qaModal = document.getElementById('qaModal');
  const qaModalBody = document.getElementById('qaModalBody');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesSpeaker = document.getElementById('notesSpeaker');
  const notesSlideTitle = document.getElementById('notesSlideTitle');
  const notesContent = document.getElementById('notesContent');
  const gridModal = document.getElementById('gridModal');
  const laserDot = document.getElementById('laserDot');

  const pad2 = n => String(n).padStart(2, '0');
  const slideSrc = n => `slides/slide-${pad2(n)}.webp`;

  function resizeTeamSlide() {
    teamScaler.style.transform = 'none';
  }
  window.addEventListener('resize', resizeTeamSlide);

  function preloadAround(n) {
    [n - 1, n + 1, n + 2].forEach(i => {
      if (i >= 1 && i <= TOTAL) {
        const im = new Image();
        im.src = slideSrc(i);
      }
    });
  }

  // ==================== EXACT CANVA-STYLE SLIDE 2 (5 CARDS + REAL PHOTOS) ====================
  function renderTeamSlide2() {
    const crumbs = ['01', '02·2026', '03·Exec', '04·★Gold', '05·WBS', '06·Gantt', '07·Biaya', '08·NPV', '09·RACI', '10·Risiko', '11·EVM', '12·Akhir'];
    teamCanvas.innerHTML = `
      <div class="t2-topbar">
        <div class="t2-kicker">PAB-1 SPECIAL REPORT &nbsp;·&nbsp; 01 · OPENING</div>
        <div class="t2-crumbs">${crumbs.map((c, i) => `<span class="${i === 0 ? 'on' : ''}">${c}</span>`).join('')}</div>
      </div>
      <div class="t2-head">
        <div>
          <h1>Kelompok 2 &amp; Eksternal Partner Proyek PAB-1</h1>
          <p>Klik kartu anggota atau partner eksternal untuk melompat langsung ke segmen presentasi terkait.</p>
        </div>
        <div class="t2-wm">TIM 02</div>
      </div>
      <div class="t2-grid">
        ${D.team.map((m, idx) => `
          <div class="t2-card" style="animation-delay:${idx * 0.07}s" data-jump="${m.jump}">
            <div class="t2-photo">
              <img src="${m.photo}" alt="${m.name}" />
              <span class="t2-badge" style="background:${m.color}">${m.code}</span>
            </div>
            <div class="t2-rule" style="background:${m.color}"></div>
            <div class="t2-num-row">
              <span class="t2-num" style="color:${m.color}">${m.num}</span>
              <span class="t2-nim">${m.nim}</span>
            </div>
            <div class="t2-name">${m.name}</div>
            <div class="t2-role">${m.role}</div>
            <div class="t2-btn" style="background:${m.color}">
              ${m.code === 'EXT-01' ? 'Vendor & RACI (Sl. 10) →' : `Slide ${m.slides} →`}
            </div>
          </div>`).join('')}
      </div>
      <div class="t2-foot">
        <span>*DOE · SODI &amp; SB Energy adalah Sponsor &amp; Eksternal Partner kawasan nyata PORTS–Pike (Piketon, Ohio) bersama 4 vendor eksekusi V1–V4.</span>
        <span style="font-family:var(--font-mono);">Telkom University Jakarta · Manajemen Proyek 2026/2027</span>
      </div>`;
    teamCanvas.querySelectorAll('[data-jump]').forEach(el => {
      el.addEventListener('click', () => goTo(Number(el.dataset.jump)));
    });
    resizeTeamSlide();
  }

  // ==================== MOUNT EXACT CANVA SLIDE + LIVE MP4 VIDEOS ====================
  function renderSlide(n) {
    // 1. Slide 2 uses exact Canva-styled 5-card team slide with real photos; all others use exact 1920x1080 Canva artwork
    if (n === 2) {
      slideImg.hidden = true;
      teamScaler.hidden = false;
      renderTeamSlide2();
    } else {
      teamScaler.hidden = true;
      slideImg.hidden = false;
      slideImg.src = slideSrc(n);
      slideImg.alt = `Slide ${n}`;
    }

    // 2. Mount exact Canva MP4 videos for this slide (autoplay loop muted playsinline)
    videoLayer.innerHTML = '';
    const vids = videoMap[String(n)] || [];
    vids.forEach(v => {
      const box = document.createElement('div');
      box.className = 'canva-video-box';
      box.style.left = `${v.left}%`;
      box.style.top = `${v.top}%`;
      box.style.width = `${v.width}%`;
      box.style.height = `${v.height}%`;
      box.innerHTML = `
        <video src="${v.src}" autoplay loop muted playsinline preload="auto"></video>
        <span class="vid-live-tag">LIVE ANIMATION</span>`;
      videoLayer.appendChild(box);
      const vidEl = box.querySelector('video');
      vidEl.play().catch(() => {});
    });

    // 3. Contextual Interactive Layer (Hotspots + Simulator Trigger Pill — zero layout disturbance!)
    interactiveLayer.innerHTML = '';
    if (SIM_SLIDES[n]) {
      const pill = document.createElement('button');
      pill.className = 'sim-trigger-pill';
      pill.textContent = SIM_SLIDES[n].label;
      pill.addEventListener('click', () => openSimModal(n));
      interactiveLayer.appendChild(pill);
    }

    // Slide 14 Terima Kasih: real clickable hotspots over Canva's exact buttons + subtle 5-portrait bar
    if (n === 14) {
      interactiveLayer.innerHTML = `
        <button class="hotspot-btn" id="hsOpenQA" title="Buka Bank Bukti Q&A (Lampiran A–F)" style="left:4%;top:74%;width:36.5%;height:8.5%;"></button>
        <button class="hotspot-btn" id="hsCover" title="Kembali ke Slide 1 (Cover)" style="left:41.5%;top:74%;width:11%;height:8.5%;"></button>
        <button class="hotspot-btn" id="hsBack13" title="Kembali ke Slide 13" style="left:84.5%;top:2%;width:12.5%;height:4.5%;"></button>
        <div class="s14-roster-overlay">
          ${D.team.map(m => `
            <div class="s14-p">
              <img src="${m.photo}" alt="${m.name}" />
              <div style="min-width:0;"><b>${m.code}</b><span>${m.name.split(' ')[0]}</span></div>
            </div>`).join('')}
        </div>`;
      document.getElementById('hsOpenQA').addEventListener('click', () => openQAModal('A'));
      document.getElementById('hsCover').addEventListener('click', () => goTo(1, { skipPortal: true }));
      document.getElementById('hsBack13').addEventListener('click', () => goTo(13));
    }
  }

  function replayVideos() {
    videoLayer.querySelectorAll('video').forEach(v => {
      v.currentTime = 0;
      v.play().catch(() => {});
    });
  }

  // ==================== INTERACTIVE SIMULATOR MODAL (ZERO TEXT SQUISHING!) ====================
  function openSimModal(slideNum) {
    const info = SIM_SLIDES[slideNum];
    if (!info) return;
    simModalKicker.textContent = `SLIDE ${pad2(slideNum)} · INTERACTIVE SIMULATOR`;
    simModalTitle.textContent = info.title;
    simModal.classList.add('open');
    simModal.setAttribute('aria-hidden', 'false');
    renderSimContent(slideNum);
  }

  function renderSimContent(slideNum) {
    if (slideNum === 5) {
      const sy = D.systems.find(x => x.id === simState.sys) || D.systems[0];
      simModalBody.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${D.systems.map(x => `<button class="sim-btn${x.id === simState.sys ? ' active' : ''}" data-sys="${x.id}">${x.num} · ${x.name}</button>`).join('')}
          </div>
          <button class="sim-btn${simState.failover ? ' active' : ''}" id="simFail">${simState.failover ? '⚡ Failover N+1: AKTIF (Genset + Rute B)' : '⚡ Uji Simulasi Failover N+1'}</button>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="sec-lbl">${sy.num} · ${sy.name} (${sy.metric})</div>
            <p style="font-size:13px;color:var(--terra);font-weight:700;margin-bottom:8px;">Tantangan: ${sy.challenge}</p>
            <ul style="padding-left:18px;font-size:13px;line-height:1.6;">${sy.specs.map(s => `<li>${s}</li>`).join('')}</ul>
          </div>
          <div class="card-dark">
            <div class="sec-lbl">STATUS TELEMETRI SIMULASI</div>
            <div style="font-family:var(--font-mono);font-size:13px;line-height:1.85;">
              <div>Beban IT Pilot : <b style="color:#52E3B6">500 kW (4 × 125 kW)</b></div>
              <div>Sumber Daya : <b style="color:${simState.failover ? '#EAB34B' : '#52E3B6'}">${simState.failover ? 'GENSET 1.000 kVA + UPS N+1 (0 ms jeda)' : 'UTILITY + UPS N+1 NORMAL'}</b></div>
              <div>Pendingin Cair : <b style="color:#52E3B6">CDU + Chiller N+1 (PUE 1,21 <= 1,25)</b></div>
              <div>Konektivitas : <b style="color:${simState.failover ? '#EAB34B' : '#6BA8FF'}">${simState.failover ? 'RUTE B FAILOVER AKTIF (Diverse)' : 'DUA RUTE A+B AKTIF'}</b></div>
              <div>Definition of Done : <b style="color:#52E3B6">IST Beban 100% selama 4 Jam</b></div>
            </div>
          </div>
        </div>`;
      simModalBody.querySelectorAll('[data-sys]').forEach(b => b.addEventListener('click', () => { simState.sys = b.dataset.sys; renderSimContent(5); }));
      document.getElementById('simFail').addEventListener('click', () => { simState.failover = !simState.failover; renderSimContent(5); });
    } else if (slideNum === 7) {
      const slip = simState.slip;
      const fin = 24 + slip;
      const col = slip === 0 ? 'var(--emerald)' : (slip <= 2 ? 'var(--gold)' : 'var(--terra)');
      simModalBody.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:14px;align-items:center;">
          <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;">Simulasi Slip M&amp;E V3 di W17:</span>
          ${[0, 1, 2, 3].map(v => `<button class="sim-btn${slip === v ? ' active' : ''}" data-slip="${v}">${v === 0 ? 'Baseline W24' : '+' + v + ' Minggu'}</button>`).join('')}
        </div>
        <div class="card" style="border-left:5px solid ${col};margin-bottom:14px;font-size:13.5px;">
          <b>Serah Terima Proyek: W${fin}</b> — ${slip === 0 ? 'Tepat waktu (18 Juni 2027), pita toleransi W25–W26 utuh.' : (slip <= 2 ? `Masih dalam batas toleransi persetujuan maksimal W26 (sisa penyangga ${2 - slip} minggu).` : 'MELAMPAUI batas toleransi W26! Wajib percepatan/ekspedisi M&E V3.')}
        </div>
        <table class="ed-table">
          <thead><tr><th>Paket Kritis Pasca-W17</th><th class="c">Baseline</th><th class="c">Setelah Slip +${slip} Mgg</th><th class="c">Status</th></tr></thead>
          <tbody>
            <tr><td>Fabrikasi &amp; Kirim M&amp;E (V3)</td><td class="c">W10–W17</td><td class="c">W10–W${17 + slip}</td><td class="c">${slip ? 'Geser' : 'Normal'}</td></tr>
            <tr><td>Instalasi Fasilitas Paralel</td><td class="c">W18–W20</td><td class="c">W${18 + slip}–W${20 + slip}</td><td class="c">${slip ? 'Terdampak' : 'Normal'}</td></tr>
            <tr><td>SAT (2 mgg) &amp; IST 100% 4 Jam (1 mgg)</td><td class="c">W21–W23</td><td class="c">W${21 + slip}–W${23 + slip}</td><td class="c">${slip ? 'Terdampak' : 'Normal'}</td></tr>
            <tr><td><b>Serah Terima (Baseline W24 / Tol. W26)</b></td><td class="c"><b>W24</b></td><td class="c"><b>W${fin}</b></td><td class="c" style="color:${col};font-weight:800;">${fin <= 24 ? 'ON TIME' : (fin <= 26 ? 'TOLERANSI' : 'OVERDUE')}</td></tr>
          </tbody>
        </table>`;
      simModalBody.querySelectorAll('[data-slip]').forEach(b => b.addEventListener('click', () => { simState.slip = Number(b.dataset.slip); renderSimContent(7); }));
    } else if (slideNum === 8) {
      const st = simState.capexStress;
      const cap = Math.round(3860 * (1 + st / 100));
      const delta = cap - 3860;
      const kontLeft = Math.max(0, 386 - delta);
      const extra = Math.max(0, delta - 386);
      simModalBody.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:14px;align-items:center;">
          <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;">Uji Kenaikan CAPEX:</span>
          ${[0, 10, 15].map(v => `<button class="sim-btn${st === v ? ' active' : ''}" data-st="${v}">${v === 0 ? 'Baseline (0%)' : 'CAPEX +' + v + '%'}</button>`).join('')}
        </div>
        <div class="grid-3" style="margin-bottom:14px;">
          <div class="card"><div class="sec-lbl">CAPEX LANGSUNG</div><b style="font-size:22px;">USD ${cap.toLocaleString('id-ID')} rb</b></div>
          <div class="card"><div class="sec-lbl">SISA KONTINGENSI (386 RB)</div><b style="font-size:22px;color:${kontLeft === 0 ? 'var(--terra)' : 'var(--emerald)'};">USD ${kontLeft} rb</b></div>
          <div class="card"><div class="sec-lbl">DANA BARU DIBUTUHKAN</div><b style="font-size:22px;color:${extra > 0 ? 'var(--terra)' : 'var(--teal)'};">${extra > 0 ? '+USD ' + extra + ' rb' : 'USD 0'}</b></div>
        </div>
        <div class="card-dark">
          <div class="sec-lbl">RINCIAN CASH CALL PUNCAK B5 (W17–W20 = USD 1.493,6 RB | 34,6% BAC)</div>
          <p style="font-size:13px;line-height:1.6;">Puncak arus kas B5 dipicu konvergensi termin pembayaran besar: pelunasan kirim peralatan M&amp;E V3 (daya &amp; liquid cooling), pengiriman &amp; pemasangan modul prefab V1 (W16–W17), serta termin instalasi paralel W18–W20. Kesiapan likuiditas B5 wajib dikunci sebelum Award W9.</p>
        </div>`;
      simModalBody.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { simState.capexStress = Number(b.dataset.st); renderSimContent(8); }));
    } else if (slideNum === 9) {
      const sc = D.financialScenarios.find(x => x.id === simState.fin) || D.financialScenarios[0];
      simModalBody.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          ${D.financialScenarios.map(opt => `<button class="sim-btn${opt.id === simState.fin ? ' active' : ''}" data-fin="${opt.id}">${opt.label} (${opt.npv})</button>`).join('')}
        </div>
        <div class="grid-3" style="margin-bottom:14px;">
          <div class="card"><div class="sec-lbl">NPV (r = 10%)</div><b style="font-size:24px;color:${sc.color};">${sc.npv}</b><div style="font-size:12px;">Status: <b>${sc.badge}</b></div></div>
          <div class="card"><div class="sec-lbl">IRR / ROI 10 THN</div><b style="font-size:24px;">${sc.irr}</b><div style="font-size:12px;">ROI Kumulatif: ${sc.roi}</div></div>
          <div class="card"><div class="sec-lbl">PAYBACK PERIOD</div><b style="font-size:24px;color:var(--gold);">${sc.payback}</b><div style="font-size:12px;">TCO 10 Thn: USD 9.184 rb</div></div>
        </div>
        <div class="card-dark" style="border-left:4px solid ${sc.color};">
          <div class="sec-lbl">IMPLIKASI KEPUTUSAN</div>
          <p style="font-size:13.5px;line-height:1.6;">${sc.note}</p>
        </div>`;
      simModalBody.querySelectorAll('[data-fin]').forEach(b => b.addEventListener('click', () => { simState.fin = b.dataset.fin; renderSimContent(9); }));
    } else if (slideNum === 11) {
      const r = D.risks.find(x => x.id === simState.risk) || D.risks[0];
      const sc = r.p * r.i;
      simModalBody.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:14px;">
          ${D.risks.map(x => `<button class="sim-btn${x.id === simState.risk ? ' active' : ''}" data-rk="${x.id}" style="padding:4px 8px;">${x.id}</button>`).join('')}
        </div>
        <div class="card-dark">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-family:var(--font-mono);font-size:12px;color:var(--gold-bright);">
            <span>${r.id} · SKOR ${sc}/25 (P${r.p} × I${r.i})</span><span>OWNER: ${r.owner}</span>
          </div>
          <h4 style="font-size:19px;margin-bottom:10px;">${r.name}</h4>
          <p style="font-size:13px;line-height:1.6;margin-bottom:8px;"><b style="color:#FF9E8A;">Pemicu:</b> ${r.trig}</p>
          <p style="font-size:13px;line-height:1.6;"><b style="color:#52E3B6;">Mitigasi Preventif:</b> ${r.mit}</p>
        </div>`;
      simModalBody.querySelectorAll('[data-rk]').forEach(b => b.addEventListener('click', () => { simState.risk = b.dataset.rk; renderSimContent(11); }));
    } else if (slideNum === 12) {
      simModalBody.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <button class="sim-btn${simState.ccb === 'pm' ? ' active' : ''}" data-ccb="pm">Perubahan &lt;= USD 25 rb (PM)</button>
          <button class="sim-btn${simState.ccb === 'ccb' ? ' active' : ''}" data-ccb="ccb">Perubahan &gt; USD 25 rb / Geser W24 (CCB)</button>
        </div>
        <div class="card" style="margin-bottom:14px;border-left:5px solid ${simState.ccb === 'pm' ? 'var(--emerald)' : 'var(--terra)'};font-size:13.5px;">
          ${simState.ccb === 'pm'
            ? '<b>Wewenang Project Manager (PM):</b> Perubahan biaya <= USD 25 rb yang tidak menggeser baseline W24 dapat disetujui PM dan dicatat pada Change Log.'
            : '<b>Wajib Eskalasi CCB / Sponsor:</b> Perubahan > USD 25 rb, memakai kontingensi USD 386 rb, atau menggeser serah terima W24 wajib persetujuan formal Sponsor & CCB.'}
        </div>
        <div class="card-dark">
          <div class="sec-lbl">3 AKSI KOREKTIF EVM W16 (SPI 0,929 · CPI 0,938 · EAC USD 4.606 RB)</div>
          <ul style="padding-left:18px;font-size:13px;line-height:1.65;">
            ${D.evm.actions.map(a => `<li><b>${a.pic}:</b> ${a.action}</li>`).join('')}
          </ul>
        </div>`;
      simModalBody.querySelectorAll('[data-ccb]').forEach(b => b.addEventListener('click', () => { simState.ccb = b.dataset.ccb; renderSimContent(12); }));
    }
  }

  // ==================== OPTIONAL Q&A BANK BUKTI (A-F) ====================
  function renderQATab(tab) {
    document.querySelectorAll('.qa-tab').forEach(b => b.classList.toggle('active', b.dataset.qa === tab));
    if (tab === 'A') {
      qaModalBody.innerHTML = `
        <h4 style="margin-bottom:8px;">Lampiran A — Arus Kas Terdiskonto 10 Tahun (r = 10%, USD rb)</h4>
        <table class="ed-table">
          <thead><tr><th class="c">Thn</th><th class="c">Util</th><th class="c">Rev</th><th class="c">OPEX</th><th class="c">Reinv</th><th class="c">Net CF</th><th class="c">Kumulatif</th><th class="c">PV (10%)</th></tr></thead>
          <tbody>${D.dcfRows.map(r => `<tr><td class="c"><b>T${r.t}</b></td><td class="c">${r.util}</td><td class="c">${r.rev.toLocaleString('id-ID')}</td><td class="c">${r.opex}</td><td class="c">${r.reinv}</td><td class="c">${r.cf.toLocaleString('id-ID')}</td><td class="c">${r.cum.toLocaleString('id-ID')}</td><td class="c">${r.pv.toFixed(2).replace('.', ',')}</td></tr>`).join('')}</tbody>
        </table>
        <p style="margin-top:10px;font-size:12.5px;"><b>Hasil Terverifikasi:</b> NPV = +USD 423,06 rb (423,1 rb) · IRR = 11,99% · Payback = 5,73 tahun · ROI = 79,76%.</p>`;
    } else if (tab === 'B') {
      qaModalBody.innerHTML = `
        <h4 style="margin-bottom:10px;">Lampiran B — WBS Dictionary Paket Kritis</h4>
        <div class="grid-3">${D.wbsDictionary.map(w => `
          <div class="card"><div class="sec-lbl">${w.id}</div><strong style="display:block;margin-bottom:6px;">${w.name}</strong>
          <p style="font-size:12px;line-height:1.5;"><b>Lingkup:</b> ${w.scope}<br/><b>Output:</b> ${w.output}<br/><b>PIC:</b> ${w.pic}<br/><b>Kriteria Terima:</b> ${w.accept}</p></div>`).join('')}</div>`;
    } else if (tab === 'C') {
      qaModalBody.innerHTML = `
        <h4 style="margin-bottom:10px;">Lampiran C — TCO 10 Tahun (USD 9.184 rb) &amp; Arus Kas B1–B6</h4>
        <div class="grid-2">
          <table class="ed-table"><thead><tr><th>Komponen TCO</th><th class="c">USD rb</th><th class="c">Porsi</th></tr></thead>
          <tbody>
            <tr><td>CAPEX Langsung (8 paket)</td><td class="c">3.860</td><td class="c">42,0%</td></tr>
            <tr><td>OPEX Proyek (24 minggu)</td><td class="c">458</td><td class="c">5,0%</td></tr>
            <tr><td>Kontingensi Proyek (10%)</td><td class="c">386</td><td class="c">4,2%</td></tr>
            <tr><td>OPEX Operasi 10 Tahun</td><td class="c">4.300</td><td class="c">46,8%</td></tr>
            <tr><td>Reinvestasi Tahun ke-6</td><td class="c">180</td><td class="c">2,0%</td></tr>
            <tr><td><b>TOTAL TCO 10 TAHUN</b></td><td class="c"><b>9.184</b></td><td class="c"><b>100%</b></td></tr>
          </tbody></table>
          <table class="ed-table"><thead><tr><th>Periode</th><th>Aktivitas Dominan</th><th class="c">USD rb</th></tr></thead>
          <tbody>${D.cashMonthly.map(m => `<tr><td><b>${m.b} (${m.w})</b></td><td>${m.desc}</td><td class="c">${m.val.toFixed(1).replace('.', ',')}</td></tr>`).join('')}</tbody></table>
        </div>`;
    } else if (tab === 'D') {
      qaModalBody.innerHTML = `
        <h4 style="margin-bottom:10px;">Lampiran D — Communication Plan (15 Kanal Internal / 55 Total)</h4>
        <table class="ed-table">
          <thead><tr><th>Agenda Komunikasi</th><th>Peserta</th><th>Kanal</th><th>Frekuensi</th><th class="c">PIC</th></tr></thead>
          <tbody>${D.commPlan.map(c => `<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td>${c[2]}</td><td>${c[3]}</td><td class="c">${c[4]}</td></tr>`).join('')}</tbody>
        </table>`;
    } else if (tab === 'E') {
      qaModalBody.innerHTML = `
        <h4 style="margin-bottom:8px;">Lampiran E — Full 15-Risk Register (R01–R15)</h4>
        <table class="ed-table">
          <thead><tr><th class="c">ID</th><th>Risiko</th><th class="c">P×I</th><th class="c">PIC</th><th>Mitigasi Utama</th></tr></thead>
          <tbody>${D.risks.map(r => `<tr><td class="c"><b>${r.id}</b></td><td>${r.name}</td><td class="c">${r.p}×${r.i}=${r.p * r.i}</td><td class="c">${r.owner}</td><td>${r.mit}</td></tr>`).join('')}</tbody>
        </table>`;
    } else {
      qaModalBody.innerHTML = `
        <h4 style="margin-bottom:10px;">Lampiran F — Verifikasi Rumus EVM W16 &amp; Checklist 5 Deliverable</h4>
        <table class="ed-table">
          <thead><tr><th>Metrik</th><th>Rumus &amp; Substitusi</th><th class="c">Hasil</th></tr></thead>
          <tbody>
            <tr><td>BAC</td><td>CAPEX (3.860) + OPEX Proyek (458)</td><td class="c">USD 4.318 rb</td></tr>
            <tr><td>PV / EV / AC (W16)</td><td>Simulasi progres Minggu 16</td><td class="c">2.100 / 1.950 / 2.080</td></tr>
            <tr><td>SPI / CPI</td><td>EV/PV = 0,929 · EV/AC = 0,938</td><td class="c">0,929 / 0,938</td></tr>
            <tr><td>EAC / VAC</td><td>BAC/CPI = 4.606 · BAC − EAC = −288</td><td class="c">USD 4.606 rb</td></tr>
          </tbody>
        </table>`;
    }
  }

  function openQAModal(tab = 'A') {
    qaModal.classList.add('open');
    qaModal.setAttribute('aria-hidden', 'false');
    renderQATab(tab);
  }
  function closeOverlay(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (id === 'notesDrawer') document.getElementById('btnNotes').classList.remove('active');
  }

  // ==================== NAVIGATION & TRANSITIONS ====================
  function updateHUD(n) {
    const s = D.slides[n - 1];
    speakerLabel.textContent = s.speaker;
    chapterCrumb.textContent = s.ch;
    slideCounter.textContent = `${pad2(n)} / ${TOTAL}`;
    progressFill.style.width = `${(n / TOTAL) * 100}%`;
    bottomTitle.textContent = s.title;
    notesSpeaker.textContent = `${s.ch} · ${s.speaker}`;
    notesSlideTitle.textContent = `Slide ${pad2(n)} — ${s.title}`;
    notesContent.textContent = s.notes;
    btnPrev.disabled = n <= 1;
    btnNext.disabled = n >= TOTAL;

    document.querySelectorAll('.rail-dot').forEach(dot => {
      const st = Number(dot.dataset.slide);
      dot.classList.toggle('active',
        (st === 1 && n <= 2) || (st === 3 && n >= 3 && n <= 4) ||
        (st === 5 && n >= 5 && n <= 9) || (st === 10 && n >= 10 && n <= 12) ||
        (st === 13 && n >= 13));
    });
    document.querySelectorAll('.thumb-card').forEach(c => c.classList.toggle('active', Number(c.dataset.slide) === n));
    history.replaceState(null, '', `#${n}`);
    preloadAround(n);
  }

  function goTo(target, { skipPortal = false } = {}) {
    if (target < 1 || target > TOTAL || target === current || busy) return;
    const dir = target > current ? 'next' : 'prev';
    const prevS = D.slides[current - 1];
    const nextS = D.slides[target - 1];
    const mode = MODES[modeIdx].id;

    const commit = () => {
      current = target;
      renderSlide(current);
      updateHUD(current);
    };

    if (mode === 'mode-instant') { commit(); return; }

    busy = true;
    stageFrame.classList.add('transitioning');
    viewport.classList.remove('mode-blueprint', 'mode-aperture', 'mode-editorial');
    viewport.classList.add(mode);

    const crossed = !skipPortal && prevS.ch !== nextS.ch && nextS.portal;
    if (crossed) {
      portalKicker.textContent = nextS.ch;
      portalTitle.textContent = nextS.portal;
      portal.classList.remove('active');
      void portal.offsetWidth;
      portal.classList.add('active');
      setTimeout(commit, 230);
      setTimeout(() => {
        portal.classList.remove('active');
        stageFrame.classList.remove('transitioning');
        busy = false;
      }, 670);
    } else {
      commit();
      slideStage.classList.remove('anim-next', 'anim-prev');
      void slideStage.offsetWidth;
      slideStage.classList.add(`anim-${dir}`);
      if (mode === 'mode-blueprint') sweep.className = `blueprint-sweep sweep-${dir}`;
      setTimeout(() => {
        slideStage.classList.remove('anim-next', 'anim-prev');
        sweep.className = 'blueprint-sweep';
        stageFrame.classList.remove('transitioning');
        busy = false;
      }, 560);
    }
  }

  // Build 14-Slide Thumbnail Grid
  const thumbGrid = document.getElementById('thumbGrid');
  thumbGrid.innerHTML = D.slides.map(s => `
    <button class="thumb-card" data-slide="${s.id}">
      <img src="${slideSrc(s.id)}" alt="Slide ${s.id}" loading="lazy" />
      <div class="thumb-meta"><span class="thumb-num">${pad2(s.id)}</span>${s.title}</div>
    </button>`).join('');
  thumbGrid.querySelectorAll('.thumb-card').forEach(c => c.addEventListener('click', () => {
    closeOverlay('gridModal');
    goTo(Number(c.dataset.slide), { skipPortal: true });
  }));

  // Events
  btnNext.addEventListener('click', () => goTo(current + 1));
  btnPrev.addEventListener('click', () => goTo(current - 1));
  document.getElementById('btnHome').addEventListener('click', () => goTo(1, { skipPortal: true }));
  document.getElementById('btnReplay').addEventListener('click', replayVideos);
  document.getElementById('btnTransition').addEventListener('click', () => {
    modeIdx = (modeIdx + 1) % MODES.length;
    transitionLabel.textContent = MODES[modeIdx].label;
  });
  document.getElementById('btnQA').addEventListener('click', () => openQAModal('A'));
  document.getElementById('btnNotes').addEventListener('click', () => {
    const on = notesDrawer.classList.toggle('open');
    notesDrawer.setAttribute('aria-hidden', String(!on));
    document.getElementById('btnNotes').classList.toggle('active', on);
  });
  document.getElementById('btnGrid').addEventListener('click', () => {
    const on = gridModal.classList.toggle('open');
    gridModal.setAttribute('aria-hidden', String(!on));
  });
  document.getElementById('btnLaser').addEventListener('click', () => {
    const on = document.body.classList.toggle('laser-on');
    document.getElementById('btnLaser').classList.toggle('active', on);
  });
  document.getElementById('btnFullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });
  document.querySelectorAll('.qa-tab').forEach(b => b.addEventListener('click', () => renderQATab(b.dataset.qa)));
  document.querySelectorAll('.rail-dot').forEach(d => d.addEventListener('click', () => goTo(Number(d.dataset.slide))));
  document.querySelectorAll('.drawer-close').forEach(b => b.addEventListener('click', () => closeOverlay(b.dataset.close)));

  window.addEventListener('mousemove', e => {
    if (document.body.classList.contains('laser-on')) {
      laserDot.style.left = `${e.clientX}px`;
      laserDot.style.top = `${e.clientY}px`;
    }
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); goTo(current + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1); }
    else if (e.key.toLowerCase() === 'r') replayVideos();
    else if (e.key.toLowerCase() === 'q') qaModal.classList.contains('open') ? closeOverlay('qaModal') : openQAModal('A');
    else if (e.key.toLowerCase() === 'n') { const on = notesDrawer.classList.toggle('open'); notesDrawer.setAttribute('aria-hidden', String(!on)); document.getElementById('btnNotes').classList.toggle('active', on); }
    else if (e.key.toLowerCase() === 'g') { const on = gridModal.classList.toggle('open'); gridModal.setAttribute('aria-hidden', String(!on)); }
    else if (e.key.toLowerCase() === 'l') { const on = document.body.classList.toggle('laser-on'); document.getElementById('btnLaser').classList.toggle('active', on); }
    else if (e.key.toLowerCase() === 't') { modeIdx = (modeIdx + 1) % MODES.length; transitionLabel.textContent = MODES[modeIdx].label; }
    else if (e.key.toLowerCase() === 'h') document.body.classList.toggle('hud-hidden');
    else if (e.key.toLowerCase() === 'f') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); }
    else if (e.key === 'Escape') { closeOverlay('simModal'); closeOverlay('qaModal'); closeOverlay('notesDrawer'); closeOverlay('gridModal'); }
  });

  window.addEventListener('hashchange', () => {
    const h = Number(location.hash.replace('#', ''));
    if (h >= 1 && h <= TOTAL && h !== current) goTo(h, { skipPortal: true });
  });

  // Load video map then boot
  fetch('video-map.json')
    .then(r => r.json())
    .then(map => { videoMap = map; })
    .catch(() => {})
    .finally(() => {
      const initHash = Number(location.hash.replace('#', ''));
      if (initHash >= 1 && initHash <= TOTAL) current = initHash;
      renderSlide(current);
      updateHUD(current);
    });
})();
