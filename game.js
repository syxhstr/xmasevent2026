'use strict';
/* =====================================================================
   MALANG KRISMAS MADANI — game.js
   Logik Permainan, Cutscene Sinematik, Teka-teki & AI Nightmare Santa Anwar
   ===================================================================== */

(function () {
  /* ================= DWIBAHASA (BM & BI) ================= */
  const STRINGS = {
    ms: {
      orientTitle: 'PUSINGKAN SKRIN MELINTANG',
      orientDesc: 'Malang Krismas MADANI direka dalam mod melintang. Sila pusingkan telefon anda untuk bermain.',
      cutsceneTag: 'ACARA KHAS MUSIM SEJUK • MALANG KRISMAS MADANI',
      skipBtn: 'LANGKAU »',
      cutsceneHint: 'Klik / Tap kotak dialog untuk teruskan »',
      chaseBanner: '🎅⚠️ NIGHTMARE SANTA ANWAR SEDANG MENGEJAR ANDA! ⚠️🎅',
      startKicker: '🎄 ACARA MUSIM SEJUK 2026 • STANDALONE EVENT',
      startTitle: 'MALANG KRISMAS MADANI',
      startBrief: 'Ketika kumpulan MADANI sedang bersantai di dalam kabin kayu bersalji sempena cuti musim sejuk, Fadhlina bertanya jika semua sudah membeli hadiah untuk satu sama lain. Anda (<strong>Anwar</strong>) baru tersedar anda terlupa membeli sebarang hadiah! Tanpa memberitahu sebab sebenar, anda meminta masa <strong>10 minit</strong> untuk keluar mencari hadiah—namun di luar sana, <strong>Nightmare Santa Anwar</strong> sedang menunggu untuk memburu anda!',
      chk1: '🎁 Kumpul 6 Hadiah Krismas & letakkan di Pokok Krismas',
      chk2: '🔑 Buka Kabin Tetamu, Bangsal Kayu, Bengkel & Taman Ais',
      chk3: '❄️ Cedok timbunan salji untuk membuat Bola Salji pelali',
      chk4: '🎅 Elak Nightmare Santa Anwar & pulang ke Kabin Utama',
      playBtn: '🎄 MULA ACARA / PLAY',
      lobbyBtn: '← KEMBALI KE LOBI',
      pauseKicker: 'PERMAINAN DIJEDA',
      pauseTitle: 'MALANG KRISMAS MADANI',
      pauseControls: '<strong>PC:</strong> WASD Gerak • Tetikus Pusing Kamera • <strong>E / Klik</strong> Ambil & Interaksi • <strong>G</strong> Letak Item • <strong>Klik Kanan / F</strong> Baling Bola Salji<br/><strong>Mobile:</strong> Kayu Ria Kiri Gerak • Seret Kanan Pusing • Butang Aksi / Baling / Letak',
      resumeBtn: 'SAMBUNG MAIN',
      restartBtn: 'MULA SEMULA',
      retryBtn: 'MAIN SEMULA',
      pauseBtn: '⏸ JEDA',
      timerLabel: 'MASA / TIME',
      handTag: 'ITEM DI TANGAN (1/1)',
      emptyHand: 'Tangan Kosong',
      dropBtn: '[G] LETAK',
      mobAct: 'AKSI',
      mobThrow: '❄️ BALING',
      mobDrop: 'LETAK',
      objPresents: '🎁 Hadiah di Pokok Krismas: {n} / 6',
      objHintDefault: '🔍 Cari kunci, tukul & penyodok di sekitar kampung salji',
      objHintDone: '🎄 Semua 6 hadiah lengkap! Bercakap dengan rakan di Pokok Krismas!',
      spawnStatus: 'Nightmare Santa Anwar muncul!',
      areas: {
        main: '📍 Kabin Utama MADANI',
        red: '📍 Kabin Tetamu (Kunci Merah)',
        shed: '📍 Bangsal Kayu (Papan Kayu)',
        blue: '📍 Bengkel Hadiah (Kunci Biru)',
        garden: '📍 Taman Ais (Timbunan Salji)',
        outside: '📍 Kampung Salji Luar Kabin'
      },
      items: {
        key_red: 'Kunci Merah',
        key_blue: 'Kunci Biru',
        hammer: 'Tukul Besi',
        shovel: 'Penyodok Salji',
        present_0: 'Hadiah Merah Emas',
        present_1: 'Hadiah Biru Salji',
        present_2: 'Hadiah Hijau Rimba',
        present_3: 'Hadiah Ungu Diraja',
        present_4: 'Hadiah Jingga Hangat',
        present_5: 'Hadiah Merah Jambu'
      }
    },
    en: {
      orientTitle: 'ROTATE DEVICE TO LANDSCAPE',
      orientDesc: 'Malang Krismas MADANI is designed in horizontal mode. Please rotate your device to play.',
      cutsceneTag: 'WINTER HOLIDAY SPECIAL • MALANG KRISMAS MADANI',
      skipBtn: 'SKIP »',
      cutsceneHint: 'Click / Tap dialogue box to continue »',
      chaseBanner: '🎅⚠️ NIGHTMARE SANTA ANWAR IS CHASING YOU! ⚠️🎅',
      startKicker: '🎄 WINTER HOLIDAY 2026 • STANDALONE EVENT',
      startTitle: 'MALANG KRISMAS MADANI',
      startBrief: 'While the MADANI group hangs out inside a snowy log cabin during the winter holiday, Fadhlina asks if everyone got their presents for each other. Realizing you (<strong>Anwar</strong>) forgot to get any presents, you ask for <strong>10 minutes</strong> to find presents outside without telling them why—only to be hunted by <strong>Nightmare Santa Anwar</strong>!',
      chk1: '🎁 Gather all 6 Christmas Presents & place them under the Tree',
      chk2: '🔑 Unlock Guest Cabin, Wood Shed, Gift Workshop & Ice Garden',
      chk3: '❄️ Scoop snow mounds to craft stunning Snowballs',
      chk4: '🎅 Evade Nightmare Santa Anwar & return to the Main Cabin',
      playBtn: '🎄 PLAY EVENT',
      lobbyBtn: '← BACK TO LOBBY',
      pauseKicker: 'GAME PAUSED',
      pauseTitle: 'MALANG KRISMAS MADANI',
      pauseControls: '<strong>PC:</strong> WASD Move • Mouse Look • <strong>E / Click</strong> Pick Up & Interact • <strong>G</strong> Drop Item • <strong>Right Click / F</strong> Throw Snowball<br/><strong>Mobile:</strong> Left Stick Move • Drag Right Look • Act / Throw / Drop Buttons',
      resumeBtn: 'RESUME GAME',
      restartBtn: 'RESTART',
      retryBtn: 'PLAY AGAIN',
      pauseBtn: '⏸ PAUSE',
      timerLabel: 'TIME',
      handTag: 'HELD ITEM (1/1)',
      emptyHand: 'Empty Hand',
      dropBtn: '[G] DROP',
      mobAct: 'ACT',
      mobThrow: '❄️ THROW',
      mobDrop: 'DROP',
      objPresents: '🎁 Presents at Christmas Tree: {n} / 6',
      objHintDefault: '🔍 Search the snowy village for keys, hammer & shovel',
      objHintDone: '🎄 All 6 presents placed! Talk to the group at the Christmas Tree!',
      spawnStatus: 'Nightmare Santa Anwar has spawned!',
      areas: {
        main: '📍 MADANI Main Cabin',
        red: '📍 Guest Cabin (Red Lock)',
        shed: '📍 Wood Shed (Boarded)',
        blue: '📍 Gift Workshop (Blue Lock)',
        garden: '📍 Ice Garden (Snowblocked)',
        outside: '📍 Snowy Village Grounds'
      },
      items: {
        key_red: 'Red Key',
        key_blue: 'Blue Key',
        hammer: 'Iron Hammer',
        shovel: 'Snow Shovel',
        present_0: 'Red & Gold Present',
        present_1: 'Frost Blue Present',
        present_2: 'Forest Green Present',
        present_3: 'Royal Purple Present',
        present_4: 'Warm Orange Present',
        present_5: 'Festive Pink Present'
      }
    }
  };

  let LANG = 'ms';
  const T = () => STRINGS[LANG] || STRINGS.ms;

  function itemLabel(id) {
    return (T().items && T().items[id]) ? T().items[id] : id;
  }

  function applyLanguage(newLang) {
    LANG = newLang === 'en' ? 'en' : 'ms';
    const d = T();
    document.querySelectorAll('.lang-pill-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-lang') === LANG);
    });
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const setHtml = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };

    setTxt('ui-orient-title', d.orientTitle);
    setTxt('ui-orient-desc', d.orientDesc);
    setTxt('ui-cutscene-tag', d.cutsceneTag);
    setTxt('btn-skip-cutscene', d.skipBtn);
    setTxt('ui-cutscene-hint', d.cutsceneHint);
    setTxt('chase-alert-banner', d.chaseBanner);
    setTxt('ui-start-kicker', d.startKicker);
    setTxt('ui-start-title', d.startTitle);
    setHtml('ui-start-brief', d.startBrief);
    setTxt('ui-chk-1', d.chk1);
    setTxt('ui-chk-2', d.chk2);
    setTxt('ui-chk-3', d.chk3);
    setTxt('ui-chk-4', d.chk4);
    setTxt('btn-start-game', d.playBtn);
    setTxt('ui-btn-lobby', d.lobbyBtn);
    setTxt('ui-pause-kicker', d.pauseKicker);
    setTxt('ui-pause-title', d.pauseTitle);
    setHtml('ui-pause-controls', d.pauseControls);
    setTxt('btn-resume-game', d.resumeBtn);
    setTxt('btn-restart-pause', d.restartBtn);
    setTxt('btn-retry-game', d.retryBtn);
    setTxt('ui-btn-lobby-end', d.lobbyBtn);
    setTxt('btn-hud-pause', d.pauseBtn);
    setTxt('ui-timer-label', d.timerLabel);
    setTxt('ui-hand-tag', d.handTag);
    setTxt('btn-drop-item', d.dropBtn);
    setTxt('mob-btn-interact', d.mobAct);
    setTxt('mob-btn-throw', d.mobThrow);
    setTxt('mob-btn-drop', d.mobDrop);

    updateHud();
  }

  document.querySelectorAll('.lang-pill-btn').forEach((b) => {
    b.addEventListener('click', () => applyLanguage(b.getAttribute('data-lang')));
  });
  document.getElementById('btn-hud-lang').addEventListener('click', () => {
    applyLanguage(LANG === 'ms' ? 'en' : 'ms');
  });

  /* ================= KEADAAN UTAMA PERMAINAN ================= */
  const TOTAL_TIME = 600;      // 10:00
  const SANTA_SPAWN_AT = 570;  // 09:30 (selepas 30 saat)

  const STATE = {
    phase: 'start', // start | intro_cutscene | playing | paused | outro_cutscene | jumpscare | ended
    timeLeft: TOTAL_TIME,
    santaSpawned: false,
    santaStun: 0,
    isChasing: false,
    heldItem: null,
    snowballs: 2,
    presentsPlaced: 0,
    bellCooldown: 0,
    areaKey: 'main',
    stepTimer: 0,
    heartbeatTimer: 0,
    crackleTimer: 0,
    flashAlpha: 0
  };

  /* ================= INISIALISASI RENDERER & DUNIA ================= */
  const canvas = document.getElementById('game-canvas');
  const R = new Renderer(canvas);
  const W = buildWorld(R);
  const santaAudio = document.getElementById('santa-chase-audio');

  window.addEventListener('resize', () => R.resize());

  function isTouchDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  }

  async function enforceLandscapeAndFs(tryFs = true) {
    try {
      const el = document.documentElement;
      if (tryFs && !document.fullscreenElement && !document.webkitFullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (e) {}
  }

  document.getElementById('btn-force-landscape').addEventListener('click', () => enforceLandscapeAndFs(true));
  document.getElementById('btn-hud-fs').addEventListener('click', () => {
    if (!document.fullscreenElement) enforceLandscapeAndFs(true);
    else document.exitFullscreen?.().catch(() => {});
  });

  /* ================= PEMUAT TEKSTUR WATAK (PNG + FALLBACK) ================= */
  function makeFallbackPortrait(name, bgHex, hatRed = false) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    ctx.roundRect(38, 130, 180, 240, 26);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(128, 105, 56, 0, Math.PI * 2);
    ctx.fill();

    if (hatRed) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(64, 78);
      ctx.lineTo(128, 8);
      ctx.lineTo(192, 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(60, 68, 136, 18);
      ctx.beginPath();
      ctx.arc(128, 10, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = hatRed ? '#ef4444' : '#0f172a';
    ctx.beginPath();
    ctx.arc(108, 100, 7, 0, Math.PI * 2);
    ctx.arc(148, 100, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.fillRect(48, 250, 160, 34);
    ctx.fillStyle = '#090705';
    ctx.font = 'bold 20px "Courier Prime", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(name, 128, 273);
    return c;
  }

  const SPRITES = {
    santa: R.texture(makeFallbackPortrait('SANTA ANWAR', '#7f1d1d', true)),
    fadhlina: R.texture(makeFallbackPortrait('FADHLINA', '#312e81', false)),
    zahid: R.texture(makeFallbackPortrait('ZAHID HAMIDI', '#1e3a8a', false)),
    anwar: R.texture(makeFallbackPortrait('ANWAR', '#14532d', false))
  };

  function loadCharTexture(key, fileName) {
    const img = new Image();
    img.onload = () => {
      SPRITES[key] = R.texture(img);
    };
    img.src = fileName;
  }

  loadCharTexture('santa', 'nightmaresantaanwar.png');
  loadCharTexture('fadhlina', 'fadhlina.png');
  loadCharTexture('zahid', 'zahid.png');
  loadCharTexture('anwar', 'anwar.png');

  /* ================= CUTSCENE SINEMATIK (INTRO & OUTRO) ================= */
  const INTRO_SCENES = [
    {
      speakerMs: 'FADHLINA',
      speakerEn: 'FADHLINA',
      portrait: 'fadhlina.png',
      mode: 'festive',
      eye: [2.2, 2.0, -4.2],
      target: [-2.1, 1.3, -9.8],
      textMs: '“Wah, seronoknya cuti musim sejuk di kabin bersalji ni! Eh kawan-kawan, semua dah beli hadiah Krismas untuk tukar sesama kita ke belum?”',
      textEn: '“What a cozy winter holiday in this snowy cabin! Hey everyone, did you all get your Christmas presents for each other?”'
    },
    {
      speakerMs: 'ZAHID HAMIDI',
      speakerEn: 'ZAHID HAMIDI',
      portrait: 'zahid.png',
      mode: 'festive',
      eye: [-1.5, 2.0, -4.6],
      target: [2.3, 1.3, -9.6],
      textMs: '“Mestilah sudah! Saya dah siapkan bungkusan istimewa dari tadi lagi. Anwar, hadiah awak mana?”',
      textEn: '“Of course! I have had my special packages ready for a while now. Anwar, where are your presents?”'
    },
    {
      speakerMs: 'ANWAR (ANDA)',
      speakerEn: 'ANWAR (YOU)',
      portrait: 'anwar.png',
      mode: 'normal',
      eye: [0.0, 1.85, -3.5],
      target: [0.0, 1.4, -8.5],
      textMs: '(Alamak! Aku langsung terlupa beli hadiah untuk sesiapa pun!) “Err... kawan-kawan, boleh bagi saya masa 10 minit tak? Saya nak keluar sekejap ambil hadiah untuk semua!”',
      textEn: '(Oh no! I completely forgot to buy presents for anyone!) “Err... guys, could you give me 10 minutes? I need to step outside for a moment to get presents for everyone!”'
    },
    {
      speakerMs: 'FADHLINA',
      speakerEn: 'FADHLINA',
      portrait: 'fadhlina.png',
      mode: 'festive',
      eye: [1.8, 1.9, -4.8],
      target: [-2.1, 1.3, -9.8],
      textMs: '“Boleh saja Anwar, tapi jangan lama-lama tau! Salji di luar tu makin lebat. Kami tunggu di Pokok Krismas ni!”',
      textEn: '“Sure thing Anwar, just do not take too long! The snow outside is getting heavy. We will wait right here by the Christmas Tree!”'
    },
    {
      speakerMs: 'AMARAN MISTERI',
      speakerEn: 'MYSTERIOUS WARNING',
      portrait: 'nightmaresantaanwar.png',
      mode: 'horror',
      sting: true,
      eye: [0.0, 2.6, 12.5],
      target: [0.0, 1.6, 21.0],
      textMs: 'Di luar kabin yang dingin, kelibat ngeri NIGHTMARE SANTA ANWAR sedang memerhati... Kumpul kesemua 6 hadiah di kampung salji dan letakkan di Pokok Krismas sebelum masa tamat!',
      textEn: 'Out in the freezing dark, the terrifying NIGHTMARE SANTA ANWAR is watching... Gather all 6 presents across the snowy village and place them under the Christmas Tree before time runs out!'
    }
  ];

  const OUTRO_SCENES = [
    {
      speakerMs: 'ANWAR (ANDA)',
      speakerEn: 'ANWAR (YOU)',
      portrait: 'anwar.png',
      mode: 'horror',
      eye: [0.0, 1.85, -3.8],
      target: [0.0, 1.35, -8.5],
      textMs: '“Fuh... fuh... Kawan-kawan! Korang nampak tak makhluk ngeri yang kejar saya tadi?! Saya siap lari melintas masuk ke dalam kabin ni sekali dengan dia!”',
      textEn: '“Huff... puff... Guys! Did you see that terrifying monster chasing me?! I literally ran straight through this cabin with it right behind me!”'
    },
    {
      speakerMs: 'FADHLINA',
      speakerEn: 'FADHLINA',
      portrait: 'fadhlina.png',
      mode: 'festive',
      eye: [1.5, 1.9, -4.6],
      target: [-2.1, 1.3, -9.8],
      textMs: '“Hah? Makhluk apa pula ni Anwar? Dari tadi kami duduk berbual dekat pendiangan ni, tak nampak sesiapa pun masuk mengejar awak. Wah, cantiknya semua 6 hadiah ni!”',
      textEn: '“Huh? What monster are you talking about, Anwar? We have been chatting right here by the fireplace and nobody chased you in. Wow, look at all 6 of these lovely presents!”'
    },
    {
      speakerMs: 'ANWAR (ANDA)',
      speakerEn: 'ANWAR (YOU)',
      portrait: 'anwar.png',
      mode: 'festive',
      eye: [-0.8, 1.85, -4.2],
      target: [0.0, 1.4, -8.5],
      textMs: '(Pelik betul... tiada siapa pun yang perasan tadi. Tak apalah, lupakan sahaja kejadian seram tu—yang penting semua orang gembira!)',
      textEn: '(So strange... nobody noticed a thing. Oh well, forget that creepy incident—all that matters is seeing everyone happy!)'
    },
    {
      speakerMs: 'ZAHID HAMIDI',
      speakerEn: 'ZAHID HAMIDI',
      portrait: 'zahid.png',
      mode: 'festive',
      celebrate: true,
      eye: [-1.4, 2.0, -4.3],
      target: [2.3, 1.35, -9.6],
      textMs: '“Terima kasih atas hadiah-hadiah ni Anwar! Selamat Hari Krismas & Selamat Bercuti MADANI kepada semua — Happy MADANI Holidays!”',
      textEn: '“Thank you for all these wonderful presents, Anwar! Merry Christmas & Happy MADANI Holidays to everyone!”'
    }
  ];

  const CUTSCENE = {
    list: [],
    index: 0,
    autoTimer: 0,
    isOutro: false
  };

  function beginCutscene(sceneList, isOutro) {
    CUTSCENE.list = sceneList;
    CUTSCENE.index = 0;
    CUTSCENE.autoTimer = 0;
    CUTSCENE.isOutro = isOutro;
    STATE.phase = isOutro ? 'outro_cutscene' : 'intro_cutscene';

    if (santaAudio && !santaAudio.paused) santaAudio.pause();
    if (document.pointerLockElement) document.exitPointerLock();

    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('game-hud').classList.remove('active');
    document.getElementById('mobile-controls').classList.remove('active');
    document.getElementById('chase-red-aura').classList.remove('active');
    document.getElementById('chase-alert-banner').classList.remove('active');
    document.getElementById('cutscene-overlay').classList.add('active');

    renderCutsceneStep();
  }

  function renderCutsceneStep() {
    const step = CUTSCENE.list[CUTSCENE.index];
    if (!step) {
      finishCutscene();
      return;
    }

    document.getElementById('ui-cutscene-step').textContent = `${CUTSCENE.index + 1} / ${CUTSCENE.list.length}`;
    document.getElementById('cutscene-speaker').textContent = LANG === 'en' ? step.speakerEn : step.speakerMs;
    document.getElementById('cutscene-text').textContent = LANG === 'en' ? step.textEn : step.textMs;

    const portrait = document.getElementById('cutscene-portrait');
    portrait.src = step.portrait;

    const card = document.getElementById('cutscene-card');
    card.classList.remove('horror-mode', 'festive-mode');
    if (step.mode === 'horror') card.classList.add('horror-mode');
    else if (step.mode === 'festive') card.classList.add('festive-mode');

    if (step.sting) Sound.sting();
    else if (step.celebrate) {
      Sound.confetti();
      spawnConfettiBurst([0, 2.4, -8], 95);
    } else {
      Sound.blip(480);
    }
  }

  function advanceCutscene() {
    if (STATE.phase !== 'intro_cutscene' && STATE.phase !== 'outro_cutscene') return;
    CUTSCENE.index += 1;
    CUTSCENE.autoTimer = 0;
    if (CUTSCENE.index >= CUTSCENE.list.length) {
      finishCutscene();
    } else {
      renderCutsceneStep();
    }
  }

  function finishCutscene() {
    document.getElementById('cutscene-overlay').classList.remove('active');

    if (CUTSCENE.isOutro) {
      const elapsed = TOTAL_TIME - Math.max(0, Math.floor(STATE.timeLeft));
      const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const s = String(elapsed % 60).padStart(2, '0');

      showEndScreen(
        true,
        'SELAMAT HARI KRISMAS MADANI!',
        'HAPPY MADANI HOLIDAYS!',
        `Anda berjaya mengumpulkan kesemua 6 Hadiah Krismas dan meloloskan diri daripada Nightmare Santa Anwar dalam masa ${m}:${s}. Kumpulan MADANI meraikan cuti musim sejuk dengan penuh kegembiraan!`,
        `You gathered all 6 Christmas Presents and survived Nightmare Santa Anwar's hunt in ${m}:${s}. The MADANI group celebrates the winter holiday in joy!`
      );
      return;
    }

    // Mula bermain di ruang tamu Kabin Utama menghadap pintu anjung
    PLAYER.pos = [0, 1.65, -3.5];
    PLAYER.yaw = 0;
    PLAYER.pitch = 0;
    STATE.phase = 'playing';

    document.getElementById('game-hud').classList.add('active');
    if (isTouchDevice()) {
      document.getElementById('mobile-controls').classList.add('active');
    } else {
      canvas.requestPointerLock?.();
    }

    Sound.music('silent');
    updateHud();
    showToast(
      '⏳ Anda ada 30 saat sebelum Nightmare Santa Anwar muncul! Cari 6 hadiah di kampung salji!',
      '⏳ You have 30 seconds before Nightmare Santa Anwar spawns! Gather all 6 presents!',
      4000
    );
  }

  document.getElementById('cutscene-card').addEventListener('click', advanceCutscene);
  document.getElementById('btn-skip-cutscene').addEventListener('click', finishCutscene);

  /* ================= ITEM & PENEMPATAN RAWAK (ANTI-SOFTLOCK) ================= */
  const WORLD_ITEMS = [];
  const PLACED_PRESENTS = [];

  function initRandomizedWorldItems() {
    const pool = {
      open: ITEM_SPOTS.open.slice(),
      red: ITEM_SPOTS.red.slice(),
      shed: ITEM_SPOTS.shed.slice(),
      blue: ITEM_SPOTS.blue.slice(),
      garden: ITEM_SPOTS.garden.slice()
    };

    const pickFrom = (zones) => {
      const candidates = [];
      zones.forEach((z) => {
        pool[z].forEach((pt, idx) => candidates.push({ z, idx, pt }));
      });
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      pool[chosen.z].splice(chosen.idx, 1);
      return chosen.pt;
    };

    // Alat pembuka kawasan diletakkan secara progresif supaya tidak pernah terkunci (anti-softlock)
    const pRedKey = pickFrom(['open']);
    const pHammer = pickFrom(['open', 'red']);
    const pBlueKey = pickFrom(['open', 'red', 'shed']);
    const pShovel = pickFrom(['open', 'red', 'shed', 'blue']);

    WORLD_ITEMS.push(
      { id: 'key_red', type: 'tool', icon: '🔑', mesh: W.itemMeshes.key_red, pos: pRedKey.slice(), baseY: pRedKey[1], taken: false },
      { id: 'hammer', type: 'tool', icon: '🔨', mesh: W.itemMeshes.hammer, pos: pHammer.slice(), baseY: pHammer[1], taken: false },
      { id: 'key_blue', type: 'tool', icon: '🗝️', mesh: W.itemMeshes.key_blue, pos: pBlueKey.slice(), baseY: pBlueKey[1], taken: false },
      { id: 'shovel', type: 'tool', icon: '🪏', mesh: W.itemMeshes.shovel, pos: pShovel.slice(), baseY: pShovel[1], taken: false }
    );

    // 6 Hadiah Krismas diserakkan di semua kawasan kampung salji
    const presentZones = [['open'], ['red'], ['shed'], ['blue'], ['garden'], ['open', 'red', 'blue', 'garden']];
    for (let i = 0; i < 6; i++) {
      const spot = pickFrom(presentZones[i]);
      WORLD_ITEMS.push({
        id: 'present_' + i,
        type: 'present',
        presentIdx: i,
        icon: '🎁',
        mesh: W.presents[i].body,
        lidMesh: W.presents[i].lid,
        pos: spot.slice(),
        baseY: spot[1],
        taken: false
      });
    }
  }

  initRandomizedWorldItems();
  
  /* ================= PEMAIN, PERLANGGARAN & INTERAKSI ================= */
  const PLAYER = {
    pos: [0, 1.65, -3.5],
    yaw: 0,
    pitch: 0,
    radius: 0.38,
    speed: 5.4,
    bob: 0
  };

  const SNOW_MOUND_STATE = SNOW_MOUNDS.map(([x, z]) => ({ x, z, cooldown: 0 }));
  const ACTIVE_SNOWBALLS = [];

  function isInsideHouse(x, z) {
    for (let i = 0; i < HOUSES.length; i++) {
      const h = HOUSES[i];
      if (x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) return h.id;
    }
    if (x > GARDEN.x0 && x < GARDEN.x1 && z > GARDEN.z0 && z < GARDEN.z1) return 'garden';
    return 'outside';
  }

  function isSpotBlocked(x, z, pad = 0.34) {
    for (let i = 0; i < W.boxes.length; i++) {
      const b = W.boxes[i];
      if (b.off) continue;
      if (x + pad > b.minX && x - pad < b.maxX && z + pad > b.minZ && z - pad < b.maxZ) return true;
    }
    return false;
  }

  function moveWithCollision(pos, dx, dz, rad) {
    pos[0] += dx;
    for (let i = 0; i < W.boxes.length; i++) {
      const b = W.boxes[i];
      if (b.off) continue;
      if (pos[0] + rad > b.minX && pos[0] - rad < b.maxX && pos[2] + rad > b.minZ && pos[2] - rad < b.maxZ) {
        if (dx > 0) pos[0] = b.minX - rad;
        else if (dx < 0) pos[0] = b.maxX + rad;
      }
    }
    pos[2] += dz;
    for (let i = 0; i < W.boxes.length; i++) {
      const b = W.boxes[i];
      if (b.off) continue;
      if (pos[0] + rad > b.minX && pos[0] - rad < b.maxX && pos[2] + rad > b.minZ && pos[2] - rad < b.maxZ) {
        if (dz > 0) pos[2] = b.minZ - rad;
        else if (dz < 0) pos[2] = b.maxZ + rad;
      }
    }
  }

  function hasClearLOS(ax, az, bx, bz) {
    const steps = 16;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const px = ax + (bx - ax) * t;
      const pz = az + (bz - az) * t;
      for (let i = 0; i < W.boxes.length; i++) {
        const b = W.boxes[i];
        if (b.off || b.low) continue;
        if (px >= b.minX && px <= b.maxX && pz >= b.minZ && pz <= b.maxZ) return false;
      }
    }
    return true;
  }

  /* ================= TOAST, HUD & SISTEM 1 ITEM DI TANGAN ================= */
  let toastTimer = null;
  function showToast(msgMs, msgEn = null, ms = 2600) {
    const el = document.getElementById('game-toast');
    if (!el) return;
    el.textContent = (LANG === 'en' && msgEn) ? msgEn : msgMs;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function updateHud() {
    const d = T();
    const iconEl = document.getElementById('hand-item-icon');
    const nameEl = document.getElementById('hand-item-name');
    if (STATE.heldItem) {
      iconEl.textContent = STATE.heldItem.icon;
      nameEl.textContent = itemLabel(STATE.heldItem.id);
    } else {
      iconEl.textContent = '✋';
      nameEl.textContent = d.emptyHand;
    }

    document.getElementById('snowball-count-text').textContent = String(STATE.snowballs);

    const presEl = document.getElementById('obj-presents');
    presEl.textContent = d.objPresents.replace('{n}', String(STATE.presentsPlaced));
    presEl.classList.toggle('hud-obj-done', STATE.presentsPlaced >= 6);

    const hintEl = document.getElementById('obj-hint-line');
    hintEl.textContent = STATE.presentsPlaced >= 6 ? d.objHintDone : d.objHintDefault;

    const area = isInsideHouse(PLAYER.pos[0], PLAYER.pos[2]);
    STATE.areaKey = area;
    const locEl = document.getElementById('hud-room-label');
    if (locEl && d.areas[area]) locEl.textContent = d.areas[area];
  }

  function dropHeldItem(silent = false) {
    if (!STATE.heldItem) {
      if (!silent) showToast('Tangan anda sudah kosong.', 'Your hand is already empty.');
      return;
    }
    const it = STATE.heldItem;
    STATE.heldItem = null;
    updateHud();

    const fx = -Math.sin(PLAYER.yaw);
    const fz = -Math.cos(PLAYER.yaw);
    const candidates = [
      [PLAYER.pos[0] + fx * 0.9, PLAYER.pos[2] + fz * 0.9],
      [PLAYER.pos[0] + fx * 0.5, PLAYER.pos[2] + fz * 0.5],
      [PLAYER.pos[0], PLAYER.pos[2]]
    ];
    let dropPos = candidates[2];
    for (let i = 0; i < candidates.length; i++) {
      if (!isSpotBlocked(candidates[i][0], candidates[i][1], 0.3)) {
        dropPos = candidates[i];
        break;
      }
    }

    it.pos = [dropPos[0], 0.45, dropPos[1]];
    it.baseY = 0.45;
    it.taken = false;
    if (!WORLD_ITEMS.includes(it)) WORLD_ITEMS.push(it);

    if (!silent) {
      Sound.drop();
      showToast(
        `⬇️ Anda meletakkan ${itemLabel(it.id)} di atas tanah.`,
        `⬇️ You dropped ${itemLabel(it.id)} on the ground.`
      );
    }
  }

  function equipItem(itemObj) {
    if (STATE.heldItem) dropHeldItem(true);
    itemObj.taken = true;
    STATE.heldItem = itemObj;
    Sound.pickup();
    updateHud();
    showToast(
      `✋ Memegang ${itemLabel(itemObj.id)}. Tekan [G] untuk letak.`,
      `✋ Holding ${itemLabel(itemObj.id)}. Press [G] to drop.`
    );
  }

  document.getElementById('btn-drop-item').addEventListener('click', () => dropHeldItem(false));
  document.getElementById('mob-btn-drop').addEventListener('click', () => dropHeldItem(false));

  /* ================= BOLA SALJI PELALI ================= */
  function throwSnowball() {
    if (STATE.phase !== 'playing') return;
    if (STATE.snowballs <= 0) {
      Sound.deny();
      showToast(
        '❄️ Tiada bola salji! Cedok timbunan salji di luar kabin.',
        '❄️ No snowballs left! Scoop snow mounds outside the cabins.'
      );
      return;
    }

    STATE.snowballs -= 1;
    updateHud();
    Sound.whoosh();

    const fx = -Math.sin(PLAYER.yaw) * Math.cos(PLAYER.pitch);
    const fy = Math.sin(PLAYER.pitch);
    const fz = -Math.cos(PLAYER.yaw) * Math.cos(PLAYER.pitch);

    ACTIVE_SNOWBALLS.push({
      pos: [PLAYER.pos[0] + fx * 0.6, PLAYER.pos[1] - 0.1, PLAYER.pos[2] + fz * 0.6],
      vel: [fx * 24, fy * 24 + 2.2, fz * 24],
      life: 1.4
    });
  }

  document.getElementById('mob-btn-throw').addEventListener('click', throwSnowball);

  /* ================= SISTEM INTERAKSI (ITEM, PINTU, POKOK KRISMAS, LOCENG, TIMBUNAN SALJI) ================= */
  let currentPromptAction = null;

  function evaluateInteraction() {
    const promptEl = document.getElementById('interact-prompt');
    currentPromptAction = null;

    if (STATE.phase !== 'playing') {
      promptEl.classList.remove('visible');
      return;
    }

    const fwdX = -Math.sin(PLAYER.yaw);
    const fwdZ = -Math.cos(PLAYER.yaw);
    let bestDist = Infinity;

    // 1. Item di atas lantai/meja
    for (let i = 0; i < WORLD_ITEMS.length; i++) {
      const it = WORLD_ITEMS[i];
      if (it.taken) continue;
      const dx = it.pos[0] - PLAYER.pos[0];
      const dz = it.pos[2] - PLAYER.pos[2];
      const dist = Math.hypot(dx, dz);
      if (dist <= 2.35) {
        const align = (dx * fwdX + dz * fwdZ) / (dist || 1);
        if (align > 0.35 && dist < bestDist) {
          bestDist = dist;
          const lbl = itemLabel(it.id);
          currentPromptAction = {
            text: LANG === 'en' ? `[E] / Click Pick Up ${lbl}` : `[E] / Klik Ambil ${lbl}`,
            run: () => equipItem(it)
          };
        }
      }
    }

    // 2. Pintu Berkunci / Papan Kayu / Timbunan Salji Penghalang
    for (let i = 0; i < W.doors.length; i++) {
      const door = W.doors[i];
      if (door.open) continue;
      for (let p = 0; p < door.parts.length; p++) {
        const g = door.parts[p].g;
        const dx = g.x - PLAYER.pos[0];
        const dz = g.z - PLAYER.pos[2];
        const dist = Math.hypot(dx, dz);
        if (dist <= 2.75) {
          const align = (dx * fwdX + dz * fwdZ) / (dist || 1);
          if (align > 0.3 && dist < bestDist) {
            bestDist = dist;
            const reqName = itemLabel(door.item);
            currentPromptAction = {
              text: LANG === 'en'
                ? `[E] / Click Open (${reqName})`
                : `[E] / Klik Buka (${reqName})`,
              run: () => {
                if (STATE.heldItem && STATE.heldItem.id === door.item) {
                  door.open = true;
                  door.parts.forEach((pt) => { pt.box.off = true; });
                  STATE.heldItem = null;
                  updateHud();
                  if (door.type === 'key') { Sound.unlock(); Sound.creak(); }
                  else if (door.type === 'planks') Sound.smash();
                  else Sound.shovel();

                  showToast(
                    `🔓 Laluan berjaya dibuka menggunakan ${reqName}!`,
                    `🔓 Path opened using ${reqName}!`
                  );
                } else {
                  Sound.deny();
                  showToast(
                    `🔒 Terhalang! Anda perlu memegang ${reqName}.`,
                    `🔒 Blocked! You need to hold the ${reqName}.`
                  );
                }
              }
            };
          }
        }
      }
    }

    // 3. Pokok Krismas di tengah Kabin Utama
    const tdx = TREE_POS[0] - PLAYER.pos[0];
    const tdz = TREE_POS[2] - PLAYER.pos[2];
    const tdist = Math.hypot(tdx, tdz);
    if (tdist <= 3.1) {
      const align = (tdx * fwdX + tdz * fwdZ) / (tdist || 1);
      if (align > 0.25 && tdist < bestDist) {
        bestDist = tdist;
        currentPromptAction = {
          text: STATE.heldItem && STATE.heldItem.type === 'present'
            ? (LANG === 'en' ? '[E] / Click Place Present Under Tree' : '[E] / Klik Letak Hadiah di Pokok Krismas')
            : (LANG === 'en' ? `[E] / Click Christmas Tree (${STATE.presentsPlaced}/6)` : `[E] / Klik Pokok Krismas (${STATE.presentsPlaced}/6)`),
          run: () => {
            if (STATE.heldItem && STATE.heldItem.type === 'present') {
              const pres = STATE.heldItem;
              STATE.heldItem = null;
              const slotIdx = STATE.presentsPlaced;
              const angle = (slotIdx / 6) * Math.PI * 2 + 0.35;
              PLACED_PRESENTS.push({
                presentIdx: pres.presentIdx,
                x: TREE_POS[0] + Math.cos(angle) * 1.45,
                z: TREE_POS[2] + Math.sin(angle) * 1.45,
                ry: angle
              });
              STATE.presentsPlaced += 1;
              Sound.place(slotIdx);
              spawnConfettiBurst([TREE_POS[0], 2.2, TREE_POS[2]], 32);
              updateHud();

              if (STATE.presentsPlaced >= 6) {
                showToast(
                  '🎄 Kesemua 6 hadiah telah diletakkan! Mari raikan bersama rakan MADANI!',
                  '🎄 All 6 presents placed! Time to celebrate with the MADANI group!',
                  2200
                );
                setTimeout(() => beginCutscene(OUTRO_SCENES, true), 900);
              } else {
                showToast(
                  `🎁 Hadiah ${STATE.presentsPlaced}/6 diletakkan di Pokok Krismas!`,
                  `🎁 Present ${STATE.presentsPlaced}/6 placed under the Christmas Tree!`
                );
              }
            } else {
              Sound.jingle(0.14);
              showToast(
                `🎄 ${STATE.presentsPlaced}/6 hadiah diletakkan. Cari hadiah di kampung salji!`,
                `🎄 ${STATE.presentsPlaced}/6 presents placed. Search the snowy village for presents!`
              );
            }
          }
        };
      }
    }

    // 4. Timbunan Salji (Cedok Bola Salji)
    for (let i = 0; i < SNOW_MOUND_STATE.length; i++) {
      const m = SNOW_MOUND_STATE[i];
      if (m.cooldown > 0) continue;
      const dx = m.x - PLAYER.pos[0];
      const dz = m.z - PLAYER.pos[2];
      const dist = Math.hypot(dx, dz);
      if (dist <= 2.2) {
        const align = (dx * fwdX + dz * fwdZ) / (dist || 1);
        if (align > 0.3 && dist < bestDist) {
          bestDist = dist;
          currentPromptAction = {
            text: LANG === 'en' ? '[E] / Click Scoop Snowballs (+3)' : '[E] / Klik Cedok Bola Salji (+3)',
            run: () => {
              m.cooldown = 18;
              STATE.snowballs = Math.min(9, STATE.snowballs + 3);
              Sound.shovel();
              updateHud();
              showToast(
                `❄️ +3 Bola Salji dibuat! (Jumlah: ${STATE.snowballs})`,
                `❄️ +3 Snowballs crafted! (Total: ${STATE.snowballs})`
              );
            }
          };
        }
      }
    }

    // 5. Loceng Gazebo (Bunyikan untuk menarik perhatian Nightmare Santa Anwar)
    const bdx = BELL_POS[0] - PLAYER.pos[0];
    const bdz = BELL_POS[2] - PLAYER.pos[2];
    const bdist = Math.hypot(bdx, bdz);
    if (bdist <= 2.6 && STATE.bellCooldown <= 0) {
      const align = (bdx * fwdX + bdz * fwdZ) / (bdist || 1);
      if (align > 0.3 && bdist < bestDist) {
        bestDist = bdist;
        currentPromptAction = {
          text: LANG === 'en' ? '[E] / Click Ring Gazebo Bell (Lure Santa)' : '[E] / Klik Bunyikan Loceng Gazebo (Pancing Santa)',
          run: () => {
            STATE.bellCooldown = 14;
            Sound.bell();
            if (STATE.santaSpawned && STATE.santaStun <= 0) {
              SANTA.lureTarget = [BELL_POS[0], BELL_POS[2]];
              SANTA.lureTimer = 10;
            }
            showToast(
              '🔔 Loceng Krismas berdentang kuat! Nightmare Santa Anwar tertarik ke arah gazebo!',
              '🔔 The Christmas Bell rings loudly! Nightmare Santa Anwar is lured toward the gazebo!'
            );
          }
        };
      }
    }

    if (currentPromptAction) {
      promptEl.textContent = currentPromptAction.text;
      promptEl.classList.add('visible');
    } else {
      promptEl.classList.remove('visible');
    }
  }

  function triggerInteract() {
    if (currentPromptAction && typeof currentPromptAction.run === 'function') {
      currentPromptAction.run();
    }
  }

  /* ================= AI NIGHTMARE SANTA ANWAR ================= */
  const SANTA = {
    pos: [0, 0, 22],
    patrolIdx: 0,
    walkSpeed: 2.35,
    chaseSpeed: 3.85,
    lureTarget: null,
    lureTimer: 0
  };

  function updateSantaAudio(dist) {
    if (!santaAudio) return;
    if (Sound.muted || STATE.phase !== 'playing' || !STATE.santaSpawned || STATE.santaStun > 0) {
      if (!santaAudio.paused) santaAudio.pause();
      return;
    }
    if (santaAudio.paused) {
      santaAudio.play().catch(() => {});
    }
    const prox = Math.max(0, Math.min(1, 1 - dist / 34));
    santaAudio.volume = STATE.isChasing
      ? Math.min(1, 0.55 + prox * 0.45)
      : Math.max(0.14, prox * 0.65);
    santaAudio.playbackRate = STATE.isChasing ? 1.12 : 1.0;
  }

  function updateSantaAI(dt) {
    const auraEl = document.getElementById('chase-red-aura');
    const bannerEl = document.getElementById('chase-alert-banner');

    if (!STATE.santaSpawned) {
      auraEl.classList.remove('active');
      bannerEl.classList.remove('active');
      return;
    }

    const dist = Math.hypot(PLAYER.pos[0] - SANTA.pos[0], PLAYER.pos[2] - SANTA.pos[2]);

    if (STATE.santaStun > 0) {
      STATE.santaStun = Math.max(0, STATE.santaStun - dt);
      STATE.isChasing = false;
      auraEl.classList.remove('active');
      bannerEl.classList.remove('active');
      updateSantaAudio(dist);
      if (STATE.santaStun === 0) {
        showToast(
          '🎅⚠️ Nightmare Santa Anwar telah pulih daripada beku salji!',
          '🎅⚠️ Nightmare Santa Anwar has thawed out! Watch out!'
        );
      }
      return;
    }

    const canSee = dist < 17.5 && hasClearLOS(SANTA.pos[0], SANTA.pos[2], PLAYER.pos[0], PLAYER.pos[2]);
    if (canSee || dist < 4.5) {
      if (!STATE.isChasing) Sound.alert();
      STATE.isChasing = true;
      SANTA.lureTimer = 0;
    } else if (dist > 20.0) {
      STATE.isChasing = false;
    }

    Sound.music(STATE.isChasing ? 'chase' : 'silent');

    let tx = PLAYER.pos[0];
    let tz = PLAYER.pos[2];
    let spd = SANTA.chaseSpeed;

    if (!STATE.isChasing) {
      spd = SANTA.walkSpeed;
      if (SANTA.lureTimer > 0 && SANTA.lureTarget) {
        SANTA.lureTimer = Math.max(0, SANTA.lureTimer - dt);
        tx = SANTA.lureTarget[0];
        tz = SANTA.lureTarget[1];
      } else {
        const wp = PATROL_POINTS[SANTA.patrolIdx];
        tx = wp[0];
        tz = wp[1];
        if (Math.hypot(tx - SANTA.pos[0], tz - SANTA.pos[2]) < 1.3) {
          SANTA.patrolIdx = (SANTA.patrolIdx + 1) % PATROL_POINTS.length;
        }
      }
    }

    const dx = tx - SANTA.pos[0];
    const dz = tz - SANTA.pos[2];
    const len = Math.hypot(dx, dz) || 1;
    moveWithCollision(SANTA.pos, (dx / len) * spd * dt, (dz / len) * spd * dt, 0.36);

    auraEl.classList.toggle('active', STATE.isChasing);
    bannerEl.classList.toggle('active', STATE.isChasing);

    if (STATE.isChasing) {
      STATE.heartbeatTimer -= dt;
      if (STATE.heartbeatTimer <= 0) {
        Sound.heartbeat();
        STATE.heartbeatTimer = Math.max(0.36, Math.min(0.85, dist / 16));
      }
    }

    updateSantaAudio(dist);

    if (dist < 1.18) {
      triggerJumpscare();
    }
  }

  /* ================= JUMPSCARE & SKRIN TAMAT ================= */
  function showEndScreen(isVictory, titleMs, titleEn, descMs, descEn) {
    if (STATE.phase === 'ended') return;
    STATE.phase = 'ended';

    if (santaAudio && !santaAudio.paused) santaAudio.pause();
    if (document.pointerLockElement) document.exitPointerLock();

    document.getElementById('jumpscare-overlay').classList.remove('active');
    document.getElementById('game-hud').classList.remove('active');
    document.getElementById('mobile-controls').classList.remove('active');
    document.getElementById('chase-red-aura').classList.remove('active');
    document.getElementById('chase-alert-banner').classList.remove('active');

    const panel = document.getElementById('end-panel-box');
    panel.classList.toggle('victory-border', isVictory);

    document.getElementById('end-kicker').textContent = isVictory
      ? (LANG === 'en' ? 'WINTER EVENT • COMPLETED' : 'ACARA MUSIM SEJUK • SELESAI')
      : (LANG === 'en' ? 'WINTER EVENT • GAME OVER' : 'ACARA MUSIM SEJUK • TAMAT');
    document.getElementById('end-title').textContent = (LANG === 'en' && titleEn) ? titleEn : titleMs;
    document.getElementById('end-desc').textContent = (LANG === 'en' && descEn) ? descEn : descMs;

    document.getElementById('end-screen').classList.add('active');
  }

  function triggerJumpscare() {
    if (STATE.phase === 'jumpscare' || STATE.phase === 'ended') return;
    STATE.phase = 'jumpscare';

    if (santaAudio && !santaAudio.paused) santaAudio.pause();
    if (document.pointerLockElement) document.exitPointerLock();

    document.getElementById('game-hud').classList.remove('active');
    document.getElementById('mobile-controls').classList.remove('active');
    document.getElementById('chase-alert-banner').classList.remove('active');

    const js = document.getElementById('jumpscare-overlay');
    js.classList.add('active');
    Sound.jumpscare();

    setTimeout(() => {
      showEndScreen(
        false,
        'DITANGKAP NIGHTMARE SANTA ANWAR!',
        'CAUGHT BY NIGHTMARE SANTA ANWAR!',
        'Nightmare Santa Anwar menerjah anda di tengah salji sebelum anda sempat mengumpulkan semua hadiah Krismas.',
        'Nightmare Santa Anwar caught you in the snow before you could gather all the Christmas presents.'
      );
    }, 1350);
  }

  /* ================= PARTIKEL SALJI, API PENDIANGAN, ASAP & KONFETI ================= */
  const SNOW_FLAKES = [];
  for (let i = 0; i < 340; i++) {
    SNOW_FLAKES.push({
      x: (Math.random() - 0.5) * 68,
      y: Math.random() * 14,
      z: (Math.random() - 0.5) * 68,
      vy: 1.1 + Math.random() * 1.4,
      drift: Math.random() * Math.PI * 2,
      size: 2.2 + Math.random() * 2.5
    });
  }

  const PARTICLES = [];
  function spawnConfettiBurst(origin, count = 40) {
    const cols = [[1, 0.25, 0.25], [0.25, 1, 0.45], [0.25, 0.65, 1], [1, 0.85, 0.2], [1, 0.4, 0.85]];
    for (let i = 0; i < count; i++) {
      const c = cols[i % cols.length];
      PARTICLES.push({
        x: origin[0], y: origin[1], z: origin[2],
        vx: (Math.random() - 0.5) * 4.5,
        vy: 1.8 + Math.random() * 3.5,
        vz: (Math.random() - 0.5) * 4.5,
        r: c[0], g: c[1], b: c[2],
        life: 1.6 + Math.random() * 1.2,
        maxLife: 2.8,
        size: 5.5,
        grav: 3.2
      });
    }
  }

  const POINT_BUF = new Float32Array(700 * 8);

  /* ================= KAWALAN INPUT (PC & MOBILE) ================= */
  const KEYS = {};
  window.addEventListener('keydown', (e) => {
    KEYS[e.code] = true;
    if (e.code === 'Escape') {
      if (STATE.phase === 'playing') pauseGame();
      else if (STATE.phase === 'paused') resumeGame();
    }
    if (STATE.phase !== 'playing') return;
    if (e.code === 'KeyE') triggerInteract();
    else if (e.code === 'KeyG') dropHeldItem(false);
    else if (e.code === 'KeyF') throwSnowball();
  });
  window.addEventListener('keyup', (e) => { KEYS[e.code] = false; });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    if (STATE.phase !== 'playing' || isTouchDevice()) return;
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
      return;
    }
    if (e.button === 0) triggerInteract();
    else if (e.button === 2) throwSnowball();
  });

  window.addEventListener('mousemove', (e) => {
    if (STATE.phase !== 'playing') return;
    if (document.pointerLockElement === canvas) {
      PLAYER.yaw -= e.movementX * 0.0023;
      PLAYER.pitch -= e.movementY * 0.0021;
      PLAYER.pitch = Math.max(-1.15, Math.min(1.15, PLAYER.pitch));
    }
  });

  // Kawalan Sentuh Mobile
  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  const joyVec = { x: 0, y: 0 };
  let joyId = null;
  let lookId = null;
  let lastLX = 0;
  let lastLY = 0;

  joyZone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    joyId = t.identifier;
    updateJoy(t);
  }, { passive: false });

  joyZone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyId) updateJoy(e.changedTouches[i]);
    }
  }, { passive: false });

  function resetJoy() {
    joyId = null;
    joyVec.x = 0;
    joyVec.y = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
  }
  joyZone.addEventListener('touchend', resetJoy);
  joyZone.addEventListener('touchcancel', resetJoy);

  function updateJoy(t) {
    const rect = joyZone.getBoundingClientRect();
    const maxR = rect.width * 0.38;
    let dx = t.clientX - (rect.left + rect.width / 2);
    let dy = t.clientY - (rect.top + rect.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVec.x = dx / maxR;
    joyVec.y = dy / maxR;
  }

  canvas.addEventListener('touchstart', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (lookId === null && t.identifier !== joyId) {
        lookId = t.identifier;
        lastLX = t.clientX;
        lastLY = t.clientY;
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (STATE.phase !== 'playing') return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookId) {
        PLAYER.yaw -= (t.clientX - lastLX) * 0.0052;
        PLAYER.pitch -= (t.clientY - lastLY) * 0.0045;
        PLAYER.pitch = Math.max(-1.15, Math.min(1.15, PLAYER.pitch));
        lastLX = t.clientX;
        lastLY = t.clientY;
      }
    }
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookId) lookId = null;
    }
  });

  document.getElementById('mob-btn-interact').addEventListener('click', triggerInteract);

  /* ================= BUTANG UI MULA / JEDA / BUNYI ================= */
  document.getElementById('btn-start-game').addEventListener('click', () => {
    Sound.init();
    enforceLandscapeAndFs(isTouchDevice());
    beginCutscene(INTRO_SCENES, false);
  });

  function pauseGame() {
    if (STATE.phase !== 'playing') return;
    STATE.phase = 'paused';
    if (santaAudio && !santaAudio.paused) santaAudio.pause();
    if (document.pointerLockElement) document.exitPointerLock();
    document.getElementById('pause-screen').classList.add('active');
  }

  function resumeGame() {
    if (STATE.phase !== 'paused') return;
    document.getElementById('pause-screen').classList.remove('active');
    STATE.phase = 'playing';
    if (!isTouchDevice()) canvas.requestPointerLock?.();
  }

  document.getElementById('btn-hud-pause').addEventListener('click', pauseGame);
  document.getElementById('btn-resume-game').addEventListener('click', resumeGame);
  document.getElementById('btn-restart-pause').addEventListener('click', () => window.location.reload());
  document.getElementById('btn-retry-game').addEventListener('click', () => window.location.reload());

  document.getElementById('btn-hud-mute').addEventListener('click', () => {
    const nextMute = !Sound.muted;
    Sound.setMuted(nextMute);
    document.getElementById('btn-hud-mute').textContent = nextMute ? '🔇' : '🔊';
    if (nextMute && santaAudio) santaAudio.pause();
  });

  /* ================= GELUNG UTAMA SIMULASI & RENDERING ================= */
  const ENV = {
    sky: [0.16, 0.24, 0.38],
    bounce: [0.22, 0.27, 0.36],
    sunDir: [0.35, 0.85, 0.38],
    sun: [0.42, 0.48, 0.62],
    fog: [0.14, 0.2, 0.32],
    range: [18, 56],
    indoor: [0.46, 0.38, 0.32]
  };

  let lastTime = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const tSec = now * 0.001;

    // 1. Kemaskini Kelipan Lampu & Api Pendiangan
    W.lights.forEach((L, idx) => {
      if (L.flicker > 0) {
        const f = 1 - L.flicker * 0.35 + Math.sin(tSec * 14 + idx * 3) * L.flicker * 0.35;
        L.c[0] = L.base[0] * f;
        L.c[1] = L.base[1] * f;
        L.c[2] = L.base[2] * f;
      }
    });

    SNOW_MOUND_STATE.forEach((m) => { if (m.cooldown > 0) m.cooldown = Math.max(0, m.cooldown - dt); });
    if (STATE.bellCooldown > 0) STATE.bellCooldown = Math.max(0, STATE.bellCooldown - dt);

    // 2. Kemaskini Fasa Permainan / Cutscene
    let camEye = [PLAYER.pos[0], PLAYER.pos[1], PLAYER.pos[2]];
    let camTarget = [
      PLAYER.pos[0] - Math.sin(PLAYER.yaw) * Math.cos(PLAYER.pitch),
      PLAYER.pos[1] + Math.sin(PLAYER.pitch),
      PLAYER.pos[2] - Math.cos(PLAYER.yaw) * Math.cos(PLAYER.pitch)
    ];

    if (STATE.phase === 'start') {
      const orbitA = tSec * 0.18;
      camEye = [Math.sin(orbitA) * 14, 4.2, 14 + Math.cos(orbitA) * 5];
      camTarget = [0, 2.2, -2];
    } else if (STATE.phase === 'intro_cutscene' || STATE.phase === 'outro_cutscene') {
      const sc = CUTSCENE.list[CUTSCENE.index];
      if (sc) {
        CUTSCENE.autoTimer += dt;
        const sway = Math.sin(CUTSCENE.autoTimer * 0.9) * 0.32;
        camEye = [sc.eye[0] + sway, sc.eye[1], sc.eye[2]];
        camTarget = sc.target;
        if (CUTSCENE.autoTimer >= 6.8) advanceCutscene();
      }
    } else if (STATE.phase === 'playing') {
      // Pergerakan Pemain
      let mf = 0;
      let mr = 0;
      if (KEYS['KeyW'] || KEYS['ArrowUp']) mf += 1;
      if (KEYS['KeyS'] || KEYS['ArrowDown']) mf -= 1;
      if (KEYS['KeyD'] || KEYS['ArrowRight']) mr += 1;
      if (KEYS['KeyA'] || KEYS['ArrowLeft']) mr -= 1;
      mf -= joyVec.y;
      mr += joyVec.x;

      const mag = Math.hypot(mf, mr);
      if (mag > 0.05) {
        const nf = mf / Math.max(1, mag);
        const nr = mr / Math.max(1, mag);
        const sy = Math.sin(PLAYER.yaw);
        const cy = Math.cos(PLAYER.yaw);
        const vx = (-sy * nf + cy * nr) * PLAYER.speed * dt;
        const vz = (-cy * nf - sy * nr) * PLAYER.speed * dt;
        moveWithCollision(PLAYER.pos, vx, vz, PLAYER.radius);

        PLAYER.bob += dt * 10.5;
        STATE.stepTimer -= dt;
        if (STATE.stepTimer <= 0) {
          if (STATE.areaKey === 'outside') Sound.stepSnow();
          else Sound.stepWood();
          STATE.stepTimer = 0.42;
        }
      } else {
        PLAYER.bob = 0;
      }

      // Bunyi angin luar & api pendiangan dalam kabin
      if (Sound.ctx) {
        const insideMain = STATE.areaKey === 'main';
        Sound.setLoop('wind', insideMain ? 0.015 : 0.085);
        Sound.setLoop('fire', insideMain ? 0.07 : 0.0);
        if (insideMain) {
          STATE.crackleTimer -= dt;
          if (STATE.crackleTimer <= 0) {
            Sound.crackle(0.06);
            STATE.crackleTimer = 0.25 + Math.random() * 0.6;
          }
        }
      }

      const bobY = Math.sin(PLAYER.bob) * 0.045;
      camEye = [PLAYER.pos[0], PLAYER.pos[1] + bobY, PLAYER.pos[2]];
      camTarget = [
        PLAYER.pos[0] - Math.sin(PLAYER.yaw) * Math.cos(PLAYER.pitch),
        PLAYER.pos[1] + bobY + Math.sin(PLAYER.pitch),
        PLAYER.pos[2] - Math.cos(PLAYER.yaw) * Math.cos(PLAYER.pitch)
      ];

      // Pemasa 10 Minit & Kemunculan Nightmare Santa Anwar
      STATE.timeLeft = Math.max(0, STATE.timeLeft - dt);
      const secCeil = Math.ceil(STATE.timeLeft);
      const mm = String(Math.floor(secCeil / 60)).padStart(2, '0');
      const ss = String(secCeil % 60).padStart(2, '0');
      const timerEl = document.getElementById('hud-timer');
      timerEl.textContent = `${mm}:${ss}`;
      timerEl.classList.toggle('danger', STATE.timeLeft <= 90);

      if (!STATE.santaSpawned && STATE.timeLeft <= SANTA_SPAWN_AT) {
        STATE.santaSpawned = true;
        SANTA.pos = [0, 0, 22];
        const stEl = document.getElementById('hud-spawn-status');
        stEl.textContent = T().spawnStatus;
        stEl.classList.add('visible');
        Sound.alert();
        Sound.jingle(0.18);
        showToast(
          '🎅⚠️ AMARAN: Nightmare Santa Anwar telah muncul di kampung salji! Baling bola salji untuk membekukannya!',
          '🎅⚠️ WARNING: Nightmare Santa Anwar has spawned! Throw snowballs to freeze him!',
          4200
        );
      }

      if (STATE.timeLeft <= 0) {
        showEndScreen(
          false,
          'MASA 10 MINIT TELAH TAMAT!',
          'THE 10 MINUTES ARE UP!',
          'Rakan-rakan MADANI sudah tertunggu-tunggu di kabin, namun anda gagal melengkapkan kesemua 6 hadiah Krismas tepat pada masanya.',
          'The MADANI group waited inside the cabin, but you failed to gather all 6 Christmas presents in time.'
        );
      }

      updateHud();
      evaluateInteraction();
      updateSantaAI(dt);
    }

    // 3. Kemaskini Bola Salji & Partikel
    for (let i = ACTIVE_SNOWBALLS.length - 1; i >= 0; i--) {
      const sb = ACTIVE_SNOWBALLS[i];
      sb.life -= dt;
      sb.vel[1] -= 14 * dt;
      sb.pos[0] += sb.vel[0] * dt;
      sb.pos[1] += sb.vel[1] * dt;
      sb.pos[2] += sb.vel[2] * dt;

      let hit = sb.pos[1] <= 0.1 || sb.life <= 0;
      if (STATE.santaSpawned) {
        const hd = Math.hypot(sb.pos[0] - SANTA.pos[0], sb.pos[2] - SANTA.pos[2]);
        if (hd < 1.1 && sb.pos[1] < 2.5) {
          hit = true;
          STATE.santaStun = 14.0;
          STATE.isChasing = false;
          Sound.splat();
          Sound.stun();
          showToast(
            '❄️ TEPAT! Nightmare Santa Anwar beku selama 14 saat!',
            '❄️ DIRECT HIT! Nightmare Santa Anwar is frozen for 14 seconds!',
            3400
          );
        }
      }

      if (hit) {
        Sound.splat();
        ACTIVE_SNOWBALLS.splice(i, 1);
      }
    }

    // 4. Mulakan Render 3D
    R.begin({ eye: camEye, target: camTarget, fov: 72 }, ENV, W.lights, HOUSES);

    // Dunia Statik & Lampu Berkelip
    R.draw(W.staticMesh);
    const activeBlink = Math.floor(tSec * 2.2) % 3;
    W.lightMeshes.forEach((lm, idx) => {
      R.draw(lm, IDENTITY, { emis: idx === activeBlink ? 1.0 : 0.25 });
    });

    // Pokok Krismas, Bintang & Hiasan Menyala Mengikut Bilangan Hadiah
    const treeMat = M4.model(TREE_POS[0], 0, TREE_POS[2]);
    R.draw(W.treeMesh, treeMat);
    R.draw(W.starMesh, M4.model(TREE_POS[0], 5.45, TREE_POS[2], tSec * 1.1));
    W.treeDecor.forEach((decMesh, idx) => {
      if (idx < STATE.presentsPlaced) {
        R.draw(decMesh, treeMat, { emis: 1.0 });
      }
    });

    // Hadiah Yang Sudah Diletakkan Di Bawah Pokok Krismas
    PLACED_PRESENTS.forEach((pp) => {
      const pDef = W.presents[pp.presentIdx];
      const m = M4.model(pp.x, 0.24, pp.z, pp.ry);
      R.draw(pDef.body, m);
      const lidLift = STATE.phase === 'outro_cutscene' ? Math.abs(Math.sin(tSec * 5 + pp.presentIdx)) * 0.22 : 0;
      R.draw(pDef.lid, M4.model(pp.x, 0.24 + lidLift, pp.z, pp.ry));
    });

    // Loceng Gazebo Berayun
    const bellSwing = Math.sin(tSec * (STATE.bellCooldown > 0 ? 11 : 1.5)) * (STATE.bellCooldown > 0 ? 0.35 : 0.05);
    R.draw(W.bellMesh, M4.model(BELL_POS[0], 3.3, BELL_POS[2], 0, 0, bellSwing));

    // Timbunan Salji
    SNOW_MOUND_STATE.forEach((m) => {
      if (m.cooldown <= 0) {
        R.draw(W.moundMesh, M4.model(m.x, 0, m.z));
      }
    });

    // Pintu Berkunci / Papan Kayu / Timbunan Salji Penghalang
    W.doors.forEach((door) => {
      if (door.open) return;
      door.parts.forEach((pt) => {
        const g = pt.g;
        if (door.type === 'key') {
          const m = M4.model(pt.hinge[0], 0, pt.hinge[1], pt.base);
          R.draw(pt.meshes[0], m);
        } else if (door.type === 'planks') {
          pt.meshes.forEach((pl) => {
            const ry = g.horiz ? 0 : Math.PI / 2;
            R.draw(pl.mesh, M4.model(g.x, pl.y, g.z, ry, 0, pl.rz));
          });
        } else {
          R.draw(pt.meshes[0], M4.model(g.x, 0, g.z, g.horiz ? 0 : Math.PI / 2));
        }
      });
    });

    // Item Yang Belum Diambil (Berpusing & Terapung)
    WORLD_ITEMS.forEach((it, idx) => {
      if (it.taken) return;
      const yBob = it.baseY + Math.sin(tSec * 3.2 + idx) * 0.06;
      const m = M4.model(it.pos[0], yBob, it.pos[2], tSec * 1.8);
      R.draw(it.mesh, m);
      if (it.lidMesh) R.draw(it.lidMesh, m);
      R.draw(W.ringMesh, M4.model(it.pos[0], 0.03, it.pos[2], 0, 0, 0, 0.35));
    });

    // Bola Salji Terbang
    ACTIVE_SNOWBALLS.forEach((sb) => {
      R.draw(W.ballMesh, M4.model(sb.pos[0], sb.pos[1], sb.pos[2]));
    });

    // Watak-Watak Sprite 2.5D (Fadhlina, Zahid, Anwar semasa Cutscene & Nightmare Santa Anwar)
    if (STATE.phase === 'intro_cutscene' || STATE.phase === 'outro_cutscene') {
      const bob = Math.abs(Math.sin(tSec * 4.5)) * 0.05;
      R.sprite(SPRITES.fadhlina, [-2.1, 0.05 + bob, -9.8], 1.85);
      R.sprite(SPRITES.zahid, [2.3, 0.05 + Math.abs(Math.cos(tSec * 4.2)) * 0.05, -9.6], 1.9);
      R.sprite(SPRITES.anwar, [0.0, 0.05 + bob, -5.6], 1.88);
    }

    if (STATE.santaSpawned) {
      const sBob = STATE.santaStun > 0 ? 0 : Math.abs(Math.sin(tSec * (STATE.isChasing ? 11 : 6))) * 0.1;
      const sRoll = STATE.santaStun > 0 ? 0.25 : Math.sin(tSec * 8) * 0.04;
      const sTint = STATE.santaStun > 0 ? [0.55, 0.85, 1.0] : [1, 1, 1];
      R.draw(W.shadowMesh, M4.model(SANTA.pos[0], 0.03, SANTA.pos[2], 0, 0, 0, 0.75));
      R.sprite(SPRITES.santa, [SANTA.pos[0], 0.05 + sBob, SANTA.pos[2]], 2.25, { roll: sRoll, tint: sTint });
    }

    // Zarah Salji Turun & Konfeti
    let pCount = 0;
    for (let i = 0; i < SNOW_FLAKES.length && pCount < 650; i++) {
      const sf = SNOW_FLAKES[i];
      sf.y -= sf.vy * dt;
      sf.x += Math.sin(tSec + sf.drift) * 0.35 * dt;
      if (sf.y < 0.1) sf.y = 13.5;
      const off = pCount * 8;
      POINT_BUF[off] = sf.x;
      POINT_BUF[off + 1] = sf.y;
      POINT_BUF[off + 2] = sf.z;
      POINT_BUF[off + 3] = 0.95;
      POINT_BUF[off + 4] = 0.97;
      POINT_BUF[off + 5] = 1.0;
      POINT_BUF[off + 6] = 0.85;
      POINT_BUF[off + 7] = sf.size;
      pCount++;
    }

    for (let i = PARTICLES.length - 1; i >= 0; i--) {
      const pt = PARTICLES[i];
      pt.life -= dt;
      pt.vy -= pt.grav * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      if (pt.life <= 0) {
        PARTICLES.splice(i, 1);
        continue;
      }
      if (pCount < 700) {
        const off = pCount * 8;
        POINT_BUF[off] = pt.x;
        POINT_BUF[off + 1] = pt.y;
        POINT_BUF[off + 2] = pt.z;
        POINT_BUF[off + 3] = pt.r;
        POINT_BUF[off + 4] = pt.g;
        POINT_BUF[off + 5] = pt.b;
        POINT_BUF[off + 6] = Math.min(1, pt.life / pt.maxLife);
        POINT_BUF[off + 7] = pt.size;
        pCount++;
      }
    }

    R.points(POINT_BUF, pCount, false);

    // Model Item 3D Di Tangan Pemain (View-Model)
    if (STATE.phase === 'playing' && STATE.heldItem) {
      R.beginViewModel();
      const swayX = 0.36 + Math.cos(PLAYER.bob * 0.5) * 0.02;
      const swayY = -0.28 + Math.abs(Math.sin(PLAYER.bob * 0.5)) * 0.025;
      const vm = M4.model(swayX, swayY, -0.62, 0.45, 0.15, 0, 0.55);
      R.draw(STATE.heldItem.mesh, vm);
      if (STATE.heldItem.lidMesh) R.draw(STATE.heldItem.lidMesh, vm);
    }
  }

  applyLanguage('ms');
  requestAnimationFrame(frame);
})();
