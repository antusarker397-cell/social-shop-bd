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
      bonusCoins: 500,
      coinsLabel: '5,000 TikTok Coins',
      priceBdt: 1650,
      regularBdt: 1900,
      badge: 'STARTER',
      tier: 'Royal Starter',
      subtitle: 'Instant Delivery • No Password',
      hex: '#F59E0B',
      rgb: '245, 158, 11',
      gradient: 'linear-gradient(135deg, #FBBF24 0%, #D97706 100%)'
    },
    {
      id: 'pkg-7000',
      coins: 7000,
      bonusCoins: 500,
      coinsLabel: '7,000 TikTok Coins',
      priceBdt: 1950,
      regularBdt: 2200,
      badge: 'SAVE 250 TK',
      tier: 'Emerald Elite',
      subtitle: 'Instant Delivery • No Password',
      hex: '#22C55E',
      rgb: '34, 197, 94',
      gradient: 'linear-gradient(135deg, #4ADE80 0%, #16A34A 100%)'
    },
    {
      id: 'pkg-10000',
      coins: 10000,
      bonusCoins: 500,
      coinsLabel: '10,000 TikTok Coins',
      priceBdt: 2600,
      regularBdt: 2850,
      badge: 'POPULAR',
      tier: 'Royal Popular',
      subtitle: 'Most Chosen • Priority Dispatch',
      hex: '#A855F7',
      rgb: '168, 85, 247',
      gradient: 'linear-gradient(135deg, #C084FC 0%, #7C3AED 100%)'
    },
    {
      id: 'pkg-12500',
      coins: 12500,
      bonusCoins: 500,
      coinsLabel: '12,500 TikTok Coins',
      priceBdt: 3200,
      regularBdt: 3450,
      badge: 'SAVE 250 TK',
      tier: 'Diamond Crown',
      subtitle: 'Instant Delivery • bKash / Nagad',
      hex: '#06B6D4',
      rgb: '6, 182, 212',
      gradient: 'linear-gradient(135deg, #22D3EE 0%, #0891B2 100%)'
    },
    {
      id: 'pkg-15000',
      coins: 15000,
      bonusCoins: 500,
      coinsLabel: '15,000 TikTok Coins',
      priceBdt: 3750,
      regularBdt: 4000,
      badge: 'SAVE 250 TK',
      tier: 'Ruby Sovereign',
      subtitle: 'Instant Delivery • Official Coins',
      hex: '#EF2B2D',
      rgb: '239, 43, 45',
      gradient: 'linear-gradient(135deg, #F87171 0%, #DC2626 100%)'
    },
    {
      id: 'pkg-17500',
      coins: 17500,
      bonusCoins: 500,
      coinsLabel: '17,500 TikTok Coins',
      priceBdt: 4350,
      regularBdt: 4600,
      badge: 'SAVE 250 TK',
      tier: 'Sapphire Majesty',
      subtitle: 'VIP Queue • Official Verified',
      hex: '#3B82F6',
      rgb: '59, 130, 246',
      gradient: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)'
    },
    {
      id: 'pkg-20000',
      coins: 20000,
      bonusCoins: 500,
      coinsLabel: '20,000 TikTok Coins',
      priceBdt: 4900,
      regularBdt: 5150,
      badge: 'BEST VALUE',
      tier: 'Imperial Best',
      subtitle: 'Lowest Rate • Flagship Bundle',
      hex: '#FB923C',
      rgb: '251, 146, 60',
      gradient: 'linear-gradient(135deg, #FDBA74 0%, #EA580C 100%)'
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
    voucherDiscountBdt: 250,
    voucherCode: 'SSB-250OFF',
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

  const offerGrid = document.getElementById('offer-grid');
  const voucherApplyBtn = document.getElementById('voucher-apply-btn');
  const voucherActiveBadge = document.getElementById('voucher-active-badge');
  const voucherCards = Array.from(document.querySelectorAll('.voucher-card'));
  const cfActivePill = document.getElementById('cf-active-pill');
  const cfActiveDot = document.getElementById('cf-active-dot');
  const cfActiveText = document.getElementById('cf-active-text');
  const pkgSectionKicker = document.getElementById('pkg-section-kicker');

  // Checkout DOM
  const backToLandingBtn = document.getElementById('back-to-landing');
  const checkoutCloseX = document.getElementById('checkout-close-x');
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
  const paymentPinInput = document.getElementById('payment-pin-last3');
  const checkoutError = document.getElementById('checkout-error');

  const summaryTierBadge = document.getElementById('summary-tier-badge');
  const summaryCoins = document.getElementById('summary-coins');
  const summaryRegularPrice = document.getElementById('summary-regular-price');
  const summaryBonusCoins = document.getElementById('summary-bonus-coins');
  const summaryVoucherCode = document.getElementById('summary-voucher-code');
  const summaryDiscountVal = document.getElementById('summary-discount-val');
  const checkoutVoucherToggle = document.getElementById('checkout-voucher-toggle');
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
      const keepLandingUnderOverlay = targetKey === 'checkout' && key === 'landing';
      const match = key === targetKey || keepLandingUnderOverlay;
      el.classList.toggle('hidden', !match);
      el.classList.toggle('active', match);
    });
    if (targetKey === 'processing' || targetKey === 'receipt') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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

    const cols = w < 640 ? 34 : 56;
    const rows = w < 640 ? 22 : 30;
    let phase = 0;

    function loop() {
      ctx.clearRect(0, 0, w, h);
      phase += 0.022;

      const horizonY = h * 0.14 + my * 14;
      const fov = 340;
      const spanX = w * 1.45;
      const depthSpan = 720;

      for (let r = 0; r < rows; r++) {
        const zNorm = r / (rows - 1);
        const z = 120 + (1 - zNorm) * depthSpan;
        const scale = fov / z;
        const baseY = horizonY + scale * 135;

        for (let c = 0; c < cols; c++) {
          const xNorm = c / (cols - 1) - 0.5;
          const worldX = xNorm * spanX + mx * 45 * (1 - zNorm * 0.4);
          const wave1 = Math.sin(xNorm * 6.5 + phase + r * 0.28) * 34;
          const wave2 = Math.cos(xNorm * 3.8 - phase * 0.7 + r * 0.42) * 22;
          const sy = baseY + (wave1 + wave2) * scale;
          const sx = w * 0.5 + worldX * scale;

          if (sx < -10 || sx > w + 10 || sy < -10 || sy > h + 10) continue;

          const crest = Math.max(0, Math.min(1, (wave1 + wave2 + 56) / 112));
          const radius = Math.max(0.7, (0.95 + zNorm * 1.45) * (0.75 + crest * 0.45));
          const alpha = (0.14 + zNorm * 0.58) * (0.45 + crest * 0.55);

          if (crest > 0.72) {
            ctx.fillStyle = `rgba(251, 146, 60, ${alpha.toFixed(3)})`;
          } else if (crest > 0.4) {
            ctx.fillStyle = `rgba(244, 63, 94, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(239, 68, 68, ${(alpha * 0.78).toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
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
      lookupError.textContent = 'অনুগ্রহ করে টিকটক লিংক অথবা @ইউজারনেম লিখুন।';
      lookupError.classList.remove('hidden');
      return null;
    }

    const isTikTokUrl = /(?:^https?:\/\/)?(?:[a-z0-9-]+\.)?tiktok\.com\//i.test(trimmed);
    const parsedHandle = parseTikTokHandle(trimmed);
    if (!isTikTokUrl && !parsedHandle) {
      lookupError.textContent = 'সঠিক @ইউজারনেম অথবা টিকটক প্রোফাইল লিংক দিন।';
      lookupError.classList.remove('hidden');
      return null;
    }

    searchBtn.disabled = true;
    searchBtnLabel.textContent = 'খোঁজা হচ্ছে...';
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
            hardApiError = (apiData && apiData.error) || 'টিকটক অ্যাকাউন্ট পাওয়া যায়নি।';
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
          lookupError.textContent = 'শর্ট লিংকের জন্য ইন্টারনেট সংযোগ প্রয়োজন অথবা সরাসরি @ইউজারনেম দিন।';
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
      searchBtnLabel.textContent = 'খুঁজুন';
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
      ? 'লাইভ টিকটক'
      : profile.source === 'tiktok-oembed'
        ? 'ভেরিফাইড'
        : 'ম্যানুয়াল';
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

  // ==================== GHORER BAZAR STYLE OFFER GRID ====================
  let offerCardNodes = [];

  function applyThemeShift(idx) {
    const pkg = PACKAGES[idx];
    const pct = ((idx + 1) / PACKAGES.length) * 100;

    document.documentElement.style.setProperty('--theme-hex', pkg.hex);
    document.documentElement.style.setProperty('--theme-rgb', pkg.rgb);

    themeProgressFill.style.width = `${pct}%`;
    themeProgressFill.style.background = pkg.gradient;

    cfActivePill.style.borderColor = `rgba(${pkg.rgb}, 0.55)`;
    cfActiveDot.style.background = pkg.hex;
    cfActiveText.textContent = `${formatNumber(pkg.coins)} + ${formatNumber(pkg.bonusCoins || 0)} Bonus • ৳ ${formatNumber(pkg.priceBdt)}`;
    pkgSectionKicker.style.color = pkg.hex;
  }

  function buildOfferBtnMarkup(idx, selected) {
    const priceTxt = `৳ ${formatNumber(PACKAGES[idx].priceBdt)}`;
    return `<span class="offer-btn-left"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span>Order Now</span></span><span class="offer-btn-pill">${selected ? `${priceTxt} &rarr;` : '&rarr;'}</span>`;
  }

  function updateSelectedOfferUI(shouldFocus = false) {
    offerGrid.classList.add('has-focus');
    offerCardNodes.forEach((card, idx) => {
      const selected = idx === state.activeIndex;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
      const btn = card.querySelector('.offer-btn');
      if (btn) btn.innerHTML = buildOfferBtnMarkup(idx, selected);
      if (selected && shouldFocus) {
        card.focus?.({ preventScroll: true });
        card.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    });
    applyThemeShift(state.activeIndex);
  }

  function renderOfferGrid() {
    offerGrid.innerHTML = '';
    offerCardNodes = [];

    PACKAGES.forEach((pkg, idx) => {
      const card = document.createElement('div');
      card.className = 'offer-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', idx === state.activeIndex ? 'true' : 'false');
      card.style.setProperty('--card-hex', pkg.hex);
      card.style.setProperty('--card-rgb', pkg.rgb);
      card.style.setProperty('--card-gradient', pkg.gradient);

      const saveAmt = Math.max(0, (pkg.regularBdt || 0) - pkg.priceBdt);
      const bonusAmt = pkg.bonusCoins || 0;
      const totalCoins = pkg.coins + bonusAmt;
      const ribbonHtml =
        pkg.badge === 'POPULAR'
          ? '<span class="offer-ribbon">🔥 Popular</span>'
          : pkg.badge === 'BEST VALUE'
            ? '<span class="offer-ribbon">🔥 Best Selling</span>'
            : '';
      card.classList.toggle('has-ribbon', Boolean(ribbonHtml));

      card.innerHTML = `
        ${ribbonHtml}
        <div class="offer-thumb">
          <span class="offer-badge">${saveAmt}tk<small>DISCOUNT</small></span>
          <span class="offer-check" aria-hidden="true">&#10003;</span>
          <div class="offer-coin-icon">
            <div class="coin-inner-core">
              <img src="assets/tiktok-logo.png" alt="${pkg.coinsLabel}" class="coin-logo-img" />
            </div>
          </div>
        </div>
        <div class="offer-body">
          <div class="offer-title">${pkg.coinsLabel} <span class="offer-title-bonus">+${formatNumber(bonusAmt)} Bonus</span></div>
          <div class="offer-price-row">
            <span class="offer-price">৳ ${formatNumber(pkg.priceBdt)}</span>
            <del class="offer-old-price">৳ ${formatNumber(pkg.regularBdt)}</del>
          </div>
          <div class="offer-badges-row">
            <span class="offer-save-pill">Save ৳ ${formatNumber(saveAmt)}</span>
            <span class="offer-bonus-pill">Total: ${formatNumber(totalCoins)} Coins</span>
          </div>
          <button type="button" class="offer-btn">Order Now</button>
        </div>
      `;

      const openOfferBoard = () => {
        state.activeIndex = idx;
        updateSelectedOfferUI(true);
        soundEngine.playActionConfirm(idx);
        openCheckoutScreen();
      };

      card.addEventListener('click', () => {
        openOfferBoard();
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openOfferBoard();
        }
      });

      offerGrid.appendChild(card);
      offerCardNodes.push(card);
    });

    updateSelectedOfferUI(false);
  }

  function initUiControls() {
    const unlock = () => soundEngine.unlock();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });

    soundToggleBtn.addEventListener('click', () => {
      const next = !soundEngine.enabled;
      soundEngine.setEnabled(next);
      soundToggleBtn.classList.toggle('active', next);
      soundToggleLabel.textContent = next ? 'Audio On' : 'Muted';
      if (next) soundEngine.playActionConfirm(state.activeIndex);
    });
  }

  // ==================== CHECKOUT, PAYMENT PIN & RECEIPT ====================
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

  function getPayableBreakdown(pkg) {
    const regularPrice = pkg.regularBdt || pkg.priceBdt + 250;
    const discountBdt = state.voucherDiscountBdt > 0
      ? state.voucherDiscountBdt
      : Math.max(0, regularPrice - pkg.priceBdt);
    return {
      regularPrice,
      discountBdt,
      finalPrice: pkg.priceBdt,
      code: state.voucherCode || 'SSB-250OFF'
    };
  }

  function syncVoucherUI() {
    const active = state.voucherDiscountBdt > 0;
    if (voucherApplyBtn) {
      voucherApplyBtn.classList.toggle('active', active);
      voucherApplyBtn.textContent = active ? '✓ ৳২৫০ কার্ড চালু' : '৳২৫০ কার্ড চালু করুন';
    }
    if (voucherActiveBadge) voucherActiveBadge.classList.toggle('hidden', !active);
    voucherCards.forEach((vc) => {
      const idx = Number(vc.dataset.pkgIndex);
      vc.classList.toggle('is-claimed', active && idx === state.activeIndex);
    });
  }

  function refreshCheckoutTotals() {
    const pkg = PACKAGES[state.activeIndex];
    const calc = getPayableBreakdown(pkg);
    if (summaryRegularPrice) summaryRegularPrice.textContent = `৳ ${formatNumber(calc.regularPrice)}`;
    if (summaryVoucherCode) summaryVoucherCode.textContent = state.voucherDiscountBdt > 0 ? calc.code : '250 TK OFF';
    if (summaryDiscountVal) {
      summaryDiscountVal.textContent = `-৳ ${formatNumber(calc.discountBdt)} (${calc.code})`;
      summaryDiscountVal.style.color = '#4ADE80';
    }
    if (checkoutVoucherToggle) checkoutVoucherToggle.textContent = state.voucherDiscountBdt > 0 ? 'Applied ✓' : 'Apply ৳250';
    summaryPrice.textContent = `৳ ${formatNumber(calc.finalPrice)}`;
    instructionAmount.textContent = `৳ ${formatNumber(calc.finalPrice)}`;
  }

  function openCheckoutScreen() {
    const pkg = PACKAGES[state.activeIndex];
    const bonus = pkg.bonusCoins || 0;
    state.pendingOrderId = generateOrderId();

    summaryTierBadge.textContent = pkg.tier;
    summaryTierBadge.style.color = pkg.hex;
    summaryCoins.textContent = formatNumber(pkg.coins);
    if (summaryBonusCoins) summaryBonusCoins.textContent = `+${formatNumber(bonus)} Free (Total ${formatNumber(pkg.coins + bonus)})`;
    refreshCheckoutTotals();
    checkoutOrderId.textContent = state.pendingOrderId;
    checkoutOrderTag.textContent = state.pendingOrderId;
    checkoutError.classList.add('hidden');

    syncCheckoutProfileUI();
    switchScreen('checkout');
  }

  voucherCards.forEach((vc) => {
    vc.addEventListener('click', () => {
      const idx = Number(vc.dataset.pkgIndex);
      if (!Number.isNaN(idx) && PACKAGES[idx]) state.activeIndex = idx;
      state.voucherDiscountBdt = 250;
      state.voucherCode = 'SSB-250OFF';
      syncVoucherUI();
      updateSelectedOfferUI(false);
      soundEngine.playActionConfirm(state.activeIndex);
      showToast('৳250 Discount Card (SSB-250OFF) applied!');
      openCheckoutScreen();
    });
  });

  if (voucherApplyBtn) {
    voucherApplyBtn.addEventListener('click', () => {
      state.voucherDiscountBdt = 250;
      state.voucherCode = 'SSB-250OFF';
      syncVoucherUI();
      soundEngine.playActionConfirm(state.activeIndex);
      showToast('৳২৫০ ভাউচার কার্ড (SSB-250OFF) সব প্যাকেজে চালু আছে!');
    });
  }

  if (checkoutVoucherToggle) {
    checkoutVoucherToggle.addEventListener('click', () => {
      state.voucherDiscountBdt = 250;
      state.voucherCode = 'SSB-250OFF';
      syncVoucherUI();
      refreshCheckoutTotals();
      soundEngine.playActionConfirm(state.activeIndex);
      showToast('৳250 Discount Card (SSB-250OFF) active!');
    });
  }

  backToLandingBtn.addEventListener('click', () => switchScreen('landing'));
  if (checkoutCloseX) checkoutCloseX.addEventListener('click', () => switchScreen('landing'));
  screens.checkout.addEventListener('click', (e) => {
    if (e.target === screens.checkout) switchScreen('landing');
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !screens.checkout.classList.contains('hidden')) {
      switchScreen('landing');
    }
  });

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
      const calc = getPayableBreakdown(PACKAGES[state.activeIndex]);
      instructionBadge.textContent = method;
      instructionBadge.style.background = gw.color;
      instructionType.textContent = gw.type;
      merchantNumberEl.textContent = gw.number;
      instructionAmount.textContent = `৳ ${formatNumber(calc.finalPrice)}`;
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
    paymentPinInput.value = paymentPinInput.value.replace(/\D/g, '').slice(0, 6);
    checkoutError.classList.add('hidden');
  });

  fillDemoBtn.addEventListener('click', async () => {
    soundEngine.playActionConfirm(state.activeIndex);
    checkoutError.classList.add('hidden');
    if (!state.selectedMethod) {
      const firstBtn = document.querySelector('.pay-card[data-method="bKash"]');
      if (firstBtn) firstBtn.click();
    }
    paymentPinInput.value = '344';

    if (!state.profile) {
      await lookupTikTokClient('@tiktok');
      syncCheckoutProfileUI();
    }
    showToast('Demo payment PIN filled!');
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

    const cleanPin = paymentPinInput.value.replace(/\D/g, '').trim();
    if (!/^\d{3,6}$/.test(cleanPin)) {
      checkoutError.textContent = 'Please enter your 3 to 6 digit Payment PIN / Last 3 Digits.';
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
    const calc = getPayableBreakdown(pkg);
    const prof = state.profile;
    const method = state.selectedMethod;

    const order = {
      id: Date.now(),
      txn_id: state.pendingOrderId,
      tiktok_username: prof.username,
      display_name: prof.display_name,
      avatar_url: prof.avatar_url,
      package_coins: pkg.coins,
      bonus_coins: pkg.bonusCoins || 0,
      total_coins: pkg.coins + (pkg.bonusCoins || 0),
      price_bdt: calc.finalPrice,
      discount_code: calc.code,
      discount_bdt: calc.discountBdt,
      payment_method: method,
      pin_last3: paymentPinInput.value.replace(/\D/g, '').slice(0, 6),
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

  function formatOrderCoinsLabel(order) {
    const base = Number(order.package_coins || 0);
    const bonus = Number(order.bonus_coins || 0);
    return bonus > 0
      ? `${formatNumber(base)} + ${formatNumber(bonus)} Bonus (${formatNumber(base + bonus)} Coins)`
      : `${formatNumber(base)} Coins`;
  }

  function renderReceipt(order) {
    const fb = buildAvatarDataUri(order.display_name, order.tiktok_username);
    receiptAvatar.onerror = () => { receiptAvatar.src = fb; };
    receiptAvatar.src = order.avatar_url || fb;
    receiptAccount.textContent = order.display_name;
    receiptHandle.textContent = `@${order.tiktok_username}`;
    receiptPackage.textContent = formatOrderCoinsLabel(order);
    receiptPrice.textContent = order.discount_bdt > 0
      ? `৳ ${formatNumber(order.price_bdt)} (৳${formatNumber(order.discount_bdt)} Off)`
      : `৳ ${formatNumber(order.price_bdt)}`;
    receiptPayment.textContent = `${order.payment_method} (PIN: ${order.pin_last3 || '--'})`;
    receiptOrderId.textContent = order.txn_id;
    receiptTimestamp.textContent = formatBdTime(order.created_at);
  }

  addPackBtn.addEventListener('click', () => {
    soundEngine.playActionConfirm(state.activeIndex);
    state.selectedMethod = null;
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

    ctx.fillStyle = '#08090E';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (tiktokLogoImg.complete && tiktokLogoImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(122, 34, 38, 38, 10);
      ctx.clip();
      ctx.drawImage(tiktokLogoImg, 122, 34, 38, 38);
      ctx.restore();
    }

    ctx.fillStyle = '#4ADE80';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFFICIAL RECEIPT — SOCIAL SHOP BD', 402, 62);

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
      ['Package:', formatOrderCoinsLabel(order)],
      ['Price:', order.discount_bdt > 0 ? `BDT ${formatNumber(order.price_bdt)} (-${formatNumber(order.discount_bdt)} TK Card)` : `BDT ${formatNumber(order.price_bdt)}`],
      ['Payment:', `${order.payment_method} (PIN: ${order.pin_last3 || '--'})`],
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
      historyListEl.innerHTML = '<div style="padding:24px;text-align:center;color:#AEB5C6;font-size:0.84rem;">No recent orders yet.</div>';
      return;
    }

    historyListEl.innerHTML = orders
      .map(
        (o) => `
      <div class="history-item">
        <div>
          <div style="font-family:var(--font-mono);font-weight:700;color:#FFE066;">${escHtml(o.txn_id)}</div>
          <div style="font-weight:700;margin-top:2px;color:#FFFFFF;">@${escHtml(o.tiktok_username)} &bull; ${escHtml(formatOrderCoinsLabel(o))}</div>
          <div style="font-size:0.72rem;color:#AEB5C6;">${escHtml(o.payment_method)} &bull; ${escHtml(formatBdTime(o.created_at))}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700;color:#4ADE80;">৳ ${formatNumber(o.price_bdt)}</div>
          <div style="font-size:0.68rem;color:#FFE066;font-family:var(--font-mono);font-weight:700;">PIN: ${escHtml(o.pin_last3 || '--')} &bull; ${escHtml(o.status || 'DISPATCHED')}</div>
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
    renderOfferGrid();
    syncVoucherUI();
    initUiControls();
    updateHistoryCount();
  }

  init();
})();
