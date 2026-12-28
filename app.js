(() => {
  'use strict';
  const D = window.PAB_DATA;
  const TOTAL = D.slides.length; // 15 slides ending cleanly at Terima Kasih

  const MODES = [
    { id: 'mode-blueprint', label: 'Blueprint' },
    { id: 'mode-editorial', label: 'Editorial' },
    { id: 'mode-instant', label: 'Instant' },
  ];

  let current = 1;
  let modeIdx = 0;
  let rafHandles = [];
  let state = {
    sysTab: 'power',
    failoverTest: false,
    wbsIdx: 2,
    ganttCritOnly: false,
    ganttSlip: 0,
    capexStress: 0,
    cashDetail: false,
    finScenario: 'base',
    roleFilter: 'ALL',
    selectedRisk: 'R01',
    riskFilter: 'ALL',
    evmFocus: 'spi',
    ccbMode: 'pm',
  };

  // DOM refs
  const stageFrame = document.getElementById('stageFrame');
  const viewport = document.getElementById('slideViewport');
  const scaler = document.getElementById('slideScaler');
  const canvasEl = document.getElementById('slideCanvas');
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

  const qaModal = document.getElementById('qaModal');
  const qaModalBody = document.getElementById('qaModalBody');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesSpeaker = document.getElementById('notesSpeaker');
  const notesSlideTitle = document.getElementById('notesSlideTitle');
  const notesContent = document.getElementById('notesContent');
  const gridModal = document.getElementById('gridModal');
  const laserDot = document.getElementById('laserDot');

  const pad2 = n => String(n).padStart(2, '0');

  function stopAnimations() {
    rafHandles.forEach(id => cancelAnimationFrame(id));
    rafHandles = [];
  }

  function resizeStage() {
    const rect = viewport.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    scaler.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', resizeStage);

  function headerHTML(s, sub, dark = false) {
    return `
      <div class="s-header rise d1">
        <div>
          <div class="s-kicker">PAB-1 SPECIAL REPORT · ${s.ch}</div>
          <h2 class="s-title">${s.title}</h2>
          <div class="s-sub">${sub}</div>
        </div>
        <div class="s-watermark">${s.badge}</div>
      </div>`;
  }

  function footerHTML(takeaway, right) {
    return `
      <div class="s-foot">
        <div><span class="takeaway-pill">KEY TAKEAWAY</span>${takeaway}</div>
        <div style="font-family:var(--font-mono);font-size:10.5px;">${right}</div>
      </div>`;
  }

  // ==================== 60FPS CANVAS ANIMATION 1: MODULAR DATA HALL (SLIDE 1 & 6) ====================
  function startDataHallCanvas(canvas, activeSys = 'all', failover = false) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cw = Math.max(480, canvas.clientWidth || 720);
    const ch = Math.max(240, canvas.clientHeight || 360);
    canvas.width = cw * 2;
    canvas.height = ch * 2;
    const W = 980, H = 480;
    const sx = canvas.width / W, sy = canvas.height / H;
    let t = 0;

    const particles = Array.from({ length: 42 }, (_, i) => ({
      p: Math.random(),
      speed: 0.004 + Math.random() * 0.004,
      type: i < 16 ? 'power' : (i < 30 ? 'cooling' : 'fiber'),
      lane: i % 4,
    }));

    function draw() {
      t += 0.025;
      ctx.save();
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Subtle blueprint grid
      ctx.strokeStyle = 'rgba(245, 241, 230, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const dim = sys => activeSys !== 'all' && activeSys !== sys ? 0.22 : 1;

      // Balanced centered coordinates across 980x480
      const powX = 36, powY = 58, powW = 205, powH = 158;
      const coolX = 36, coolY = 264, coolW = 205, coolH = 158;
      const hallX = 315, hallY = 54, hallW = 372, hallH = 372;
      const fibX = 758, fibY = 58, fibW = 186, fibH = 158;
      const bmsX = 758, bmsY = 264, bmsW = 186, bmsH = 158;

      function box(x, y, w, h, stroke, fill, title, sub, alpha = 1) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = stroke;
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(title, x + 16, y + 34);
        ctx.fillStyle = '#C8DBDC';
        ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(sub, x + 16, y + 60);
        ctx.restore();
      }

      // Draw Power Block
      box(powX, powY, powW, powH, '#EAB34B', 'rgba(234,179,75,0.10)', 'DAYA V3', failover ? 'GENSET 1000 kVA ON' : 'UPS N+1 · 500 kW', dim('power'));
      ctx.save(); ctx.globalAlpha = dim('power');
      ctx.fillStyle = failover ? '#FF6B57' : '#46D39A';
      ctx.font = '700 13.5px "JetBrains Mono", monospace';
      ctx.fillText(failover ? '● ATS FAILOVER ON' : '● UTILITY + N+1 OK', powX + 16, powY + 122);
      ctx.restore();

      // Draw Liquid Cooling Block
      box(coolX, coolY, coolW, coolH, '#3FD1A0', 'rgba(63,209,160,0.10)', 'COOLING V3', 'CDU · Chiller N+1', dim('cooling'));
      ctx.save(); ctx.globalAlpha = dim('cooling');
      ctx.fillStyle = '#7CEFD0';
      ctx.font = '700 13.5px "JetBrains Mono", monospace';
      const pueLive = (1.21 + Math.sin(t) * 0.015).toFixed(2).replace('.', ',');
      ctx.fillText(`PUE LIVE: ${pueLive}`, coolX + 16, coolY + 122);
      ctx.restore();

      // Draw Modular Data Hall + 4x 125kW AI Racks
      box(hallX, hallY, hallW, hallH, '#F5F1E6', 'rgba(11,59,66,0.55)', 'MODUL DATA HALL PAB-1 (V1)', '4 Rak AI × 125 kW = 500 kW IT', 1);
      for (let i = 0; i < 4; i++) {
        const rx = hallX + 24 + i * 84;
        const ry = hallY + 102;
        const pulse = 0.65 + 0.35 * Math.sin(t * 2 + i * 1.1);
        ctx.fillStyle = '#141B20';
        ctx.strokeStyle = activeSys === 'cooling' ? '#3FD1A0' : '#EAB34B';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(rx, ry, 70, 224, 7); ctx.fill(); ctx.stroke();

        for (let u = 0; u < 6; u++) {
          ctx.fillStyle = u === Math.floor(t * 2 + i) % 6 ? '#46D39A' : 'rgba(245,241,230,0.18)';
          ctx.fillRect(rx + 10, ry + 18 + u * 27, 50, 13);
        }
        ctx.fillStyle = `rgba(234, 179, 75, ${pulse})`;
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText(`R${i + 1}`, rx + 24, ry + 202);
        ctx.fillStyle = '#B8CECF';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText('125kW', rx + 14, ry + 218);
      }

      // Draw Dual Fiber Block
      box(fibX, fibY, fibW, fibH, '#6BA8FF', 'rgba(107,168,255,0.12)', 'FIBER V4', '2 Rute Diverse', dim('fiber'));
      ctx.save(); ctx.globalAlpha = dim('fiber');
      ctx.fillStyle = failover ? '#EAB34B' : '#9CC4FF';
      ctx.font = '700 13.5px "JetBrains Mono", monospace';
      ctx.fillText(failover ? 'RUTE B BACKUP' : 'A+B ACTIVE', fibX + 16, fibY + 122);
      ctx.restore();

      // Draw BMS/DCIM Block
      box(bmsX, bmsY, bmsW, bmsH, '#E8735A', 'rgba(232,115,90,0.12)', 'BMS / DCIM', 'FAT·SAT·IST', dim('bms'));
      ctx.save(); ctx.globalAlpha = dim('bms');
      ctx.fillStyle = '#FFB5A7';
      ctx.font = '700 13.5px "JetBrains Mono", monospace';
      ctx.fillText('LOAD: 100%', bmsX + 16, bmsY + 110);
      ctx.fillText('TEST: 4 JAM', bmsX + 16, bmsY + 132);
      ctx.restore();

      function drawLine(x1, y1, x2, y2, color, alpha, dashed = false) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        if (dashed) ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
      }
      drawLine(powX + powW, powY + 79, hallX, hallY + 128, '#EAB34B', dim('power'));
      drawLine(coolX + coolW, coolY + 79, hallX, hallY + 295, '#3FD1A0', dim('cooling'));
      drawLine(hallX + hallW, hallY + 112, fibX, fibY + 58, '#6BA8FF', dim('fiber'));
      drawLine(hallX + hallW, hallY + 164, fibX, fibY + 105, '#6BA8FF', dim('fiber'), failover);
      drawLine(hallX + hallW, hallY + 305, bmsX, bmsY + 79, '#E8735A', dim('bms'), true);

      particles.forEach(pt => {
        pt.p = (pt.p + pt.speed) % 1;
        let x, y, col, al;
        if (pt.type === 'power') {
          x = powX + powW + (hallX - (powX + powW)) * pt.p;
          y = powY + 79 + (hallY + 128 - (powY + 79)) * pt.p;
          col = '#FFD166'; al = dim('power');
        } else if (pt.type === 'cooling') {
          x = coolX + coolW + (hallX - (coolX + coolW)) * pt.p;
          y = coolY + 79 + (hallY + 295 - (coolY + 79)) * pt.p;
          col = '#52E3B6'; al = dim('cooling');
        } else {
          const routeB = pt.lane % 2 === 1;
          x = hallX + hallW + (fibX - (hallX + hallW)) * pt.p;
          y = routeB
            ? (hallY + 164 + (fibY + 105 - (hallY + 164)) * pt.p)
            : (hallY + 112 + (fibY + 58 - (hallY + 112)) * pt.p);
          col = '#82B6FF'; al = dim('fiber');
        }
        ctx.save();
        ctx.globalAlpha = al;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      ctx.restore();
      rafHandles.push(requestAnimationFrame(draw));
    }
    draw();
  }

  // ==================== 60FPS CANVAS ANIMATION 2: OHIO PORTS-PIKE GRID MAP (SLIDE 4) ====================
  function startOhioMapCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cw = Math.max(500, canvas.clientWidth || 680);
    const ch = Math.max(320, canvas.clientHeight || 460);
    canvas.width = cw * 2;
    canvas.height = ch * 2;
    const W = 1000, H = 620;
    const sx = canvas.width / W, sy = canvas.height / H;
    let t = 0;

    const nodes = [
      { x: 165, y: 130, r: 12, label: 'AEP OHIO 345 kV', sub: 'Transmisi Regional', col: '#EAB34B', lx: 40, ly: 82 },
      { x: 175, y: 470, r: 12, label: 'DOE PORTS (3.777 acre)', sub: 'Transfer >350 acre -> SODI', col: '#6BA8FF', lx: 40, ly: 525 },
      { x: 500, y: 300, r: 19, label: 'PAB-1 PILOT (500 kW IT)', sub: '24 Minggu · Piketon, Ohio', col: '#52E3B6', hero: true, lx: 358, ly: 356 },
      { x: 835, y: 135, r: 14, label: 'OPENAI / NVIDIA (800 MW)', sub: 'Target Kluster Awal 2028', col: '#E8735A', lx: 675, ly: 82 },
      { x: 835, y: 475, r: 14, label: 'EKOSISTEM AI 10 GW', sub: 'SB Energy · FAST-41 (2026)', col: '#A68BFF', lx: 695, ly: 528 },
    ];
    const edges = [[0, 2], [1, 2], [2, 3], [2, 4], [0, 3]];

    function draw() {
      t += 0.02;
      ctx.save();
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      ctx.clearRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(82, 227, 182, 0.06)';
      ctx.lineWidth = 1.2;
      for (let x = 0; x < W; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      for (let k = 0; k < 3; k++) {
        const rr = ((t * 48 + k * 85) % 250) + 28;
        ctx.strokeStyle = `rgba(82, 227, 182, ${Math.max(0, 0.36 - rr / 700)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(500, 300, rr, 0, Math.PI * 2); ctx.stroke();
      }

      edges.forEach(([a, b], idx) => {
        const na = nodes[a], nb = nodes[b];
        ctx.strokeStyle = 'rgba(245, 241, 230, 0.25)';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();

        const p = (t * 0.45 + idx * 0.21) % 1;
        const px = na.x + (nb.x - na.x) * p;
        const py = na.y + (nb.y - na.y) * p;
        ctx.fillStyle = '#EAB34B';
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
      });

      nodes.forEach(n => {
        ctx.fillStyle = n.col;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0D181C'; ctx.lineWidth = 3.5; ctx.stroke();

        ctx.fillStyle = '#F5F1E6';
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(n.label, n.lx, n.ly);
        ctx.fillStyle = '#9CB2B6';
        ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(n.sub, n.lx, n.ly + 24);
      });

      ctx.restore();
      rafHandles.push(requestAnimationFrame(draw));
    }
    draw();
  }

  // ==================== SLIDE RENDERERS (1 TO 14 — 100% LIVE, ENDING AT TERIMA KASIH) ====================
  function renderSlide(n) {
    stopAnimations();
    const s = D.slides[n - 1];
    const darkSlides = new Set([5, 14]);
    canvasEl.className = `slide-canvas${darkSlides.has(n) ? ' theme-dark' : ''}`;

    if (n === 1) {
      canvasEl.innerHTML = `
        <div class="cover-split">
          <div class="cover-left">
            <div class="cover-inst">TELKOM UNIVERSITY JAKARTA · S1 TEKNIK TELEKOMUNIKASI</div>
            <div class="cover-badge">01 · OPENING · RENCANA PROYEK TERINTEGRASI · KELOMPOK 2</div>
            <h1 class="cover-h1 rise d1">PAB-1: Pilot Data Hall Modular 500 kW IT</h1>
            <p class="cover-desc rise d2">Membuktikan kelayakan teknis &amp; finansial pilot modular 500 kW (4 rak × 125 kW) di kawasan PORTS–Pike, Piketon, Ohio dalam 24 minggu sebelum replikasi ekosistem AI skala 10 GW.</p>
            <div class="cover-agenda rise d3">
              <div class="agenda-item" data-jump="3"><b>01 · 0:30–2:00</b><span>Konteks 2026 &amp; Exec Summary</span></div>
              <div class="agenda-item" data-jump="5"><b>02 · 2:00–6:00</b><span>★ Golden Slide: Solusi, W17 &amp; NPV</span></div>
              <div class="agenda-item" data-jump="10"><b>03 · 6:00–8:30</b><span>SDM RACI, Risiko &amp; EVM W16</span></div>
              <div class="agenda-item" data-jump="13"><b>04 · 8:30–9:30</b><span>Keputusan GO &amp; Penutup</span></div>
            </div>
            <div class="cover-meta">Dosen: Dr. I Ketut Agung Enriko, S.T., M.Sc. &nbsp;|&nbsp; Alonso · Bagus · Prana · Farhan · EXT-01 PORTS–Pike</div>
          </div>
          <div class="cover-right">
            <div class="live-canvas-box rise d2">
              <div class="canvas-bar">
                <span>LIVE SCHEMATIC · ARSITEKTUR DATA HALL MODULAR 500 kW IT</span>
                <span class="live-dot">LIVE 60FPS</span>
              </div>
              <canvas id="coverCanvas"></canvas>
            </div>
            <div class="grid-2 rise d3">
              <div class="kpi-box"><div class="kpi-lbl">KAPASITAS IT PILOT</div><div class="kpi-val">500 kW IT</div><div class="kpi-sub">4 rak × 125 kW pilot modular</div></div>
              <div class="kpi-box"><div class="kpi-lbl">BASELINE DURASI</div><div class="kpi-val">24 Minggu</div><div class="kpi-sub">W24 (18 Jun 2027) · Tol. W26</div></div>
              <div class="kpi-box"><div class="kpi-lbl">INVESTASI AWAL (I0)</div><div class="kpi-val" style="color:var(--terra)">USD 4,704 jt</div><div class="kpi-sub">≈ Rp77,62 M (incl. kontingensi)</div></div>
              <div class="kpi-box"><div class="kpi-lbl">EFISIENSI DESAIN</div><div class="kpi-val" style="color:var(--emerald)">PUE &lt;= 1,25</div><div class="kpi-sub">±625 kW daya fasilitas desain</div></div>
            </div>
          </div>
        </div>`;
      startDataHallCanvas(document.getElementById('coverCanvas'), 'all', false);
      canvasEl.querySelectorAll('[data-jump]').forEach(el => el.addEventListener('click', () => goTo(Number(el.dataset.jump))));
      return;
    }

    if (n === 2) {
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Empat anggota inti Kelompok 2 bersama Eksternal Partner proyek asli (DOE · SODI & SB Energy + Vendor V1–V4). Klik kartu untuk lompat ke segmennya.')}
          <div class="s-body" style="justify-content:center;">
            <div class="grid-5">
              ${D.team.map((m, idx) => `
                <div class="team-card rise d${idx + 1}" data-jump="${m.jump}">
                  <div class="team-photo-wrap">
                    <img src="${m.photo}" alt="${m.name}" />
                    <span class="team-code-badge" style="background:${m.color}">${m.code}</span>
                  </div>
                  <div class="team-top-bar" style="background:${m.color}"></div>
                  <div class="team-name">${m.name}</div>
                  <div class="team-nim">${m.nim}</div>
                  <div class="team-role">${m.role}</div>
                  <div class="team-jump">${m.code === 'EXT-01' ? 'Lihat Vendor & RACI →' : 'Slide ' + m.slides + ' →'}</div>
                </div>`).join('')}
            </div>
          </div>
          ${footerHTML('*DOE · SODI & SB Energy adalah sponsor kawasan nyata PORTS–Pike (Piketon, Ohio) bersama 4 vendor eksekusi V1–V4 (97,7% CAPEX).', 'Slide 02 / 14 · Tim & Partner')}
        </div>`;
      canvasEl.querySelectorAll('[data-jump]').forEach(el => el.addEventListener('click', () => goTo(Number(el.dataset.jump))));
      return;
    }

    if (n === 3) {
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Investasi hyperscale butuh uji integrasi terukur: PAB-1 memodelkan 1 blok pilot modular 500 kW di Piketon, Ohio.')}
          <div class="s-body">
            <div class="grid-2" style="flex:1; grid-template-columns: 1.18fr 0.82fr;">
              <div class="live-canvas-box rise d2">
                <div class="canvas-bar">
                  <span>FIG. 02 — PETA KORIDOR DAYA OHIO &amp; TELEMETRI PORTS–PIKE</span>
                  <span class="live-dot">LIVE 60FPS</span>
                </div>
                <canvas id="ohioCanvas"></canvas>
              </div>
              <div class="card rise d3" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="sec-lbl">PEMANGKU KEPENTINGAN EKOSISTEM NYATA 2026</div>
                  <table class="ed-table">
                    <thead><tr><th style="width:125px;">PIHAK</th><th>PERAN DALAM EKOSISTEM</th></tr></thead>
                    <tbody>
                      ${D.stakeholders2026.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td></tr>`).join('')}
                    </tbody>
                  </table>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
                  <div style="background:#EAE4D5;padding:8px 10px;border-radius:5px;"><b style="font-family:var(--font-mono);font-size:10px;color:var(--terra);">DES 2025 · SODI</b><div style="font-size:11.5px;">&gt;350 acre lahan eks-DOE ditransfer bersih.</div></div>
                  <div style="background:#EAE4D5;padding:8px 10px;border-radius:5px;"><b style="font-family:var(--font-mono);font-size:10px;color:var(--teal);">MAR 2026 · 10 GW</b><div style="font-size:11.5px;">Groundbreaking ekosistem AI; OpenAI 800 MW (2028).</div></div>
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('Pilot 500 kW dalam 24 minggu memvalidasi daya, liquid cooling, & fiber sebelum belanja skala gigawatt.', 'Konteks Nyata 2025–2026')}
        </div>`;
      startOhioMapCanvas(document.getElementById('ohioCanvas'));
      return;
    }

    if (n === 4) {
      const rows = [
        ['TUJUAN PROYEK', '#0B3B42', '#F5F1E6', 'Membangun pilot data hall modular 500 kW IT (4 rak × 125 kW) di PORTS–Pike dengan seluruh sistem fasilitas teruji bersama.'],
        ['PROBLEM', '#C44B34', '#FFFFFF', 'Jadwal 24 minggu sangat ketat dengan titik temu konvergensi W17 (M&E, modul prefab, fiber) serta puncak kas B5 (34,6% BAC).'],
        ['SOLUTION', '#2F6FD0', '#FFFFFF', 'Eksekusi terintegrasi 4 vendor (V1–V4), pembekuan BoD di W7, gerbang mutu FAT–SAT–IST, dan kendali EVM serta Change Control.'],
        ['KEY TARGETS', '#2D8A68', '#FFFFFF', 'PUE desain <= 1,25 · Uji beban penuh 100% selama 4 jam · Redundansi N+1 terverifikasi · Baseline W24 (toleransi maksimal W26).'],
        ['VERDICT', '#C88A2B', '#15181C', 'CONDITIONAL GO: Lanjut bila slot pabrik M&E V3 terkunci W9, izin awal terbit W8, dan dana puncak kas B5 (USD 1.493,6 rb) siap.'],
      ];
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Ringkasan Eksekutif: NPV positif, durasi 24 minggu, dan 5 deliverable mengunci satu baseline terverifikasi.')}
          <div class="s-body">
            <div style="display:flex;flex-direction:column;gap:8px;" class="rise d2">
              ${rows.map(([t, bg, fg, v]) => `
                <div class="es-row">
                  <div class="es-tag" style="background:${bg};color:${fg}">${t}</div>
                  <div class="es-val">${v}</div>
                </div>`).join('')}
            </div>
            <div class="grid-5 rise d3" style="margin-top:4px;">
              <div class="kpi-box"><div class="kpi-lbl">DURASI PROYEK</div><div class="kpi-val">24 Minggu</div><div class="kpi-sub">Baseline W24 (Tol. W26)</div></div>
              <div class="kpi-box"><div class="kpi-lbl">INVESTASI AWAL</div><div class="kpi-val" style="color:var(--terra)">USD 4,704 jt</div><div class="kpi-sub">CAPEX 3.860 + OPEX 458 + Kont. 386</div></div>
              <div class="kpi-box"><div class="kpi-lbl">NPV DASAR (10%)</div><div class="kpi-val" style="color:var(--emerald)">+USD 423,1 rb</div><div class="kpi-sub">Horizon 10 thn (positif &gt; 0)</div></div>
              <div class="kpi-box"><div class="kpi-lbl">IRR PROYEK</div><div class="kpi-val" style="color:var(--blue)">11,99%</div><div class="kpi-sub">Melampaui biaya modal 10%</div></div>
              <div class="kpi-box"><div class="kpi-lbl">PAYBACK PERIOD</div><div class="kpi-val" style="color:var(--gold)">5,73 Tahun</div><div class="kpi-sub">ROI kumulatif 10 thn: 79,76%</div></div>
            </div>
          </div>
          ${footerHTML('Seluruh angka bersumber dari laporan terverifikasi PAB-1 (asumsi kurs Rp16.500/USD).', 'Executive Summary')}
        </div>`;
      return;
    }

    if (n === 5) {
      const curSys = D.systems.find(x => x.id === state.sysTab) || D.systems[0];
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Klik tab 01–04 di kiri untuk menyorot arsitektur & simulasi tiap sistem secara langsung.', true)}
          <div class="s-body">
            <div style="display:grid;grid-template-columns:305px 1fr;gap:14px;flex:1;">
              <div class="rise d2" style="display:flex;flex-direction:column;">
                ${D.systems.map(sy => `
                  <button class="sys-tab${sy.id === state.sysTab ? ' active' : ''}" data-sys="${sy.id}">
                    <div class="st-num">SISTEM ${sy.num} · ${sy.metric}</div>
                    <strong>${sy.name}</strong>
                    <small>${sy.short}</small>
                  </button>`).join('')}
                <div class="card-teal" style="margin-top:auto;padding:10px 12px;font-size:11px;">
                  <b style="color:#FF9E8A;font-family:var(--font-mono);">OUT OF SCOPE:</b>
                  GPU/server tenant, pembangkit kampus, remediasi lahan, dan operasi pasca W24.
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;" class="rise d3">
                <div class="live-canvas-box" style="flex:1;border-color:rgba(245,241,230,0.22);">
                  <div class="canvas-bar">
                    <span>SIMULATOR ARSITEKTUR · FOKUS: ${curSys.name.toUpperCase()}</span>
                    <div style="display:flex;gap:8px;align-items:center;">
                      <button class="sim-btn${state.failoverTest ? ' active' : ''}" id="btnFailover" style="padding:3px 8px;font-size:10px;">
                        ${state.failoverTest ? '⚡ Failover N+1 AKTIF' : '⚡ Uji Failover N+1'}
                      </button>
                      <span class="live-dot">LIVE 60FPS</span>
                    </div>
                  </div>
                  <canvas id="goldenCanvas"></canvas>
                </div>
                <div class="card-teal" style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:12px;">
                  <div>
                    <div class="sec-lbl">${curSys.num} · ${curSys.name} — SPESIFIKASI KUNCI</div>
                    <ul style="padding-left:16px;font-size:12px;line-height:1.5;color:var(--cream);">
                      ${curSys.specs.map(sp => `<li>${sp}</li>`).join('')}
                    </ul>
                  </div>
                  <div style="border-left:1px solid rgba(245,241,230,0.18);padding-left:12px;">
                    <div class="sec-lbl">GATE KEPUTUSAN &amp; DEFINITION OF DONE</div>
                    <div style="font-size:11.5px;line-height:1.5;color:var(--ink-light-sub);">
                      <b style="color:var(--cream)">G1 (W1)</b> Charter · <b style="color:var(--cream)">G2 (W11)</b> Desain Final · <b style="color:var(--cream)">G3 (W20)</b> Siap SAT.<br/>
                      <b style="color:#46D39A">DoD:</b> Uji beban penuh 100% 4 jam tanpa gangguan, redundansi N+1 terverifikasi, dokumen as-built &amp; punch list kritis ditutup.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('Satu sistem belum siap berarti fasilitas belum boleh diterima — keempat sistem wajib lulus uji terpadu.', '★ Hero Golden Slide')}
        </div>`;
      startDataHallCanvas(document.getElementById('goldenCanvas'), state.sysTab, state.failoverTest);
      canvasEl.querySelectorAll('[data-sys]').forEach(b => b.addEventListener('click', () => { state.sysTab = b.dataset.sys; renderSlide(5); }));
      document.getElementById('btnFailover').addEventListener('click', () => { state.failoverTest = !state.failoverTest; renderSlide(5); });
      return;
    }

    if (n === 6) {
      const selWbs = D.wbs[state.wbsIdx] || D.wbs[0];
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Klik salah satu dari 7 fase WBS di bawah untuk melihat rincian sub-paket kerja dan pemiliknya.')}
          <div class="s-body">
            <div class="wbs-grid rise d2">
              ${D.wbs.map((w, i) => `
                <button class="wbs-col${i === state.wbsIdx ? ' active' : ''}" data-wbs="${i}">
                  <div class="wbs-head" style="background:${w.color}">${w.id}. ${w.title}</div>
                  <div class="wbs-meta">${w.weeks}<br/><b>${w.owner}</b></div>
                  <ul class="wbs-list">${w.items.slice(0, 4).map(it => `<li><b>${it[0]}</b> ${it[1]}</li>`).join('')}</ul>
                </button>`).join('')}
            </div>

            <div class="card-dark rise d3" style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px;">
              <div>
                <div class="sec-lbl" style="margin-bottom:3px;">DETAIL FASE TERPILIH · WBS ${selWbs.id} (${selWbs.title.toUpperCase()})</div>
                <div style="font-size:12.5px;color:var(--cream);">
                  ${selWbs.items.map(it => `<span style="margin-right:12px;"><b style="color:var(--gold-bright)">${it[0]}</b> ${it[1]} <small style="color:#9CB2B6">(${it[2]})</small></span>`).join('')}
                </div>
              </div>
              <div style="font-family:var(--font-mono);font-size:11px;color:#46D39A;white-space:nowrap;">PIC: ${selWbs.owner}</div>
            </div>

            <div class="card rise d4" style="padding:10px 14px;">
              <div class="sec-lbl" style="margin-bottom:2px;">KEY MILESTONES &amp; 3 GATE KEPUTUSAN (G1 · G2 · G3)</div>
              <div class="ms-bar">
                <div class="ms-line"></div>
                ${D.milestones.map(m => `
                  <div class="ms-node">
                    <div class="ms-wk" style="background:${m.col}">${m.wk}</div>
                    <div class="ms-dia" style="background:${m.col}"></div>
                    <div class="ms-lbl">${m.label}</div>
                    <div class="ms-sub">${m.sub}</div>
                  </div>`).join('')}
              </div>
            </div>
          </div>
          ${footerHTML('Setiap paket kerja punya pemilik internal & vendor eksplisit agar nol celah sebelum W17.', 'Bagus · Lampiran B (Tekan Q)')}
        </div>`;
      canvasEl.querySelectorAll('[data-wbs]').forEach(b => b.addEventListener('click', () => { state.wbsIdx = Number(b.dataset.wbs); renderSlide(6); }));
      return;
    }

    if (n === 7) {
      const slip = state.ganttSlip;
      const finishWk = 24 + slip;
      const statusMsg = slip === 0
        ? 'Baseline W24 (18 Juni 2027) — Tepat waktu, pita toleransi W25–W26 utuh.'
        : (slip <= 2
          ? `Slip +${slip} mgg di M&E V3 → Serah terima geser ke W${finishWk} (masih dalam batas toleransi W26).`
          : `PERINGATAN: Slip +${slip} mgg → Serah terima W${finishWk} MELAMPAUI batas toleransi W26!`);
      const statusBg = slip === 0 ? 'var(--emerald-soft)' : (slip <= 2 ? 'var(--gold-soft)' : 'var(--terra-soft)');
      const statusCol = slip === 0 ? 'var(--emerald)' : (slip <= 2 ? '#9A640A' : 'var(--terra)');

      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Batang terracotta menandai jalur kritis (float = 0). Klik tombol Uji Dampak Slip W17 untuk simulasi langsung.')}
          <div class="s-body">
            <div class="card rise d2" style="padding:12px 14px;">
              <div class="gantt-row" style="height:22px;margin-bottom:4px;">
                <div class="sec-lbl" style="margin:0;">AKTIVITAS UTAMA (W1 – W24 + TOL. W25–26)</div>
                <div style="display:grid;grid-template-columns:repeat(26,1fr);text-align:center;font-family:var(--font-mono);font-size:9px;color:var(--ink-sub);">
                  ${Array.from({ length: 26 }, (_, i) => {
                    const wk = i + 1;
                    const key = [1, 7, 11, 17, 20, 24].includes(wk);
                    return `<span style="${key ? 'color:var(--terra);font-weight:800;' : ''}${wk > 24 ? 'color:var(--gold);font-weight:700;' : ''}">${wk}</span>`;
                  }).join('')}
                </div>
              </div>
              <div class="gantt-wrap">
                ${D.gantt.map(g => {
                  const st = g.postW17 ? g.start + slip : g.start;
                  const en = g.postW17 ? Math.min(26, g.end + slip) : (g.slipBranch ? Math.min(26, g.end + slip) : g.end);
                  const leftPct = ((st - 1) / 26) * 100;
                  const widthPct = ((en - st + 1) / 26) * 100;
                  const dim = state.ganttCritOnly && !g.critical;
                  return `
                    <div class="gantt-row">
                      <div class="gantt-lbl" style="${g.critical ? 'color:var(--ink);font-weight:700;' : 'color:var(--ink-sub);'}">${g.label}</div>
                      <div class="gantt-track">
                        <div class="gantt-tol-zone"></div>
                        <div class="gantt-w17-line"></div>
                        <div class="gantt-bar ${g.critical ? 'crit' : 'norm'}${dim ? ' dimmed' : ''}" style="left:${leftPct}%;width:${widthPct}%;">
                          W${st}${en !== st ? '–' + en : ''}
                        </div>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>

            <div class="grid-2 rise d3" style="grid-template-columns: 1.15fr 0.85fr; align-items: stretch;">
              <div class="card" style="background:${statusBg};border-color:${statusCol};display:flex;align-items:center;padding:10px 14px;">
                <div>
                  <div style="font-family:var(--font-mono);font-size:10px;font-weight:700;color:${statusCol};">SIMULATOR DAMPAK KONVERGENSI W17</div>
                  <div style="font-size:12.5px;font-weight:700;color:var(--ink);margin-top:2px;">${statusMsg}</div>
                </div>
              </div>
              <div class="card-dark" style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 12px;">
                <button class="sim-btn${state.ganttCritOnly ? ' active' : ''}" id="btnCritOnly">Jalur Kritis</button>
                <div style="display:flex;gap:5px;">
                  ${[0, 1, 2, 3].map(v => `<button class="sim-btn${slip === v ? ' active' : ''}" data-slip="${v}">${v === 0 ? 'W24' : '+' + v + ' Mgg'}</button>`).join('')}
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('Keterlambatan sebelum W17 ditentukan cabang terlama; setelah W17 langsung menggeser serah terima W24.', 'Bagus · Interactive Gantt')}
        </div>`;
      document.getElementById('btnCritOnly').addEventListener('click', () => { state.ganttCritOnly = !state.ganttCritOnly; renderSlide(7); });
      canvasEl.querySelectorAll('[data-slip]').forEach(b => b.addEventListener('click', () => { state.ganttSlip = Number(b.dataset.slip); renderSlide(7); }));
      return;
    }

    if (n === 8) {
      const mult = 1 + state.capexStress / 100;
      const capexNow = Math.round(3860 * mult);
      const kontLeft = Math.max(0, 386 - (capexNow - 3860));
      const extraFund = Math.max(0, (capexNow - 3860) - 386);
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Total investasi awal I0 USD 4.704 rb (Rp77,62 M). Uji kenaikan CAPEX +10% / +15% atau buka rincian Cash Call B5.')}
          <div class="s-body">
            <div class="grid-3 rise d2">
              <div class="kpi-box"><div class="kpi-lbl">CAPEX LANGSUNG (82,1%)</div><div class="kpi-val">USD ${capexNow.toLocaleString('id-ID')} rb</div><div class="kpi-sub">8 paket fasilitas utama (V1–V4)</div></div>
              <div class="kpi-box"><div class="kpi-lbl">OPEX PROYEK 24 MGG (9,7%)</div><div class="kpi-val" style="color:var(--blue)">USD 458 rb</div><div class="kpi-sub">Tim internal 258 rb + operasional proyek</div></div>
              <div class="kpi-box" style="${extraFund > 0 ? 'background:var(--terra-soft);border-color:var(--terra);' : ''}">
                <div class="kpi-lbl">SISA KONTINGENSI 10% (386 RB)</div>
                <div class="kpi-val" style="color:${extraFund > 0 ? 'var(--terra)' : 'var(--gold)'}">${extraFund > 0 ? '−USD ' + extraFund + ' rb' : 'USD ' + kontLeft + ' rb'}</div>
                <div class="kpi-sub">${extraFund > 0 ? 'BUTUH DANA TAMBAHAN (CCB)' : (kontLeft === 0 ? 'Seluruh kontingensi habis terpakai' : 'Cadangan aman (butuh persetujuan)')}</div>
              </div>
            </div>

            <div class="grid-2 rise d3" style="flex:1; grid-template-columns: 1.05fr 0.95fr;">
              <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <div class="sec-lbl" style="margin:0;">8 PAKET CAPEX LANGSUNG (TOP 3 = 69,9%)</div>
                  <div style="display:flex;gap:4px;">
                    ${[0, 10, 15].map(st => `<button class="sim-btn${state.capexStress === st ? ' active' : ''}" data-stress="${st}" style="padding:3px 7px;font-size:10px;">${st === 0 ? 'Base' : '+' + st + '%'}</button>`).join('')}
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${D.capex.map(c => {
                    const v = Math.round(c.val * mult);
                    const pct = (c.val / 3860 * 100).toFixed(1).replace('.', ',');
                    const w = Math.min(100, (v / 1300) * 100);
                    return `
                      <div style="display:grid;grid-template-columns:168px 1fr 98px;align-items:center;gap:8px;font-size:11.5px;">
                        <span style="font-weight:${c.top3 ? '700' : '500'}">${c.name} <small style="color:var(--ink-sub)">(${c.vendor})</small></span>
                        <div style="height:15px;background:#E8E2D4;border-radius:3px;overflow:hidden;">
                          <div style="height:100%;width:${w}%;background:${c.top3 ? 'var(--teal)' : '#5B8FB9'};transition:width 0.35s;"></div>
                        </div>
                        <span style="font-family:var(--font-mono);font-size:10.5px;font-weight:700;text-align:right;">$${v.toLocaleString('id-ID')}k (${pct}%)</span>
                      </div>`;
                  }).join('')}
                </div>
              </div>

              <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div class="sec-lbl" style="margin:0;">ARUS KAS B1–B6 (BAC USD 4.318 RB)</div>
                  <button class="sim-btn${state.cashDetail ? ' active' : ''}" id="btnCashB5" style="padding:3px 8px;font-size:10px;">Rincian Cash Call B5</button>
                </div>
                <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;align-items:end;height:195px;padding-top:16px;">
                  ${D.cashMonthly.map(m => {
                    const h = Math.max(8, (m.val / 1550) * 155);
                    return `
                      <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                        <div style="font-family:var(--font-mono);font-size:10px;font-weight:700;color:${m.peak ? 'var(--terra)' : 'var(--ink)'};">${m.val.toFixed(1).replace('.', ',')}</div>
                        <div style="width:100%;height:${h}px;background:${m.peak ? 'var(--terra)' : 'var(--teal)'};border-radius:4px 4px 0 0;transition:height 0.4s;"></div>
                        <div style="font-family:var(--font-mono);font-size:10px;font-weight:700;">${m.b}</div>
                        <div style="font-size:9px;color:var(--ink-sub);">${m.w}</div>
                      </div>`;
                  }).join('')}
                </div>
                <div style="background:${state.cashDetail ? 'var(--terra-soft)' : 'var(--gold-soft)'};border:1px solid ${state.cashDetail ? 'var(--terra)' : 'var(--gold)'};border-radius:5px;padding:8px 10px;font-size:11.5px;">
                  ${state.cashDetail
                    ? '<b>Cash Call B5 (W17–W20 = USD 1.493,6 rb / 34,6% BAC):</b> Pelunasan kirim M&E V3 + kirim/pasang modul V1 + termin awal instalasi paralel.'
                    : '<b>Puncak Kas B5:</b> USD 1.493,6 rb (34,6% biaya sebelum kontingensi). Kesiapan dana B5 menjadi syarat mutlak Conditional GO.'}
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('Top 3 CAPEX (Prefab, Daya, Liquid Cooling) = 69,9%; puncak kas B5 wajib diamankan sejak W9.', 'Bagus · Lampiran C (Tekan Q)')}
        </div>`;
      canvasEl.querySelectorAll('[data-stress]').forEach(b => b.addEventListener('click', () => { state.capexStress = Number(b.dataset.stress); renderSlide(8); }));
      document.getElementById('btnCashB5').addEventListener('click', () => { state.cashDetail = !state.cashDetail; renderSlide(8); });
      return;
    }

    if (n === 9) {
      const sc = D.financialScenarios.find(x => x.id === state.finScenario) || D.financialScenarios[0];
      // Build dynamic SVG cumulative cash flow chart
      const svgW = 660, svgH = 290, padL = 56, padR = 24, padT = 24, padB = 34;
      const plotW = svgW - padL - padR, plotH = svgH - padT - padB;
      const yMin = -5200, yMax = 4400;
      const mapX = t => padL + (t / 10) * plotW;
      const mapY = v => padT + ((yMax - v) / (yMax - yMin)) * plotH;
      const zeroY = mapY(0);
      const pts = sc.cum.map((v, t) => `${mapX(t).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
      const pbX = mapX(sc.paybackX);

      // Build split fill paths (neg below 0, pos above 0)
      const areaPath = `M ${mapX(0)} ${zeroY} ` + sc.cum.map((v, t) => `L ${mapX(t)} ${mapY(v)}`).join(' ') + ` L ${mapX(10)} ${zeroY} Z`;

      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Kurva 10 tahun (r = 10%, tarif USD 220/kW/bln, reinvestasi T6 USD 180 rb). Klik 3 skenario untuk simulasi.')}
          <div class="s-body">
            <div class="grid-4 rise d2">
              <div class="kpi-box"><div class="kpi-lbl">NPV SKENARIO AKTIF</div><div class="kpi-val" style="color:${sc.color}">${sc.npv}</div><div class="kpi-sub">Status: <b>${sc.badge}</b></div></div>
              <div class="kpi-box"><div class="kpi-lbl">IRR</div><div class="kpi-val">${sc.irr}</div><div class="kpi-sub">Batas biaya modal: 10,0%</div></div>
              <div class="kpi-box"><div class="kpi-lbl">PAYBACK PERIOD</div><div class="kpi-val" style="color:var(--gold)">${sc.payback}</div><div class="kpi-sub">ROI kumulatif 10 thn: ${sc.roi}</div></div>
              <div class="kpi-box"><div class="kpi-lbl">TCO 10 TAHUN</div><div class="kpi-val" style="color:var(--blue)">USD 9.184 rb</div><div class="kpi-sub">I0 4.704 + Ops 4.300 + Reinv 180</div></div>
            </div>

            <div class="grid-2 rise d3" style="flex:1; grid-template-columns: 1.24fr 0.76fr;">
              <div class="card-dark" style="display:flex;flex-direction:column;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <div class="sec-lbl" style="margin:0;">CUMULATIVE CASH FLOW (T0 – T10 · USD RB)</div>
                  <span style="font-family:var(--font-mono);font-size:10px;color:#46D39A;">Payback = ${sc.payback}</span>
                </div>
                <svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;height:100%;">
                  <defs>
                    <clipPath id="clipNeg"><rect x="${padL}" y="${zeroY}" width="${plotW}" height="${svgH - zeroY}"/></clipPath>
                    <clipPath id="clipPos"><rect x="${padL}" y="0" width="${plotW}" height="${zeroY}"/></clipPath>
                  </defs>
                  ${[-4000, -2000, 0, 2000, 4000].map(g => `
                    <line x1="${padL}" y1="${mapY(g)}" x2="${svgW - padR}" y2="${mapY(g)}" stroke="${g === 0 ? 'rgba(245,241,230,0.55)' : 'rgba(245,241,230,0.1)'}" stroke-dasharray="${g === 0 ? '' : '4 4'}"/>
                    <text x="${padL - 8}" y="${mapY(g) + 4}" fill="#9CB2B6" font-size="10" font-family="JetBrains Mono" text-anchor="end">${g}</text>`).join('')}
                  <path d="${areaPath}" fill="rgba(196,75,52,0.34)" clip-path="url(#clipNeg)"/>
                  <path d="${areaPath}" fill="rgba(63,209,160,0.30)" clip-path="url(#clipPos)"/>
                  <line x1="${pbX}" y1="${padT}" x2="${pbX}" y2="${svgH - padB}" stroke="#EAB34B" stroke-width="1.6" stroke-dasharray="5 4"/>
                  <circle cx="${pbX}" cy="${zeroY}" r="5.5" fill="#EAB34B"/>
                  <text x="${pbX + 8}" y="${zeroY + 18}" fill="#EAB34B" font-size="11" font-weight="700" font-family="JetBrains Mono">Payback ${sc.payback}</text>
                  <polyline points="${pts}" fill="none" stroke="#F5F1E6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                  ${sc.cum.map((v, t) => `
                    <circle cx="${mapX(t)}" cy="${mapY(v)}" r="4" fill="${v >= 0 ? '#52E3B6' : '#F26D6D'}" stroke="#15181C" stroke-width="1.5"/>
                    <text x="${mapX(t)}" y="${svgH - 12}" fill="#C8DBDC" font-size="10.5" font-family="JetBrains Mono" text-anchor="middle">T${t}</text>`).join('')}
                  <text x="${mapX(10) - 6}" y="${mapY(sc.cum[10]) - 10}" fill="#52E3B6" font-size="11" font-weight="700" font-family="JetBrains Mono" text-anchor="end">T10: +${sc.cum[10].toLocaleString('id-ID')}k</text>
                </svg>
              </div>

              <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="sec-lbl">SIMULASI INTERAKTIF SENSITIVITAS ⚡</div>
                  <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                    ${D.financialScenarios.map(opt => `
                      <button class="sim-btn${opt.id === state.finScenario ? ' active' : ''}" data-fin="${opt.id}" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;text-align:left;">
                        <span>${opt.label}</span>
                        <span>${opt.npv} · ${opt.badge}</span>
                      </button>`).join('')}
                  </div>
                </div>
                <div style="background:#EAE4D5;border-left:4px solid ${sc.color};padding:11px 13px;border-radius:4px;font-size:12px;line-height:1.5;">
                  <b style="color:${sc.color};font-family:var(--font-mono);">IMPLIKASI KEPUTUSAN:</b><br/>${sc.note}
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('NPV dasar +USD 423,1 rb layak, namun sensitif terhadap pendapatan −5% & CAPEX +5%.', 'Prana · Lampiran A (Tekan Q)')}
        </div>`;
      canvasEl.querySelectorAll('[data-fin]').forEach(b => b.addEventListener('click', () => { state.finScenario = b.dataset.fin; renderSlide(9); }));
      return;
    }

    if (n === 10) {
      const roleObj = D.roles.find(r => r.code === state.roleFilter);
      const bars = roleObj ? roleObj.load.map(v => Math.round((v / 4) * 100)) : D.workloadTotals.map(v => Number(((v / 24) * 100).toFixed(1)));
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, '97,7% CAPEX langsung dieksekusi 4 vendor (V1–V4); 6 fungsi internal fokus pada integrasi & RACI.')}
          <div class="s-body">
            <div class="grid-2" style="flex:1; grid-template-columns: 0.94fr 1.06fr;">
              <div class="card rise d2" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="sec-lbl">A. TIM INTERNAL (6 FUNGSI · 107 MGG-ORG · USD 258 RB)</div>
                  <table class="ed-table">
                    <thead><tr><th>KODE</th><th>PERAN INTERNAL</th><th class="c">MGG</th><th class="c">BIAYA</th></tr></thead>
                    <tbody>
                      ${D.roles.map(r => `<tr><td><b>${r.code}</b></td><td>${r.name}</td><td class="c">${r.mgg}</td><td class="c">$${r.cost.toFixed(1).replace('.', ',')}k</td></tr>`).join('')}
                    </tbody>
                  </table>
                </div>
                <div style="margin-top:8px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <div class="sec-lbl" style="margin:0;">UTILISASI B1–B6 (BATAS 100%)</div>
                    <div style="display:flex;gap:3px;">
                      <button class="sim-btn${state.roleFilter === 'ALL' ? ' active' : ''}" data-role="ALL" style="padding:2px 6px;font-size:9.5px;">ALL</button>
                      ${D.roles.map(r => `<button class="sim-btn${state.roleFilter === r.code ? ' active' : ''}" data-role="${r.code}" style="padding:2px 6px;font-size:9.5px;">${r.code}</button>`).join('')}
                    </div>
                  </div>
                  <div style="position:relative;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;align-items:end;height:112px;border-bottom:1px solid var(--cream-line);padding-top:16px;">
                    <div style="position:absolute;left:0;right:0;top:16px;border-top:1.5px dashed var(--terra);pointer-events:none;"></div>
                    ${bars.map((pct, i) => `
                      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
                        <span style="font-family:var(--font-mono);font-size:9.5px;font-weight:700;color:${pct > 100 ? 'var(--terra)' : 'var(--ink)'};">${String(pct).replace('.', ',')}%</span>
                        <div style="width:100%;height:${Math.min(82, pct * 0.8)}px;background:${pct >= 90 ? 'var(--gold)' : 'var(--teal)'};border-radius:3px 3px 0 0;transition:height 0.3s;"></div>
                        <span style="font-family:var(--font-mono);font-size:9.5px;">B${i + 1}</span>
                      </div>`).join('')}
                  </div>
                </div>
              </div>

              <div style="display:flex;flex-direction:column;gap:10px;" class="rise d3">
                <div class="card" style="padding:11px 13px;">
                  <div class="sec-lbl">B. 4 VENDOR EKSTERNAL (USD 3.770 RB · 97,7% CAPEX)</div>
                  <table class="ed-table">
                    <thead><tr><th>ID</th><th>VENDOR &amp; LINGKUP</th><th class="c">NILAI</th><th class="c">PERIODE</th></tr></thead>
                    <tbody>
                      ${D.vendors.map(v => `<tr><td><b>${v.id}</b></td><td>${v.name}</td><td class="c">${v.val}</td><td class="c">${v.period}</td></tr>`).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="card" style="padding:11px 13px;flex:1;">
                  <div class="sec-lbl">C. MATRIKS RACI (1 AKUNTABILITAS 'A' PER DELIVERABLE)</div>
                  <table class="ed-table" style="font-size:10.8px;">
                    <thead><tr><th>DELIVERABLE</th><th class="c">SPN</th><th class="c">PM</th><th class="c">ME</th><th class="c">CM</th><th class="c">NW</th><th class="c">PC</th><th class="c">HSE</th><th class="c">V1–4</th></tr></thead>
                    <tbody>
                      ${D.raci.map(row => `<tr><td><b>${row[0]}</b></td>${row.slice(1).map(cell => `<td class="c ${cell === 'A' ? 'raci-a' : (cell === 'R' ? 'raci-r' : '')}">${cell}</td>`).join('')}</tr>`).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('Puncak utilisasi B3 = 91,7% (22/24 mgg-org, nol overallocation); RACI tegas 1 Accountable.', 'Prana · Lampiran D (Tekan Q)')}
        </div>`;
      canvasEl.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => { state.roleFilter = b.dataset.role; renderSlide(10); }));
      return;
    }

    if (n === 11) {
      const selR = D.risks.find(r => r.id === state.selectedRisk) || D.risks[0];
      const scSel = selR.p * selR.i;
      const lvlSel = scSel >= 20 ? 'KRITIS' : (scSel >= 12 ? 'TINGGI' : 'SEDANG');
      const colSel = scSel >= 20 ? 'var(--terra)' : (scSel >= 12 ? 'var(--gold)' : 'var(--blue)');

      const cellMap = {};
      D.risks.forEach(r => {
        const sc = r.p * r.i;
        if (state.riskFilter === 'CRIT' && sc < 20) return;
        if (state.riskFilter === 'HIGH' && (sc < 12 || sc >= 20)) return;
        if (state.riskFilter === 'MED' && sc >= 12) return;
        const k = `${r.p}-${r.i}`;
        (cellMap[k] ||= []).push(r);
      });

      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Klik kode R01–R15 di Risk Matrix 5×5 untuk melihat pemicu, pemilik, dan mitigasi preventifnya secara langsung.')}
          <div class="s-body">
            <div class="grid-2" style="flex:1; grid-template-columns: 1.08fr 0.92fr;">
              <div class="card rise d2" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <div class="sec-lbl" style="margin:0;">RISK MATRIX 5×5 (PROBABILITAS × DAMPAK)</div>
                  <div style="display:flex;gap:4px;">
                    ${[['ALL', 'Semua (15)'], ['CRIT', 'Kritis (2)'], ['HIGH', 'Tinggi (5)'], ['MED', 'Sedang (8)']].map(([k, l]) =>
                      `<button class="sim-btn${state.riskFilter === k ? ' active' : ''}" data-rf="${k}" style="padding:3px 7px;font-size:9.5px;">${l}</button>`).join('')}
                  </div>
                </div>
                <div class="risk-grid">
                  ${[5, 4, 3, 2, 1].map(p => `
                    <div style="display:grid;place-items:center;font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--ink-sub);">P${p}</div>
                    ${[1, 2, 3, 4, 5].map(i => {
                      const sc = p * i;
                      const cls = sc >= 20 ? 'rm-crit' : (sc >= 12 ? 'rm-high' : (sc >= 6 ? 'rm-med' : 'rm-low'));
                      const list = cellMap[`${p}-${i}`] || [];
                      return `
                        <div class="rm-cell ${cls}">
                          <div class="rm-score">${sc}</div>
                          <div class="rm-chips">${list.map(r => `<button class="r-chip${r.id === state.selectedRisk ? ' active' : ''}" data-rid="${r.id}">${r.id}</button>`).join('')}</div>
                        </div>`;
                    }).join('')}`).join('')}
                  <div></div>
                  ${[1, 2, 3, 4, 5].map(i => `<div style="text-align:center;font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--ink-sub);">I${i}</div>`).join('')}
                </div>
              </div>

              <div style="display:flex;flex-direction:column;gap:10px;" class="rise d3">
                <div class="card-dark" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                      <span style="font-family:var(--font-mono);font-size:13px;font-weight:700;background:${colSel};color:#fff;padding:4px 10px;border-radius:4px;">${selR.id} · ${lvlSel} (${scSel}/25)</span>
                      <span style="font-family:var(--font-mono);font-size:11px;color:var(--gold-bright);">OWNER: ${selR.owner} · P${selR.p} × I${selR.i}</span>
                    </div>
                    <h3 style="font-family:var(--font-display);font-size:21px;margin-bottom:12px;">${selR.name}</h3>
                    <div style="background:#1F272E;padding:10px 12px;border-radius:5px;margin-bottom:10px;">
                      <div style="font-family:var(--font-mono);font-size:10px;color:#FF9E8A;margin-bottom:4px;">PEMICU (TRIGGER)</div>
                      <div style="font-size:12.5px;line-height:1.45;">${selR.trig}</div>
                    </div>
                    <div style="background:#142E28;border:1px solid #2D8A68;padding:10px 12px;border-radius:5px;">
                      <div style="font-family:var(--font-mono);font-size:10px;color:#52E3B6;margin-bottom:4px;">MITIGASI PREVENTIF</div>
                      <div style="font-size:12.5px;line-height:1.45;">${selR.mit}</div>
                    </div>
                  </div>
                  <div style="font-family:var(--font-mono);font-size:10.5px;color:#9CB2B6;border-top:1px solid rgba(245,241,230,0.12);padding-top:8px;">
                    Klik cepat: ${['R01', 'R02', 'R03', 'R07', 'R11'].map(id => `<button class="sim-btn${state.selectedRisk === id ? ' active' : ''}" data-rid="${id}" style="padding:2px 6px;font-size:10px;margin-left:4px;">${id}</button>`).join('')}
                  </div>
                </div>
                <div class="card" style="background:var(--terra-soft);border-color:var(--terra);padding:10px 13px;font-size:12px;">
                  <b style="color:var(--terra);">Fokus Utama Sebelum W9:</b> R01 (Slot pabrik M&amp;E V3) dan R02 (Izin awal tapak W8) memegang skor tertinggi <b>20/25</b> dan menjadi prasyarat <i>Conditional GO</i>.
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('15 risiko (R01–R15) terpetakan penuh; 2 risiko kritis (R01 & R02) dimitigasi sebelum belanja besar W9.', 'Farhan · Lampiran E (Tekan Q)')}
        </div>`;
      canvasEl.querySelectorAll('[data-rid]').forEach(b => b.addEventListener('click', () => { state.selectedRisk = b.dataset.rid; renderSlide(11); }));
      canvasEl.querySelectorAll('[data-rf]').forEach(b => b.addEventListener('click', () => { state.riskFilter = b.dataset.rf; renderSlide(11); }));
      return;
    }

    if (n === 12) {
      const evm = D.evm;
      const dial = (id, label, val, sub, pct, col) => {
        const r = 42, c = 2 * Math.PI * r, dash = c * Math.min(1, pct);
        return `
          <button class="card-dark" data-evmf="${id}" style="cursor:pointer;text-align:center;padding:10px;border-color:${state.evmFocus === id ? col : 'rgba(245,241,230,0.16)'};">
            <svg width="106" height="106" viewBox="0 0 110 110">
              <circle cx="55" cy="55" r="${r}" fill="none" stroke="rgba(245,241,230,0.12)" stroke-width="9"/>
              <circle cx="55" cy="55" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"
                stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 55 55)"/>
              <text x="55" y="52" text-anchor="middle" fill="#F5F1E6" font-family="Archivo" font-size="18" font-weight="800">${val}</text>
              <text x="55" y="68" text-anchor="middle" fill="#9CB2B6" font-family="JetBrains Mono" font-size="9">${label}</text>
            </svg>
            <div style="font-family:var(--font-mono);font-size:10px;color:${col};">${sub}</div>
          </button>`;
      };

      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Klik dial SPI / CPI untuk menyorot aksi korektif yang sesuai; uji wewenang PM vs CCB di kanan bawah.')}
          <div class="s-body">
            <div class="grid-4 rise d2">
              ${[
                ['1. FAT (Pabrik)', 'W14–W16', 'Uji switchgear, UPS, CDU & modul sebelum kirim.', '#2F6FD0'],
                ['2. SAT (Tapak)', 'W21–W22', 'Verifikasi instalasi tiap subsistem di tapak.', '#C88A2B'],
                ['3. IST (Terpadu)', 'W23', 'Uji beban 100% (500 kW) 4 jam + failover N+1.', '#C44B34'],
                ['4. Handover', 'W24', 'As-built, manual, izin lengkap & punch list tutup.', '#2D8A68'],
              ].map(([t, w, d, c]) => `
                <div class="card" style="border-top:4px solid ${c};padding:10px 12px;">
                  <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:10px;color:${c};font-weight:700;"><span>${t}</span><span>${w}</span></div>
                  <div style="font-size:11.5px;color:var(--ink-sub);margin-top:5px;line-height:1.4;">${d}</div>
                </div>`).join('')}
            </div>

            <div class="grid-2 rise d3" style="flex:1; grid-template-columns: 1.08fr 0.92fr;">
              <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div class="sec-lbl">SIMULASI EVM MINGGU KE-16 (BAC USD 4.318 RB)</div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1.15fr;gap:10px;align-items:center;">
                  ${dial('spi', 'SPI W16', '0,929', 'SV −USD 150 rb', 0.929, '#EAB34B')}
                  ${dial('cpi', 'CPI W16', '0,938', 'CV −USD 130 rb', 0.938, '#E8735A')}
                  <div class="card-dark" style="padding:12px;">
                    <div style="font-family:var(--font-mono);font-size:10px;color:#52E3B6;">EAC PROYEKSI</div>
                    <div style="font-family:var(--font-display);font-size:23px;color:#F5F1E6;margin:2px 0;">USD 4.606 rb</div>
                    <div style="font-size:11px;color:#B8CECF;">Masih &lt; I0 USD 4.704 rb<br/><b style="color:#52E3B6;">Sisa buffer: USD 98 rb</b></div>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:7px;margin-top:8px;">
                  ${[['PV (Planned)', evm.pv, '#2F6FD0'], ['AC (Actual)', evm.ac, '#C88A2B'], ['EV (Earned)', evm.ev, '#2D8A68']].map(([l, v, c]) => `
                    <div style="display:grid;grid-template-columns:105px 1fr 95px;align-items:center;gap:8px;font-size:11.5px;">
                      <b>${l}</b>
                      <div style="height:14px;background:#E5DFD0;border-radius:3px;overflow:hidden;"><div style="height:100%;width:${(v / 2300) * 100}%;background:${c};"></div></div>
                      <span style="font-family:var(--font-mono);font-weight:700;text-align:right;">USD ${v.toLocaleString('id-ID')} rb</span>
                    </div>`).join('')}
                </div>
              </div>

              <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="sec-lbl">3 AKSI KOREKTIF &amp; CHANGE CONTROL (CCB)</div>
                  <div style="display:flex;flex-direction:column;gap:7px;">
                    ${evm.actions.map(a => `
                      <div style="padding:8px 10px;border-radius:5px;border:1.5px solid ${state.evmFocus === a.key ? 'var(--terra)' : 'var(--cream-line)'};background:${state.evmFocus === a.key ? 'var(--terra-soft)' : '#FFFDF8'};">
                        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:var(--ink);"><span>${a.issue}</span><span style="font-family:var(--font-mono);color:var(--teal);">${a.pic}</span></div>
                        <div style="font-size:11px;color:var(--ink-sub);margin-top:2px;">${a.action}</div>
                      </div>`).join('')}
                  </div>
                </div>
                <div class="card-dark" style="padding:9px 12px;display:flex;justify-content:space-between;align-items:center;">
                  <div style="font-size:11.5px;">
                    <b style="color:var(--gold-bright);font-family:var(--font-mono);">CHANGE CONTROL:</b>
                    ${state.ccbMode === 'pm' ? 'Dampak &lt;= USD 25 rb &amp; tidak geser W24 → <b>Wewenang PM</b>.' : 'Dampak &gt; USD 25 rb atau geser W24 → <b>Wajib Persetujuan CCB / Sponsor</b>.'}
                  </div>
                  <div style="display:flex;gap:4px;">
                    <button class="sim-btn${state.ccbMode === 'pm' ? ' active' : ''}" data-ccb="pm" style="padding:3px 7px;font-size:10px;">&lt;= $25k</button>
                    <button class="sim-btn${state.ccbMode === 'ccb' ? ' active' : ''}" data-ccb="ccb" style="padding:3px 7px;font-size:10px;">&gt; $25k</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          ${footerHTML('EAC USD 4.606 rb masih dalam batas investasi USD 4.704 rb melalui aksi korektif terukur.', 'Farhan · Lampiran F (Tekan Q)')}
        </div>`;
      canvasEl.querySelectorAll('[data-evmf]').forEach(b => b.addEventListener('click', () => { state.evmFocus = b.dataset.evmf; renderSlide(12); }));
      canvasEl.querySelectorAll('[data-ccb]').forEach(b => b.addEventListener('click', () => { state.ccbMode = b.dataset.ccb; renderSlide(12); }));
      return;
    }

    if (n === 13) {
      const pts = [
        ['01', '#0B3B42', 'Charter & Lingkup Tegas', 'Pilot data hall modular 500 kW IT (4 rak × 125 kW, PUE <= 1,25) fokus pada 4 sistem fasilitas terintegrasi dengan DoD uji beban 100% 4 jam.'],
        ['02', '#2F6FD0', 'Jadwal 24 Minggu & Jalur Kritis W17', 'Baseline serah terima W24 (18 Juni 2027, toleransi W26) dengan titik konvergensi 3 cabang paralel (M&E, modul prefab, fiber) pada akhir W17.'],
        ['03', '#C88A2B', 'Layak Finansial & Arus Kas Terukur', 'Investasi USD 4,704 jt menghasilkan NPV +USD 423,1 rb, IRR 11,99%, Payback 5,73 thn; fokus menjaga kesiapan kas puncak B5 (USD 1.493,6 rb).'],
        ['04', '#6E4BC4', 'Organisasi, 4 Vendor & RACI Jelas', '6 fungsi internal (107 mgg-org, beban puncak B3 = 91,7%) bersinergi dengan 4 vendor eksternal (V1–V4, 97,7% CAPEX langsung).'],
        ['05', '#C44B34', 'Risiko, Mutu FAT–SAT–IST & EVM', '15 risiko terpetakan (2 kritis 20/25: R01 & R02), gerbang uji FAT–SAT–IST, EVM W16 (EAC USD 4.606 rb), dan batas wewenang PM <= USD 25 rb.'],
      ];
      canvasEl.innerHTML = `
        <div class="s-pad">
          ${headerHTML(s, 'Lima deliverable Manajemen Proyek saling terhubung 100% dan mendukung keputusan Conditional GO menuju skala 10 GW.')}
          <div class="s-body">
            <div style="display:flex;flex-direction:column;gap:8px;" class="rise d2">
              ${pts.map(([num, col, t, d]) => `
                <div class="card" style="display:grid;grid-template-columns:46px 1fr;gap:12px;align-items:center;padding:9px 14px;">
                  <div style="width:38px;height:38px;border-radius:50%;background:${col};color:#fff;display:grid;place-items:center;font-family:var(--font-mono);font-weight:700;font-size:13px;">${num}</div>
                  <div><strong style="font-size:13.5px;color:var(--ink);">${t}</strong><div style="font-size:12px;color:var(--ink-sub);margin-top:2px;">${d}</div></div>
                </div>`).join('')}
            </div>
            <div class="card-dark rise d3" style="display:flex;justify-content:space-between;align-items:center;border-color:#46D39A;">
              <div>
                <div style="font-family:var(--font-mono);font-size:11px;color:#46D39A;font-weight:700;">KEPUTUSAN AKHIR: CONDITIONAL GO · 5/5 DELIVERABLE MANPRO TERVERIFIKASI</div>
                <div style="font-size:12.5px;color:var(--cream);margin-top:4px;">Prasyarat Lanjut: (1) Izin awal terbit W8, (2) Slot pabrik M&amp;E V3 terkunci W9, (3) BoD beku W7, (4) Kesiapan kas puncak B5 USD 1.493,6 rb.</div>
              </div>
              <button class="sim-btn active" id="btnToThanks" style="white-space:nowrap;padding:10px 16px;">Penutup →</button>
            </div>
          </div>
          ${footerHTML('PAB-1 menjadi bukti validasi nyata sebelum replikasi ekosistem komputasi AI skala 10 GW.', 'Farhan · Keputusan Akhir')}
        </div>`;
      document.getElementById('btnToThanks').addEventListener('click', () => goTo(14));
      return;
    }

    if (n === 14) {
      canvasEl.innerHTML = `
        <div class="s-pad" style="justify-content:space-between;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(245,241,230,0.2);padding-bottom:10px;">
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--gold-bright);">05 · CLOSING · KELOMPOK 2 · TELKOM UNIVERSITY JAKARTA</span>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-light-sub);">SLIDE 14 / 14 (AKHIR PRESENTASI)</span>
          </div>

          <div style="text-align:center;max-width:880px;margin:0 auto;" class="rise d1">
            <div style="font-family:var(--font-mono);font-size:12px;letter-spacing:2px;color:#52E3B6;margin-bottom:6px;">PAB-1 · PILOT DATA HALL MODULAR 500 kW IT</div>
            <h1 style="font-family:var(--font-display);font-size:58px;line-height:1.05;margin-bottom:10px;">Terima Kasih</h1>
            <p style="font-size:14.5px;color:var(--ink-light-sub);line-height:1.5;">Kami siap berdiskusi dan menjawab pertanyaan Bapak Dr. I Ketut Agung Enriko serta rekan-rekan sekalian.</p>
          </div>

          <div class="grid-2 rise d2" style="max-width:1080px;margin:0 auto;width:100%;">
            <div class="card-teal">
              <div class="sec-lbl">DUA POIN RANGKUMAN UTAMA</div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--cream);">
                1. <b>Layak Teknis &amp; Finansial:</b> Pilot 500 kW IT (PUE &lt;= 1,25) selesai 24 minggu dengan NPV +USD 423,1 rb dan IRR 11,99%.<br/>
                2. <b>Tiga Titik Kunci Keberhasilan:</b> Kunci slot M&amp;E/izin di W8–W9, jaga konvergensi W17, dan siapkan kas puncak B5 (USD 1.493,6 rb).
              </p>
            </div>
            <div class="card-teal">
              <div class="sec-lbl">NEXT STEP (MINGGU 1) &amp; BANK BUKTI Q&amp;A</div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--cream);margin-bottom:10px;">
                Persetujuan Sponsor (<b>DOE · SODI &amp; SB Energy</b>) pada <b>Gate G1 Charter (W1)</b> &amp; mobilisasi konsultan V2 menuju BoD Freeze W7.
              </p>
              <button class="sim-btn active" id="btnOpenQAEnd" style="width:100%;padding:8px;">Buka Bank Bukti Q&amp;A Opsional (Lampiran A–F) ↗</button>
            </div>
          </div>

          <div class="closing-roster rise d3">
            ${D.team.map(m => `
              <div class="cr-item">
                <img class="cr-avatar" src="${m.photo}" alt="${m.name}" style="border-color:${m.color === '#0B3B42' ? '#52E3B6' : m.color};" />
                <div style="min-width:0;">
                  <div class="cr-code">${m.code}</div>
                  <div class="cr-name">${m.name}</div>
                  <div class="cr-sub">${m.shortRole}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>`;
      document.getElementById('btnOpenQAEnd').addEventListener('click', () => openQAModal('A'));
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
        <p style="margin-top:10px;font-size:12px;"><b>Hasil Terverifikasi:</b> NPV = +USD 423,06 rb (423,1 rb) · IRR = 11,99% · Payback = 5,73 tahun · ROI = 79,76%.</p>`;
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
    document.querySelectorAll('.idx-card').forEach(c => c.classList.toggle('active', Number(c.dataset.slide) === n));
    history.replaceState(null, '', `#${n}`);
  }

  let busy = false;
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
      resizeStage();
    };

    if (mode === 'mode-instant') { commit(); return; }

    busy = true;
    stageFrame.classList.add('transitioning');
    viewport.classList.remove('mode-blueprint', 'mode-editorial');
    viewport.classList.add(mode);

    const crossed = !skipPortal && prevS.ch !== nextS.ch && nextS.portal;
    if (crossed) {
      portalKicker.textContent = nextS.ch;
      portalTitle.textContent = nextS.portal;
      portal.classList.remove('active');
      void portal.offsetWidth;
      portal.classList.add('active');
      setTimeout(commit, 220);
      setTimeout(() => {
        portal.classList.remove('active');
        stageFrame.classList.remove('transitioning');
        busy = false;
      }, 660);
    } else {
      commit();
      scaler.classList.remove('anim-next', 'anim-prev');
      void scaler.offsetWidth;
      scaler.classList.add(`anim-${dir}`);
      if (mode === 'mode-blueprint') {
        sweep.className = `blueprint-sweep sweep-${dir}`;
      }
      setTimeout(() => {
        scaler.classList.remove('anim-next', 'anim-prev');
        sweep.className = 'blueprint-sweep';
        stageFrame.classList.remove('transitioning');
        busy = false;
      }, 500);
    }
  }

  // Build 15-Slide Overview Grid
  const idxGrid = document.getElementById('slideIndexGrid');
  idxGrid.innerHTML = D.slides.map(s => `
    <button class="idx-card" data-slide="${s.id}">
      <div class="idx-top"><span>SLIDE ${pad2(s.id)}</span><span>${s.badge}</span></div>
      <strong>${s.title}</strong>
      <small>${s.speaker}</small>
    </button>`).join('');
  idxGrid.querySelectorAll('.idx-card').forEach(c => c.addEventListener('click', () => {
    gridModal.classList.remove('open');
    goTo(Number(c.dataset.slide), { skipPortal: true });
  }));

  // Events
  btnNext.addEventListener('click', () => goTo(current + 1));
  btnPrev.addEventListener('click', () => goTo(current - 1));
  document.getElementById('btnHome').addEventListener('click', () => goTo(1, { skipPortal: true }));
  document.getElementById('btnTransition').addEventListener('click', () => {
    modeIdx = (modeIdx + 1) % MODES.length;
    transitionLabel.textContent = MODES[modeIdx].label;
  });
  document.getElementById('btnQA').addEventListener('click', () => openQAModal('A'));
  document.getElementById('btnNotes').addEventListener('click', () => {
    const on = notesDrawer.classList.toggle('open');
    document.getElementById('btnNotes').classList.toggle('active', on);
  });
  document.getElementById('btnGrid').addEventListener('click', () => gridModal.classList.toggle('open'));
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
    else if (e.key.toLowerCase() === 'q') qaModal.classList.contains('open') ? closeOverlay('qaModal') : openQAModal('A');
    else if (e.key.toLowerCase() === 'n') { const on = notesDrawer.classList.toggle('open'); notesDrawer.setAttribute('aria-hidden', String(!on)); document.getElementById('btnNotes').classList.toggle('active', on); }
    else if (e.key.toLowerCase() === 'g') { const on = gridModal.classList.toggle('open'); gridModal.setAttribute('aria-hidden', String(!on)); }
    else if (e.key.toLowerCase() === 'l') { const on = document.body.classList.toggle('laser-on'); document.getElementById('btnLaser').classList.toggle('active', on); }
    else if (e.key.toLowerCase() === 't') { modeIdx = (modeIdx + 1) % MODES.length; transitionLabel.textContent = MODES[modeIdx].label; }
    else if (e.key.toLowerCase() === 'h') document.body.classList.toggle('hud-hidden');
    else if (e.key.toLowerCase() === 'f') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen().catch(() => {}); }
    else if (e.key === 'Escape') { closeOverlay('qaModal'); closeOverlay('notesDrawer'); closeOverlay('gridModal'); }
  });

  window.addEventListener('hashchange', () => {
    const h = Number(location.hash.replace('#', ''));
    if (h >= 1 && h <= TOTAL && h !== current) goTo(h, { skipPortal: true });
  });

  // Init
  const initHash = Number(location.hash.replace('#', ''));
  if (initHash >= 1 && initHash <= TOTAL) current = initHash;
  renderSlide(current);
  updateHUD(current);
  resizeStage();
})();
