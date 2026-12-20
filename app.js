(() => {
  'use strict';

  // ==================== CONFIGURATION ====================
  const STORAGE_KEY = 'ssb_orders_v1';

  const PAYMENT_METHODS = {
    bKash: { number: '01843843261', type: 'Personal / Send Money', label: 'bKash Personal', color: '#E2136E' },
    Nagad: { number: '01843843261', type: 'Personal / Send Money', label: 'Nagad Personal', color: '#F6921E' }
  };

  const PACKAGES = [
    {
      id: 'pkg-5000',
      coins: 5000,
      coinsLabel: '5,000 TIKTOK COINS',
      priceBdt: 1250,
      badge: null,
      tier: 'Cyber Gold',
      subtitle: 'Starter Creator Pack • Instant BD Dispatch',
      hex: '#F59E0B',
      rgb: '245, 158, 11',
      gradient: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 50%, #B45309 100%)',
      features: ['1–3 Min Delivery', 'No Password Needed', 'bKash / Nagad']
    },
    {
      id: 'pkg-7000',
      coins: 7000,
      coinsLabel: '7,000 TIKTOK COINS',
      priceBdt: 1450,
      badge: null,
      tier: 'Neon Emerald',
      subtitle: 'Pro Gift Pack • Verified Coin Balance',
      hex: '#10B981',
      rgb: '16, 185, 129',
      gradient: 'linear-gradient(135deg, #34D399 0%, #10B981 55%, #047857 100%)',
      features: ['1–3 Min Delivery', 'No Password Needed', '24/7 Live Support']
    },
    {
      id: 'pkg-10000',
      coins: 10000,
      coinsLabel: '10,000 TIKTOK COINS',
      priceBdt: 1950,
      badge: 'POPULAR',
      tier: 'Electric Violet',
      subtitle: 'Most Chosen Creator Top-Up in Bangladesh',
      hex: '#A855F7',
      rgb: '168, 85, 247',
      gradient: 'linear-gradient(135deg, #C084FC 0%, #A855F7 55%, #6D28D9 100%)',
      features: ['Most Popular Pack', '100% Official Coins', 'Priority Dispatch']
    },
    {
      id: 'pkg-12500',
      coins: 12500,
      coinsLabel: '12,500 TIKTOK COINS',
      priceBdt: 2400,
      badge: null,
      tier: 'Hyper Cyan',
      subtitle: 'Live Streamer Pack • High-Speed Tunnel',
      hex: '#06B6D4',
      rgb: '6, 182, 212',
      gradient: 'linear-gradient(135deg, #22D3EE 0%, #06B6D4 55%, #0E7490 100%)',
      features: ['Zero Account Risk', 'bKash / Nagad PIN', 'Instant Confirmation']
    },
    {
      id: 'pkg-15000',
      coins: 15000,
      coinsLabel: '15,000 TIKTOK COINS',
      priceBdt: 2850,
      badge: null,
      tier: 'Crimson Rose',
      subtitle: 'Studio Boost Pack • Maximum Gift Power',
      hex: '#F43F5E',
      rgb: '244, 63, 94',
      gradient: 'linear-gradient(135deg, #FB7185 0%, #F43F5E 55%, #BE123C 100%)',
      features: ['High-Volume Discount', 'No Password Needed', 'Instant BD Receipt']
    },
    {
      id: 'pkg-17500',
      coins: 17500,
      coinsLabel: '17,500 TIKTOK COINS',
      priceBdt: 3300,
      badge: null,
      tier: 'Royal Cobalt',
      subtitle: 'Elite Agency Pack • Dedicated Verification',
      hex: '#3B82F6',
      rgb: '59, 130, 246',
      gradient: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 55%, #1D4ED8 100%)',
      features: ['VIP Queue Lane', '100% Official Coins', 'bKash / Nagad']
    },
    {
      id: 'pkg-20000',
      coins: 20000,
      coinsLabel: '20,000 TIKTOK COINS',
      priceBdt: 3700,
      badge: 'BEST VALUE',
      tier: 'Solar Amber',
      subtitle: 'Maximum BDT Savings • Flagship 20K Bundle',
      hex: '#FB923C',
      rgb: '251, 146, 60',
      gradient: 'linear-gradient(135deg, #FDBA74 0%, #FB923C 50%, #C2410C 100%)',
      features: ['Lowest Per-Coin Rate', 'Instant VIP Dispatch', 'Guaranteed Safe']
    }
  ];

  // ==================== PURE WEB AUDIO API SOUND ENGINE ====================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.noiseBuffer = null;
      this.lastHoverAt = 0;
    }

    initContext() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          this.ctx = new AudioCtx();
          const len = Math.floor(this.ctx.sampleRate * 0.22);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
          this.noiseBuffer = buf;
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      } catch {
        return null;
      }
    }

    unlock() { this.initContext(); }
    setEnabled(val) { this.enabled = Boolean(val); if (this.enabled) this.initContext(); }
    _ready() {
      if (!this.enabled) return null;
      const ctx = this.initContext();
      return ctx && ctx.state === 'running' ? ctx : null;
    }

    playCardSwitch(idx = 0) {
      const ctx = this._ready();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(2.3, now);
        filter.frequency.setValueAtTime(400 + idx * 35, now);
        filter.frequency.exponentialRampToValueAtTime(1400 + idx * 80, now + 0.11);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(0.04, now + 0.024);
        nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.13);
      }

      const tickOsc = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tickOsc.type = 'triangle';
      tickOsc.frequency.setValueAtTime(250 + idx * 16, now);
      tickOsc.frequency.exponentialRampToValueAtTime(92, now + 0.032);
      tickGain.gain.setValueAtTime(0.055, now);
      tickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);
      tickOsc.connect(tickGain);
      tickGain.connect(ctx.destination);
      tickOsc.start(now);
      tickOsc.stop(now + 0.04);

      const baseFreq = 500 * Math.pow(1.075, idx);
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(baseFreq, now + 0.01);
      chimeOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.12);
      chimeGain.gain.setValueAtTime(0.0001, now);
      chimeGain.gain.linearRampToValueAtTime(0.035, now + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.18);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now + 0.01);
      chimeOsc.stop(now + 0.19);
    }

    playHoverPulse(idx = 0) {
      const ctx = this._ready();
      if (!ctx) return;
      const nowMs = performance.now();
      if (nowMs - this.lastHoverAt < 90) return;
      this.lastHoverAt = nowMs;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = 185 + idx * 16;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.045);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    playActionConfirm(idx = 0) {
      const ctx = this._ready();
      if (!ctx) return;
      const now = ctx.currentTime;
      const root = 480 * Math.pow(1.06, idx);
      [
        { freq: root, delay: 0, dur: 0.22, peak: 0.052, type: 'triangle' },
        { freq: root * 1.5, delay: 0.055, dur: 0.26, peak: 0.048, type: 'sine' },
        { freq: root * 2.0, delay: 0.09, dur: 0.24, peak: 0.026, type: 'sine' }
      ].forEach(({ freq, delay, dur, peak, type }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + delay;
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, start + dur);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0005, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
    }
  }

  const soundEngine = new SoundEngine();

  // ==================== STATE & DOM ====================
  const state = {
    activeIndex: 2, // Start centered on 10,000 POPULAR
    profile: null,
    selectedMethod: null,
    pendingOrderId: null,
    generatedOtp: null,
    completedOrder: null
  };

  const screens = {
    landing: document.getElementById('view-landing'),
    checkout: document.getElementById('view-checkout'),
    processing: document.getElementById('view-processing'),
    receipt: document.getElementById('view-receipt')
  };

  const themeProgressFill = document.getElementById('theme-progress-fill');
  const heroCard = document.getElementById('hero-card');
  const heroGradientWord = document.getElementById('hero-gradient-word');
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundToggleLabel = document.getElementById('sound-toggle-label');
  const historyBtn = document.getElementById('history-btn');
  const historyCountEl = document.getElementById('history-count');

  const lookupForm = document.getElementById('lookup-form');
  const tiktokInput = document.getElementById('tiktok-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const searchBtn = document.getElementById('search-btn');
  const searchBtnLabel = searchBtn.querySelector('.btn-search-label');
  const searchSpinner = searchBtn.querySelector('.btn-spinner');
  const lookupError = document.getElementById('lookup-error');

  const profilePreviewCard = document.getElementById('profile-preview-card');
  const previewAvatar = document.getElementById('preview-avatar');
  const previewDisplayName = document.getElementById('preview-display-name');
  const previewSourceBadge = document.getElementById('preview-source-badge');
  const previewHandle = document.getElementById('preview-handle');
  const previewFollowers = document.getElementById('preview-followers');
  const previewLikes = document.getElementById('preview-likes');

  const coverflowStage = document.getElementById('coverflow-stage');
  const cfDotsEl = document.getElementById('cf-dots');
  const cfPrevBtn = document.getElementById('cf-prev');
  const cfNextBtn = document.getElementById('cf-next');
  const cfOrbLeft = document.getElementById('cf-orb-left');
  const cfOrbRight = document.getElementById('cf-orb-right');
  const cfActivePill = document.getElementById('cf-active-pill');
  const cfActiveDot = document.getElementById('cf-active-dot');
  const cfActiveText = document.getElementById('cf-active-text');
  const pkgSectionKicker = document.getElementById('pkg-section-kicker');

  const stickyCtaBar = document.getElementById('sticky-cta-bar');
  const stickyKicker = document.getElementById('sticky-kicker');
  const stickySummaryText = document.getElementById('sticky-summary-text');
  const stickyBtnText = document.getElementById('sticky-btn-text');
  const stickyContinueBtn = document.getElementById('sticky-continue-btn');

  // Checkout DOM
  const backToLandingBtn = document.getElementById('back-to-landing');
  const checkoutOrderTag = document.getElementById('checkout-order-tag');
  const checkoutManualUserBox = document.getElementById('checkout-manual-user-box');
  const manualTiktokInput = document.getElementById('manual-tiktok-input');
  const manualVerifyBtn = document.getElementById('manual-verify-btn');
  const fillDemoBtn = document.getElementById('fill-demo-btn');
  const paymentMethodCards = document.querySelectorAll('.pay-card');
  const paymentInstructionBox = document.getElementById('payment-instruction-box');
  const instructionBadge = document.getElementById('instruction-badge');
  const instructionType = document.getElementById('instruction-type');
  const instructionAmount = document.getElementById('instruction-amount');
  const merchantNumberEl = document.getElementById('merchant-number');
  const copyNumberBtn = document.getElementById('copy-number-btn');
  const senderNumberInput = document.getElementById('sender-number');
  const paymentTrxInput = document.getElementById('payment-trx-id');
  const paymentPinInput = document.getElementById('payment-pin-last3');
  const checkoutError = document.getElementById('checkout-error');

  const summaryTierBadge = document.getElementById('summary-tier-badge');
  const summaryCoins = document.getElementById('summary-coins');
  const summaryPrice = document.getElementById('summary-price');
  const checkoutAvatar = document.getElementById('checkout-avatar');
  const checkoutDisplayName = document.getElementById('checkout-display-name');
  const checkoutHandle = document.getElementById('checkout-handle');
  const checkoutFollowers = document.getElementById('checkout-followers');
  const checkoutLikes = document.getElementById('checkout-likes');
  const checkoutOrderId = document.getElementById('checkout-order-id');
  const confirmPayBtn = document.getElementById('confirm-pay-btn');

  // Modal DOM
  const verifyModal = document.getElementById('verify-modal');
  const closeVerifyModalBtn = document.getElementById('close-verify-modal');
  const generatedOtpEl = document.getElementById('generated-otp-code');
  const otpBoxes = Array.from(document.querySelectorAll('.otp-box'));
  const otpError = document.getElementById('otp-error');
  const verifyPayBtn = document.getElementById('verify-pay-btn');

  // Processing & Receipt DOM
  const ringProgress = document.getElementById('ring-progress');
  const processPercent = document.getElementById('process-percent');
  const neonBarFill = document.getElementById('neon-bar-fill');
  const procStep2Label = document.getElementById('proc-step-2-label');
  const procStepCards = [
    document.getElementById('proc-step-1'),
    document.getElementById('proc-step-2'),
    document.getElementById('proc-step-3'),
    document.getElementById('proc-step-4')
  ];

  const receiptAvatar = document.getElementById('receipt-avatar');
  const receiptAccount = document.getElementById('receipt-account');
  const receiptHandle = document.getElementById('receipt-handle');
  const receiptPackage = document.getElementById('receipt-package');
  const receiptPrice = document.getElementById('receipt-price');
  const receiptPayment = document.getElementById('receipt-payment');
  const receiptOrderId = document.getElementById('receipt-order-id');
  const receiptTimestamp = document.getElementById('receipt-timestamp');
  const addPackBtn = document.getElementById('add-pack-btn');
  const downloadReceiptBtn = document.getElementById('download-receipt-btn');

  // History Modal DOM
  const historyModal = document.getElementById('history-modal');
  const closeHistoryModalBtn = document.getElementById('close-history-modal');
  const historyListEl = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  // ==================== HELPERS & LOCALSTORAGE ====================
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2800);
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function formatCompact(n) {
    if (n === null || n === undefined || n === '') return '--';
    const num = Number(n);
    if (!Number.isFinite(num) || num < 0) return '--';
    if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (num >= 10_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return num.toLocaleString('en-US');
  }

  function formatBdTime(iso) {
    try {
      return new Intl.DateTimeFormat('en-BD', {
        timeZone: 'Asia/Dhaka',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(new Date(iso || Date.now()));
    } catch {
      return new Date().toLocaleString();
    }
  }

  // Client-side SVG Data-URI avatar generator (zero backend required, surrogate-pair safe)
  function buildAvatarDataUri(displayName, username) {
    const cleanDisplay = String(displayName || '').replace(/^@/, '').trim();
    const cleanHandle = String(username || '').replace(/^@/, '').trim();
    const readableParts = cleanDisplay.match(/[A-Za-z0-9\u0980-\u09FF]+/g);
    const baseText = readableParts && readableParts.length
      ? readableParts.join(' ')
      : cleanHandle || cleanDisplay || 'SS';
    const parts = baseText.split(/[\s._-]+/).filter(Boolean);

    let initials = 'SS';
    if (parts.length >= 2) {
      initials = (Array.from(parts[0])[0] || 'S') + (Array.from(parts[1])[0] || 'S');
    } else if (parts.length === 1) {
      initials = Array.from(parts[0]).slice(0, 2).join('') || 'SS';
    }

    const safeInitials = Array.from(initials)
      .filter((ch) => {
        const cp = ch.codePointAt(0);
        return cp < 0xD800 || cp > 0xDFFF;
      })
      .join('')
      .toUpperCase()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;') || 'SS';

    const source = cleanDisplay || cleanHandle || 'SS';
    let hash = 0;
    for (let i = 0; i < source.length; i++) hash = source.charCodeAt(i) + ((hash << 5) - hash);
    const palettes = [
      ['#FE2C55', '#A855F7'],
      ['#25F4EE', '#A855F7'],
      ['#F5B700', '#FE2C55'],
      ['#10B981', '#06B6D4']
    ];
    const [c1, c2] = palettes[Math.abs(hash) % palettes.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="140" height="140" rx="70" fill="#140B24"/><circle cx="70" cy="70" r="64" fill="url(#g)" opacity="0.24"/><circle cx="70" cy="70" r="64" fill="none" stroke="url(#g)" stroke-width="4"/><text x="70" y="82" text-anchor="middle" font-family="sans-serif" font-size="46" font-weight="800" fill="#FFF">${safeInitials}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function loadStoredOrders() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveOrderToStorage(order) {
    const existing = loadStoredOrders();
    const updated = [order, ...existing];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    updateHistoryCount();
    return updated;
  }

  function updateHistoryCount() {
    if (historyCountEl) historyCountEl.textContent = String(loadStoredOrders().length);
  }

  function generateOrderId() {
    return `SSB-${Math.floor(100000 + Math.random() * 900000)}`;
  }

  function switchScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      const match = key === targetKey;
      el.classList.toggle('hidden', !match);
      el.classList.toggle('active', match);
    });
    stickyCtaBar.classList.toggle('hidden', targetKey !== 'landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== 3D FLOATING GOLD COIN CANVAS ====================
  const tiktokLogoImg = new Image();
  tiktokLogoImg.src = 'assets/tiktok-logo.png';

  function init3DCoinCanvas() {
    const canvas = document.getElementById('coin-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let mx = 0;
    let my = 0;

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
    window.addEventListener('pointermove', (e) => {
      mx = (e.clientX / w - 0.5) * 2;
      my = (e.clientY / h - 0.5) * 2;
    });

    const count = Math.min(18, Math.max(10, Math.floor(w / 90)));
    const coins = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.35 + Math.random() * 0.85,
      r: 9 + Math.random() * 12,
      vy: -(0.16 + Math.random() * 0.34),
      vx: (Math.random() - 0.5) * 0.16,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: 0.015 + Math.random() * 0.024,
      tilt: (Math.random() - 0.5) * 0.4,
      alpha: 0.16 + Math.random() * 0.24
    }));

    function drawCoin(c) {
      const px = c.x + mx * 16 * c.z;
      const py = c.y + my * 12 * c.z;
      const absScale = Math.max(0.14, Math.abs(Math.cos(c.spin)));
      const rad = c.r * c.z;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(c.tilt);
      ctx.globalAlpha = c.alpha;

      const grad = ctx.createLinearGradient(-rad, -rad, rad, rad);
      grad.addColorStop(0, '#FFF2A6');
      grad.addColorStop(0.5, '#F5B700');
      grad.addColorStop(1, '#B46900');

      ctx.beginPath();
      ctx.ellipse(0, 0, rad * absScale, rad, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      if (absScale > 0.35) {
        ctx.save();
        ctx.scale(absScale, 1);
        const coreR = rad * 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, coreR, 0, Math.PI * 2);
        ctx.fillStyle = '#050609';
        ctx.fill();
        if (tiktokLogoImg.complete && tiktokLogoImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(0, 0, coreR * 0.9, 0, Math.PI * 2);
          ctx.clip();
          const s = coreR * 1.45;
          ctx.drawImage(tiktokLogoImg, -s / 2, -s / 2, s, s);
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const c of coins) {
        c.y += c.vy;
        c.x += c.vx;
        c.spin += c.spinSpeed;
        if (c.y < -36) { c.y = h + 36; c.x = Math.random() * w; }
        if (c.x < -36) c.x = w + 36;
        if (c.x > w + 36) c.x = -36;
        drawCoin(c);
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  // ==================== LIVE TIKTOK PROFILE LOOKUP ====================
  function parseTikTokHandle(rawInput) {
    const input = String(rawInput || '').replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, '').trim();
    if (!input) return null;

    let decoded = input;
    try {
      decoded = decodeURIComponent(input);
    } catch {
      // ignore malformed encoding
    }

    const urlMatch = decoded.match(/tiktok\.com\/@([a-zA-Z0-9._-]{1,40})/i);
    if (urlMatch && urlMatch[1]) return urlMatch[1].replace(/\.+$/, '').toLowerCase();

    if (/^https?:\/\//i.test(input) || /tiktok\.com/i.test(input)) return null;

    const cleaned = input
      .split(/[?#/\s]/)[0]
      .replace(/^@/, '')
      .trim();

    if (!cleaned || !/^[a-zA-Z0-9._-]{1,40}$/.test(cleaned)) return null;
    return cleaned.toLowerCase();
  }

  function formatDisplayFromHandle(handle) {
    return (
      String(handle || '')
        .split(/[._-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || handle
    );
  }

  async function lookupTikTokClient(rawInput) {
    const trimmed = String(rawInput || '').replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, '').trim();
    lookupError.classList.add('hidden');

    if (!trimmed) {
      lookupError.textContent = 'Please enter a TikTok link or @username.';
      lookupError.classList.remove('hidden');
      return null;
    }

    const isTikTokUrl = /(?:^https?:\/\/)?(?:[a-z0-9-]+\.)?tiktok\.com\//i.test(trimmed);
    const parsedHandle = parseTikTokHandle(trimmed);
    if (!isTikTokUrl && !parsedHandle) {
      lookupError.textContent = 'Enter a valid @username, profile link, or TikTok short link.';
      lookupError.classList.remove('hidden');
      return null;
    }

    searchBtn.disabled = true;
    searchBtnLabel.textContent = 'Searching...';
    searchSpinner.classList.remove('hidden');

    let profile = null;
    let hardApiError = null;

    try {
      // 1. Primary live lookup via zero-dependency /api/tiktok-profile endpoint
      if (window.location.protocol !== 'file:') {
        try {
          const apiRes = await fetch(`/api/tiktok-profile?input=${encodeURIComponent(trimmed)}`);
          const apiData = await apiRes.json().catch(() => null);
          if (apiRes.ok && apiData && apiData.success && apiData.profile) {
            const p = apiData.profile;
            profile = {
              username: p.username,
              display_name: p.display_name || formatDisplayFromHandle(p.username),
              avatar_url: p.avatar_url || buildAvatarDataUri(p.display_name || p.username, p.username),
              followers: typeof p.followers === 'number' ? p.followers : null,
              likes: typeof p.likes === 'number' ? p.likes : null,
              source: p.source || 'tiktok-live'
            };
          } else if (apiRes.status === 404 || apiRes.status === 400) {
            hardApiError = (apiData && apiData.error) || 'TikTok account not found.';
          }
        } catch {
          // Endpoint unreachable -> fall through to oEmbed/manual fallback
        }
      }

      if (hardApiError) {
        lookupError.textContent = hardApiError;
        lookupError.classList.remove('hidden');
        return null;
      }

      // 2. Fallback to TikTok public oEmbed + manual handle when offline
      if (!profile) {
        if (!parsedHandle) {
          lookupError.textContent = 'Short links require live connection. Please enter @username or full https://www.tiktok.com/@username link.';
          lookupError.classList.remove('hidden');
          return null;
        }

        let displayName = formatDisplayFromHandle(parsedHandle);
        let avatarUrl = buildAvatarDataUri(displayName, parsedHandle);
        let source = 'manual';

        try {
          const targetUrl = trimmed.includes('tiktok.com/')
            ? trimmed.split('?')[0]
            : `https://www.tiktok.com/@${encodeURIComponent(parsedHandle)}`;
          const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(targetUrl)}`);
          if (res.ok) {
            const data = await res.json();
            if (data && data.author_name) {
              displayName = data.author_name;
              source = 'tiktok-oembed';
              avatarUrl = data.thumbnail_url || buildAvatarDataUri(displayName, parsedHandle);
            }
          }
        } catch {
          // Keep manual username preview
        }

        profile = {
          username: parsedHandle,
          display_name: displayName,
          avatar_url: avatarUrl,
          followers: null,
          likes: null,
          source
        };
      }
    } finally {
      searchBtn.disabled = false;
      searchBtnLabel.textContent = 'Search';
      searchSpinner.classList.add('hidden');
    }

    state.profile = profile;
    renderProfilePreview(profile);
    return profile;
  }

  function renderProfilePreview(profile) {
    const fb = buildAvatarDataUri(profile.display_name, profile.username);
    previewAvatar.onerror = () => { previewAvatar.src = fb; };
    previewAvatar.src = profile.avatar_url || fb;
    previewDisplayName.textContent = profile.display_name;
    previewHandle.textContent = `@${profile.username}`;
    const hasStats = typeof profile.followers === 'number' || typeof profile.likes === 'number';
    previewSourceBadge.textContent = hasStats
      ? 'LIVE TIKTOK'
      : profile.source === 'tiktok-oembed'
        ? 'VERIFIED'
        : 'MANUAL';
    if (previewFollowers) previewFollowers.textContent = formatCompact(profile.followers);
    if (previewLikes) previewLikes.textContent = formatCompact(profile.likes);
    profilePreviewCard.classList.remove('hidden');
    applyThemeShift(state.activeIndex);
  }

  tiktokInput.addEventListener('input', () => {
    clearSearchBtn.classList.toggle('hidden', !tiktokInput.value.trim());
  });
  clearSearchBtn.addEventListener('click', () => {
    tiktokInput.value = '';
    clearSearchBtn.classList.add('hidden');
    tiktokInput.focus();
  });
  lookupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    soundEngine.playActionConfirm(state.activeIndex);
    await lookupTikTokClient(tiktokInput.value);
  });

  // ==================== 3D SIDE-SCROLL COVERFLOW CAROUSEL ====================
  let cfCardNodes = [];
  let cfDotNodes = [];
  let isDragging = false;
  let dragStart = null;
  let wheelBurstLocked = false;
  let wheelIdleTimer = null;
  let wheelAccum = 0;

  function applyThemeShift(idx) {
    const pkg = PACKAGES[idx];
    const pct = ((idx + 1) / PACKAGES.length) * 100;

    document.documentElement.style.setProperty('--theme-hex', pkg.hex);
    document.documentElement.style.setProperty('--theme-rgb', pkg.rgb);

    themeProgressFill.style.width = `${pct}%`;
    themeProgressFill.style.background = pkg.gradient;
    themeProgressFill.style.boxShadow = `0 0 14px rgba(${pkg.rgb}, 0.85)`;

    heroCard.style.borderColor = `rgba(${pkg.rgb}, 0.38)`;
    heroGradientWord.style.backgroundImage = pkg.gradient;

    cfOrbLeft.style.background = `radial-gradient(circle, rgba(${pkg.rgb}, 0.42), transparent 70%)`;
    cfOrbRight.style.background = `radial-gradient(circle, rgba(${pkg.rgb}, 0.34), transparent 70%)`;

    cfActivePill.style.borderColor = `rgba(${pkg.rgb}, 0.5)`;
    cfActivePill.style.background = `rgba(${pkg.rgb}, 0.14)`;
    cfActiveDot.style.background = pkg.hex;
    cfActiveDot.style.boxShadow = `0 0 10px ${pkg.hex}`;
    cfActiveText.textContent = `0${idx + 1} / 0${PACKAGES.length} • ${pkg.tier}`;
    pkgSectionKicker.style.color = pkg.hex;

    stickyKicker.textContent = state.profile ? `TARGET: @${state.profile.username}` : 'ACTIVE 3D PACKAGE';
    stickySummaryText.textContent = `${pkg.coinsLabel} • ৳ ${formatNumber(pkg.priceBdt)}`;
    stickyBtnText.textContent = `Continue — ${formatNumber(pkg.coins)} Coins • ৳ ${formatNumber(pkg.priceBdt)}`;
    stickyContinueBtn.style.background = pkg.gradient;
    stickyContinueBtn.style.boxShadow = `0 8px 26px rgba(${pkg.rgb}, 0.45)`;
  }

  function layoutCoverflow() {
    const total = PACKAGES.length;
    const isMobile = window.innerWidth < 640;
    const spacing = isMobile ? 215 : 340;

    cfCardNodes.forEach((card, idx) => {
      let offset = idx - state.activeIndex;
      const half = total / 2;
      if (offset > half) offset -= total;
      if (offset < -half) offset += total;

      const absOffset = Math.abs(offset);
      const isCentered = offset === 0;

      const tx = isCentered ? 0 : offset * spacing;
      const tz = isCentered ? (isMobile ? 60 : 95) : -absOffset * 150;
      const ry = isCentered ? 0 : offset * -22;
      const sc = isCentered ? (isMobile ? 1.01 : 1.04) : Math.max(0.68, 1 - absOffset * 0.14);
      const opacity = absOffset > 2 ? 0 : isCentered ? 1 : Math.max(0.35, 1 - absOffset * 0.34);
      const bright = isCentered ? 1 : Math.max(0.45, 1 - absOffset * 0.25);

      card.classList.toggle('is-active', isCentered);
      if (!isCentered) card.classList.remove('is-tilting');

      card.style.zIndex = String(40 - absOffset);
      card.style.opacity = String(opacity);
      card.style.pointerEvents = absOffset > 2 ? 'none' : 'auto';
      card.style.filter = `brightness(${bright})`;
      card.style.transform = `translate3d(calc(-50% + ${tx}px), -50%, ${tz}px) rotateX(0deg) rotateY(${ry}deg) scale(${sc})`;
      card.style.cursor = isCentered ? 'default' : 'pointer';

      const btn = card.querySelector('.cf-cta-btn');
      if (btn) {
        const pkg = PACKAGES[idx];
        btn.textContent = isCentered
          ? `Buy Now • ৳ ${formatNumber(pkg.priceBdt)} ↗`
          : `Select • ৳ ${formatNumber(pkg.priceBdt)} ↗`;
      }
    });

    cfDotNodes.forEach((dot, idx) => dot.classList.toggle('active', idx === state.activeIndex));
    applyThemeShift(state.activeIndex);
  }

  function goToIndex(nextIdx, playSound = true) {
    const total = PACKAGES.length;
    const wrapped = ((nextIdx % total) + total) % total;
    if (wrapped === state.activeIndex) return;
    state.activeIndex = wrapped;
    layoutCoverflow();
    if (playSound) soundEngine.playCardSwitch(wrapped);
  }

  function renderCoverflow() {
    coverflowStage.innerHTML = '';
    cfDotsEl.innerHTML = '';
    cfCardNodes = [];
    cfDotNodes = [];

    PACKAGES.forEach((pkg, idx) => {
      const card = document.createElement('div');
      card.className = 'cf-card';
      card.style.setProperty('--card-hex', pkg.hex);
      card.style.setProperty('--card-rgb', pkg.rgb);
      card.style.setProperty('--card-gradient', pkg.gradient);

      let badgeHtml = '';
      if (pkg.badge === 'POPULAR') badgeHtml = '<span class="cf-ribbon-badge ribbon-popular">POPULAR</span>';
      else if (pkg.badge === 'BEST VALUE') badgeHtml = '<span class="cf-ribbon-badge ribbon-value">BEST VALUE</span>';

      card.innerHTML = `
        <div class="cf-card-shell">
          <div class="cf-glare"></div>
          <div class="cf-layer-top">
            <div>
              <span class="cf-tier-badge">${pkg.tier}</span>
              ${badgeHtml}
            </div>
            <div class="cf-price-box">
              <div class="cf-price-val">৳ ${formatNumber(pkg.priceBdt)}</div>
              <div class="cf-price-sub">Instant BD</div>
            </div>
          </div>

          <div class="cf-layer-art">
            <div class="cf-art-glow"></div>
            <div class="cf-orbit-outer"><span class="cf-orbit-dot"></span></div>
            <div class="cf-orbit-inner"></div>
            <div class="cf-coin-center">
              <div class="coin-inner-core">
                <img src="assets/tiktok-logo.png" alt="TikTok Coin" class="coin-logo-img" />
              </div>
            </div>
          </div>

          <div class="cf-layer-bottom">
            <div class="cf-coins-big">${pkg.coinsLabel}</div>
            <div class="cf-coins-sub">${pkg.subtitle}</div>
            <div class="cf-tags">
              ${pkg.features.map((f) => `<span class="cf-tag">${f}</span>`).join('')}
            </div>
            <button type="button" class="cf-cta-btn">Buy Now &bull; ৳ ${formatNumber(pkg.priceBdt)} &nearr;</button>
          </div>
        </div>
      `;

      card.addEventListener('pointerenter', (e) => {
        if (idx !== state.activeIndex || isDragging || e.pointerType !== 'mouse') return;
        card.classList.add('is-tilting');
        soundEngine.playHoverPulse(idx);
      });

      card.addEventListener('pointermove', (e) => {
        if (idx !== state.activeIndex || isDragging || e.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        const rx = -ny * 10;
        const ry = nx * 10;
        card.classList.add('is-tilting');
        card.style.setProperty('--gx', `${((nx + 1) / 2) * 100}%`);
        card.style.setProperty('--gy', `${((ny + 1) / 2) * 100}%`);
        const isMob = window.innerWidth < 640;
        card.style.transform = `translate3d(-50%, -50%, ${isMob ? 60 : 95}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${isMob ? 1.01 : 1.04})`;
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        if (idx === state.activeIndex) layoutCoverflow();
      });

      card.addEventListener('click', (e) => {
        if (isDragging) return;
        if (idx !== state.activeIndex) {
          goToIndex(idx, true);
          return;
        }
        if (e.target.closest('.cf-cta-btn')) {
          soundEngine.playActionConfirm(idx);
          openCheckoutScreen();
        }
      });

      coverflowStage.appendChild(card);
      cfCardNodes.push(card);

      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'cf-dot-btn';
      dotBtn.style.setProperty('--dot-hex', pkg.hex);
      dotBtn.setAttribute('aria-label', pkg.coinsLabel);
      dotBtn.innerHTML = '<span class="cf-dot-pill"></span>';
      dotBtn.addEventListener('click', () => goToIndex(idx, true));
      cfDotsEl.appendChild(dotBtn);
      cfDotNodes.push(dotBtn);
    });

    layoutCoverflow();
  }

  function initCarouselEvents() {
    const unlock = () => soundEngine.unlock();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    window.addEventListener('wheel', unlock, { once: true, passive: true });

    soundToggleBtn.addEventListener('click', () => {
      const next = !soundEngine.enabled;
      soundEngine.setEnabled(next);
      soundToggleBtn.classList.toggle('active', next);
      soundToggleLabel.textContent = next ? 'SOUND ON' : 'MUTED';
      if (next) soundEngine.playActionConfirm(state.activeIndex);
    });

    cfPrevBtn.addEventListener('click', () => goToIndex(state.activeIndex - 1, true));
    cfNextBtn.addEventListener('click', () => goToIndex(state.activeIndex + 1, true));

    // Strictly 1 card per scroll burst
    coverflowStage.addEventListener(
      'wheel',
      (e) => {
        if (screens.landing.classList.contains('hidden')) return;
        e.preventDefault();
        clearTimeout(wheelIdleTimer);
        wheelIdleTimer = setTimeout(() => {
          wheelBurstLocked = false;
          wheelAccum = 0;
        }, 125);
        if (wheelBurstLocked) return;

        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        wheelAccum += delta;
        if (Math.abs(wheelAccum) >= 10) {
          const dir = wheelAccum > 0 ? 1 : -1;
          wheelAccum = 0;
          wheelBurstLocked = true;
          goToIndex(state.activeIndex + dir, true);
        }
      },
      { passive: false }
    );

    // Horizontal swipe/drag (mobile-friendly)
    coverflowStage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragStart = { x: e.clientX, y: e.clientY };
      isDragging = false;
    });

    coverflowStage.addEventListener('pointermove', (e) => {
      if (!dragStart) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) {
        dragStart = null;
        return;
      }
      if (Math.abs(dx) > 8) isDragging = true;
      if (Math.abs(dx) >= 28) {
        const dir = dx < 0 ? 1 : -1;
        dragStart = null;
        goToIndex(state.activeIndex + dir, true);
      }
    });

    const endDrag = () => {
      dragStart = null;
      setTimeout(() => { isDragging = false; }, 60);
    };
    coverflowStage.addEventListener('pointerup', endDrag);
    coverflowStage.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (screens.landing.classList.contains('hidden')) return;
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goToIndex(state.activeIndex + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goToIndex(state.activeIndex - 1, true); }
    });

    window.addEventListener('resize', layoutCoverflow);
  }

  // ==================== CHECKOUT, PAYMENT PIN & RECEIPT ====================
  stickyContinueBtn.addEventListener('click', () => {
    soundEngine.playActionConfirm(state.activeIndex);
    openCheckoutScreen();
  });

  function syncCheckoutProfileUI() {
    const prof = state.profile;
    checkoutManualUserBox.classList.toggle('hidden', Boolean(prof));
    if (prof) {
      const fb = buildAvatarDataUri(prof.display_name, prof.username);
      checkoutAvatar.onerror = () => { checkoutAvatar.src = fb; };
      checkoutAvatar.src = prof.avatar_url || fb;
      checkoutDisplayName.textContent = prof.display_name;
      checkoutHandle.textContent = `@${prof.username}`;
      if (checkoutFollowers) checkoutFollowers.textContent = formatCompact(prof.followers);
      if (checkoutLikes) checkoutLikes.textContent = formatCompact(prof.likes);
    } else {
      checkoutAvatar.src = buildAvatarDataUri('SS', 'user');
      checkoutDisplayName.textContent = 'Not entered yet';
      checkoutHandle.textContent = '@username';
      if (checkoutFollowers) checkoutFollowers.textContent = '--';
      if (checkoutLikes) checkoutLikes.textContent = '--';
    }
  }

  function openCheckoutScreen() {
    const pkg = PACKAGES[state.activeIndex];
    state.pendingOrderId = generateOrderId();

    summaryTierBadge.textContent = pkg.tier;
    summaryTierBadge.style.color = pkg.hex;
    summaryCoins.textContent = formatNumber(pkg.coins);
    summaryPrice.textContent = `৳ ${formatNumber(pkg.priceBdt)}`;
    instructionAmount.textContent = `৳ ${formatNumber(pkg.priceBdt)}`;
    checkoutOrderId.textContent = state.pendingOrderId;
    checkoutOrderTag.textContent = state.pendingOrderId;
    checkoutError.classList.add('hidden');

    syncCheckoutProfileUI();
    switchScreen('checkout');
  }

  backToLandingBtn.addEventListener('click', () => switchScreen('landing'));

  manualVerifyBtn.addEventListener('click', async () => {
    const prof = await lookupTikTokClient(manualTiktokInput.value);
    if (prof) {
      soundEngine.playActionConfirm(state.activeIndex);
      checkoutError.classList.add('hidden');
      syncCheckoutProfileUI();
    } else if (!lookupError.classList.contains('hidden')) {
      checkoutError.textContent = lookupError.textContent;
      checkoutError.classList.remove('hidden');
    }
  });

  paymentMethodCards.forEach((btn) => {
    btn.addEventListener('click', () => {
      const method = btn.dataset.method;
      state.selectedMethod = method;
      paymentMethodCards.forEach((c) => c.classList.toggle('selected', c.dataset.method === method));

      const gw = PAYMENT_METHODS[method];
      const pkg = PACKAGES[state.activeIndex];
      instructionBadge.textContent = method;
      instructionBadge.style.background = gw.color;
      instructionType.textContent = gw.type;
      merchantNumberEl.textContent = gw.number;
      instructionAmount.textContent = `৳ ${formatNumber(pkg.priceBdt)}`;
      paymentInstructionBox.classList.remove('hidden');
      checkoutError.classList.add('hidden');
    });
  });

  copyNumberBtn.addEventListener('click', async () => {
    const rawNum = merchantNumberEl.textContent.replace(/-/g, '').trim();
    try {
      await navigator.clipboard.writeText(rawNum);
      copyNumberBtn.textContent = 'Copied!';
      showToast(`Copied ${rawNum}`);
      setTimeout(() => { copyNumberBtn.textContent = 'Copy'; }, 1800);
    } catch {
      showToast(`Number: ${rawNum}`);
    }
  });

  paymentPinInput.addEventListener('input', () => {
    paymentPinInput.value = paymentPinInput.value.replace(/\D/g, '').slice(0, 3);
    checkoutError.classList.add('hidden');
  });

  fillDemoBtn.addEventListener('click', async () => {
    soundEngine.playActionConfirm(state.activeIndex);
    checkoutError.classList.add('hidden');
    if (!state.selectedMethod) {
      const firstBtn = document.querySelector('.pay-card[data-method="bKash"]');
      if (firstBtn) firstBtn.click();
    }
    senderNumberInput.value = '01711223344';
    paymentTrxInput.value = `DEMO${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    paymentPinInput.value = '344';

    if (!state.profile) {
      await lookupTikTokClient('@tiktok');
      syncCheckoutProfileUI();
    }
    showToast('Demo TrxID, sender & PIN filled!');
  });

  confirmPayBtn.addEventListener('click', async () => {
    checkoutError.classList.add('hidden');

    if (!state.profile) {
      const typed = manualTiktokInput.value.trim();
      if (typed) {
        await lookupTikTokClient(typed);
        syncCheckoutProfileUI();
      }
      if (!state.profile) {
        checkoutError.textContent = !lookupError.classList.contains('hidden')
          ? lookupError.textContent
          : 'Please enter your TikTok @username or link above first.';
        checkoutError.classList.remove('hidden');
        manualTiktokInput.focus();
        return;
      }
    }

    if (!state.selectedMethod) {
      checkoutError.textContent = 'Please select bKash or Nagad.';
      checkoutError.classList.remove('hidden');
      return;
    }

    const cleanSender = senderNumberInput.value.replace(/[\s-]/g, '').trim();
    if (!/^01[3-9]\d{8}$/.test(cleanSender)) {
      checkoutError.textContent = 'Enter a valid 11-digit Bangladeshi mobile number (e.g. 017XXXXXXXX).';
      checkoutError.classList.remove('hidden');
      senderNumberInput.focus();
      return;
    }

    if (paymentTrxInput.value.trim().length < 4) {
      checkoutError.textContent = 'Please enter a valid Transaction ID (TrxID).';
      checkoutError.classList.remove('hidden');
      paymentTrxInput.focus();
      return;
    }

    const cleanPin = paymentPinInput.value.replace(/\D/g, '').trim();
    if (!/^\d{3}$/.test(cleanPin)) {
      checkoutError.textContent = 'Please enter the 3-digit PIN / last 3 digits of your payment number.';
      checkoutError.classList.remove('hidden');
      paymentPinInput.focus();
      return;
    }

    soundEngine.playActionConfirm(state.activeIndex);
    openVerifyModal();
  });

  function openVerifyModal() {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    state.generatedOtp = code;
    generatedOtpEl.textContent = code;
    otpError.classList.add('hidden');
    otpBoxes.forEach((b) => { b.value = ''; });
    verifyModal.classList.remove('hidden');
    setTimeout(() => otpBoxes[0].focus(), 80);
  }

  closeVerifyModalBtn.addEventListener('click', () => verifyModal.classList.add('hidden'));
  verifyModal.addEventListener('click', (e) => {
    if (e.target === verifyModal) verifyModal.classList.add('hidden');
  });

  generatedOtpEl.addEventListener('click', () => {
    (state.generatedOtp || '').split('').forEach((d, i) => {
      if (otpBoxes[i]) otpBoxes[i].value = d;
    });
    otpBoxes[3].focus();
  });

  otpBoxes.forEach((box, idx) => {
    box.addEventListener('input', (e) => {
      const val = e.target.value.replace(/\D/g, '');
      box.value = val.slice(-1);
      otpError.classList.add('hidden');
      if (box.value && idx < 3) otpBoxes[idx + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && idx > 0) otpBoxes[idx - 1].focus();
      else if (e.key === 'Enter') verifyPayBtn.click();
    });
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 4);
      if (!pasted) return;
      pasted.split('').forEach((ch, i) => { if (otpBoxes[i]) otpBoxes[i].value = ch; });
      otpBoxes[Math.min(pasted.length, 3)].focus();
    });
  });

  verifyPayBtn.addEventListener('click', () => {
    const entered = otpBoxes.map((b) => b.value.trim()).join('');
    if (!/^\d{4}$/.test(entered)) {
      otpError.textContent = 'Please enter all 4 digits.';
      otpError.classList.remove('hidden');
      return;
    }
    if (entered !== state.generatedOtp) {
      otpError.textContent = `Code does not match ${state.generatedOtp}. Click the code above to auto-fill.`;
      otpError.classList.remove('hidden');
      return;
    }

    soundEngine.playActionConfirm(state.activeIndex);
    verifyModal.classList.add('hidden');
    processAndDispatchOrder();
  });

  function processAndDispatchOrder() {
    const pkg = PACKAGES[state.activeIndex];
    const prof = state.profile;
    const method = state.selectedMethod;

    const order = {
      id: Date.now(),
      txn_id: state.pendingOrderId,
      tiktok_username: prof.username,
      display_name: prof.display_name,
      avatar_url: prof.avatar_url,
      package_coins: pkg.coins,
      price_bdt: pkg.priceBdt,
      payment_method: method,
      sender_number: senderNumberInput.value.replace(/[\s-]/g, '').trim(),
      payment_trx_id: paymentTrxInput.value.trim().toUpperCase(),
      pin_last3: paymentPinInput.value.replace(/\D/g, '').slice(0, 3),
      followers: typeof prof.followers === 'number' ? prof.followers : null,
      likes: typeof prof.likes === 'number' ? prof.likes : null,
      status: 'DISPATCHED',
      created_at: new Date().toISOString()
    };

    procStep2Label.textContent = `Payment Check (${method})`;
    switchScreen('processing');

    const circumference = 439.82;
    const setProgress = (pct) => {
      processPercent.textContent = `${pct}%`;
      neonBarFill.style.width = `${pct}%`;
      ringProgress.style.strokeDashoffset = String(circumference * (1 - pct / 100));
    };

    procStepCards.forEach((c) => c.classList.remove('active', 'done'));
    setProgress(0);

    const timeline = [
      { delay: 200, pct: 15, activeIdx: 0, doneIdx: -1 },
      { delay: 750, pct: 40, activeIdx: 1, doneIdx: 0 },
      { delay: 1400, pct: 70, activeIdx: 2, doneIdx: 1 },
      { delay: 2050, pct: 90, activeIdx: 3, doneIdx: 2 },
      { delay: 2650, pct: 100, activeIdx: -1, doneIdx: 3 }
    ];

    timeline.forEach((step, i) => {
      setTimeout(() => {
        setProgress(step.pct);
        procStepCards.forEach((card, idx) => {
          card.classList.toggle('done', idx <= step.doneIdx);
          card.classList.toggle('active', idx === step.activeIdx);
        });

        if (i === timeline.length - 1) {
          setTimeout(() => {
            saveOrderToStorage(order);
            state.completedOrder = order;
            renderReceipt(order);
            switchScreen('receipt');
            soundEngine.playActionConfirm(state.activeIndex);
          }, 300);
        }
      }, step.delay);
    });
  }

  function renderReceipt(order) {
    const fb = buildAvatarDataUri(order.display_name, order.tiktok_username);
    receiptAvatar.onerror = () => { receiptAvatar.src = fb; };
    receiptAvatar.src = order.avatar_url || fb;
    receiptAccount.textContent = order.display_name;
    receiptHandle.textContent = `@${order.tiktok_username}`;
    receiptPackage.textContent = `${formatNumber(order.package_coins)} Coins`;
    receiptPrice.textContent = `৳ ${formatNumber(order.price_bdt)}`;
    receiptPayment.textContent = order.pin_last3
      ? `${order.payment_method} (${order.payment_trx_id} • PIN: ${order.pin_last3})`
      : `${order.payment_method} (${order.payment_trx_id})`;
    receiptOrderId.textContent = order.txn_id;
    receiptTimestamp.textContent = formatBdTime(order.created_at);
  }

  addPackBtn.addEventListener('click', () => {
    soundEngine.playActionConfirm(state.activeIndex);
    state.selectedMethod = null;
    senderNumberInput.value = '';
    paymentTrxInput.value = '';
    paymentPinInput.value = '';
    paymentInstructionBox.classList.add('hidden');
    paymentMethodCards.forEach((c) => c.classList.remove('selected'));
    switchScreen('landing');
    showToast(`Select another pack for @${state.profile?.username || 'account'}`);
  });

  downloadReceiptBtn.addEventListener('click', () => {
    const order = state.completedOrder;
    if (!order) return;

    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#050609';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (tiktokLogoImg.complete && tiktokLogoImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(122, 34, 38, 38, 10);
      ctx.clip();
      ctx.drawImage(tiktokLogoImg, 122, 34, 38, 38);
      ctx.restore();
    }

    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SYSTEM REPORT — SOCIAL SHOP BD', 402, 62);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(50, 95, 660, 770, 28);
    ctx.fill();

    ctx.fillStyle = '#D1FAE5';
    ctx.beginPath();
    ctx.roundRect(240, 138, 280, 44, 22);
    ctx.fill();

    ctx.fillStyle = '#047857';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('✓ ORDER COMPLETE', 380, 167);

    ctx.fillStyle = '#52486D';
    ctx.font = '18px sans-serif';
    ctx.fillText('Verified & queued for instant TikTok delivery', 380, 215);

    ctx.strokeStyle = '#DCD6EC';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(90, 250);
    ctx.lineTo(670, 250);
    ctx.stroke();
    ctx.setLineDash([]);

    const rows = [
      ['Account:', order.display_name],
      ['TikTok ID:', `@${order.tiktok_username}`],
      ['Package:', `${formatNumber(order.package_coins)} Coins`],
      ['Price:', `BDT ${formatNumber(order.price_bdt)}`],
      ['Payment:', order.pin_last3 ? `${order.payment_method} (${order.payment_trx_id} • PIN: ${order.pin_last3})` : `${order.payment_method} (${order.payment_trx_id})`],
      ['Order ID:', order.txn_id],
      ['Status:', 'DISPATCHED ✓'],
      ['Timestamp:', formatBdTime(order.created_at)]
    ];

    let y = 310;
    rows.forEach(([label, val]) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#655B80';
      ctx.font = '20px sans-serif';
      ctx.fillText(label, 90, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = label === 'Status:' ? '#059669' : '#130B24';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(String(val), 670, y);
      y += 58;
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6D6388';
    ctx.font = '16px sans-serif';
    ctx.fillText('Social Shop BD • Trusted & Premium Service', 380, 825);

    const a = document.createElement('a');
    a.download = `Social-Shop-BD-Receipt-${order.txn_id}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Receipt PNG downloaded!');
  });

  // ==================== HISTORY MODAL (LOCALSTORAGE) ====================
  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderHistoryModal() {
    const orders = loadStoredOrders();
    if (!orders.length) {
      historyListEl.innerHTML = '<div style="padding:24px;text-align:center;color:#A99EC3;font-size:0.84rem;">No saved orders yet. Place a demo order to see it here!</div>';
      return;
    }

    historyListEl.innerHTML = orders
      .map(
        (o) => `
      <div class="history-item">
        <div>
          <div style="font-family:var(--font-mono);font-weight:700;color:#FFE066;">${escHtml(o.txn_id)}</div>
          <div style="font-weight:600;margin-top:2px;">@${escHtml(o.tiktok_username)} &bull; ${formatNumber(o.package_coins)} Coins</div>
          <div style="font-size:0.72rem;color:#A99EC3;">${escHtml(o.payment_method)} (${escHtml(o.payment_trx_id)}) &bull; ${escHtml(formatBdTime(o.created_at))}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700;color:#34D399;">৳ ${formatNumber(o.price_bdt)}</div>
          <div style="font-size:0.68rem;color:#FFE066;font-family:var(--font-mono);">PIN: ${escHtml(o.pin_last3 || '--')} &bull; ${escHtml(o.status || 'DISPATCHED')}</div>
        </div>
      </div>`
      )
      .join('');
  }

  historyBtn.addEventListener('click', () => {
    renderHistoryModal();
    historyModal.classList.remove('hidden');
  });
  closeHistoryModalBtn.addEventListener('click', () => historyModal.classList.add('hidden'));
  historyModal.addEventListener('click', (e) => {
    if (e.target === historyModal) historyModal.classList.add('hidden');
  });
  clearHistoryBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    updateHistoryCount();
    renderHistoryModal();
    showToast('Local order history cleared.');
  });

  // ==================== INIT ====================
  function init() {
    init3DCoinCanvas();
    renderCoverflow();
    initCarouselEvents();
    updateHistoryCount();
  }

  init();
})();
