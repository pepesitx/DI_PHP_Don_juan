/* ============================================================
   TRAGAPERRAS 777 — LÓGICA, ANIMACIONES, SONIDO Y EFECTOS
   ============================================================ */

(() => {
    "use strict";

    // ---------------------------------------------------------
    // 1. CONFIGURACIÓN DE SÍMBOLOS, PROBABILIDADES Y PREMIOS
    // ---------------------------------------------------------
    const BET_LEVELS = [1, 2, 5, 10, 25, 50];
    const INITIAL_BALANCE = 100;
    const INITIAL_JACKPOT = 500;
    const STORAGE_KEY = "tragaperras_ej3_v1";

    const SYMBOLS = [
        {
            id: "siete",
            name: "Siete 777",
            weight: 6,
            tripleMult: 100,
            pairMult: 5,
            highTier: true,
            isJackpot: true
        },
        {
            id: "diamante",
            name: "Diamante",
            weight: 8,
            tripleMult: 40,
            pairMult: 3,
            highTier: true,
            isJackpot: false
        },
        {
            id: "campana",
            name: "Campana",
            weight: 11,
            tripleMult: 25,
            pairMult: 3,
            highTier: true,
            isJackpot: false
        },
        {
            id: "sandia",
            name: "Sandía",
            weight: 14,
            tripleMult: 15,
            pairMult: 1,
            highTier: false,
            isJackpot: false
        },
        {
            id: "uvas",
            name: "Uvas",
            weight: 17,
            tripleMult: 12,
            pairMult: 1,
            highTier: false,
            isJackpot: false
        },
        {
            id: "limon",
            name: "Limón",
            weight: 20,
            tripleMult: 8,
            pairMult: 1,
            highTier: false,
            isJackpot: false
        },
        {
            id: "cereza",
            name: "Cerezas",
            weight: 24,
            tripleMult: 6,
            pairMult: 2,
            highTier: false,
            isJackpot: false
        }
    ];

    const TOTAL_WEIGHT = SYMBOLS.reduce((acc, s) => acc + s.weight, 0);
    const SYMBOL_MAP = Object.fromEntries(SYMBOLS.map((s) => [s.id, s]));

    // Definiciones compartidas de gradientes SVG (inyectadas una sola vez)
    const SHARED_SVG_DEFS = `
        <svg id="slot-svg-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
            <defs>
                <linearGradient id="sg-seven-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#ff6b8b"/>
                    <stop offset="48%" stop-color="#df1038"/>
                    <stop offset="100%" stop-color="#87041f"/>
                </linearGradient>
                <linearGradient id="sg-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#fff4b8"/>
                    <stop offset="50%" stop-color="#f4b938"/>
                    <stop offset="100%" stop-color="#a86407"/>
                </linearGradient>
                <linearGradient id="sg-diamond-top" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#e8ffff"/>
                    <stop offset="55%" stop-color="#53dbff"/>
                    <stop offset="100%" stop-color="#1584d6"/>
                </linearGradient>
                <linearGradient id="sg-diamond-bot" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#3bc9ff"/>
                    <stop offset="100%" stop-color="#0b4ea8"/>
                </linearGradient>
                <linearGradient id="sg-bell" x1="15%" y1="0%" x2="85%" y2="100%">
                    <stop offset="0%" stop-color="#fff6bd"/>
                    <stop offset="45%" stop-color="#f5be36"/>
                    <stop offset="100%" stop-color="#9e5a06"/>
                </linearGradient>
                <linearGradient id="sg-cherry" x1="25%" y1="15%" x2="80%" y2="90%">
                    <stop offset="0%" stop-color="#ff5e7e"/>
                    <stop offset="50%" stop-color="#d40e34"/>
                    <stop offset="100%" stop-color="#7a041a"/>
                </linearGradient>
                <linearGradient id="sg-lemon" x1="20%" y1="10%" x2="85%" y2="90%">
                    <stop offset="0%" stop-color="#fff9a6"/>
                    <stop offset="55%" stop-color="#ffd22e"/>
                    <stop offset="100%" stop-color="#d99407"/>
                </linearGradient>
                <linearGradient id="sg-grape" x1="25%" y1="15%" x2="85%" y2="85%">
                    <stop offset="0%" stop-color="#c97aff"/>
                    <stop offset="55%" stop-color="#7d2ae8"/>
                    <stop offset="100%" stop-color="#420f8a"/>
                </linearGradient>
                <linearGradient id="sg-melon" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#ff5e78"/>
                    <stop offset="100%" stop-color="#d81b44"/>
                </linearGradient>
            </defs>
        </svg>
    `;

    const SYMBOL_SVGS = {
        siete: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Siete">
                <path d="M12 10 H52 V21 L31 55 H17 L37 22 H12 Z"
                      fill="url(#sg-seven-fill)" stroke="url(#sg-gold)" stroke-width="4" stroke-linejoin="round"/>
                <path d="M16 14 H48 V17 H16 Z" fill="rgba(255,255,255,0.45)"/>
                <circle cx="48" cy="14" r="3" fill="#fff7cc"/>
            </svg>
        `,
        diamante: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Diamante">
                <polygon points="18,12 46,12 58,26 32,56 6,26"
                         fill="url(#sg-diamond-bot)" stroke="#0d4e96" stroke-width="2.5" stroke-linejoin="round"/>
                <polygon points="18,12 46,12 58,26 6,26" fill="url(#sg-diamond-top)"/>
                <polygon points="24,12 40,12 44,26 20,26" fill="rgba(255,255,255,0.42)"/>
                <polygon points="20,26 44,26 32,56" fill="rgba(255,255,255,0.18)"/>
                <path d="M18 12 L20 26 L32 56 L44 26 L46 12" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="1.6"/>
            </svg>
        `,
        campana: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Campana">
                <circle cx="32" cy="11" r="4.5" fill="url(#sg-gold)" stroke="#7a4804" stroke-width="2"/>
                <circle cx="32" cy="52" r="6" fill="#c97d10" stroke="#6b3e02" stroke-width="2"/>
                <path d="M32 14 C20 14 15 24 14 36 L9 46 H55 L50 36 C49 24 44 14 32 14 Z"
                      fill="url(#sg-bell)" stroke="#7a4804" stroke-width="2.6" stroke-linejoin="round"/>
                <path d="M23 22 C20 26 19 32 18 39" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3" stroke-linecap="round"/>
                <rect x="11" y="44" width="42" height="5" rx="2.5" fill="url(#sg-gold)" stroke="#7a4804" stroke-width="2"/>
            </svg>
        `,
        sandia: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Sandía">
                <path d="M8 22 C10 43 22 54 32 54 C42 54 54 43 56 22 Z"
                      fill="#188c42" stroke="#0d5426" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M12 23 C14 40 24 49 32 49 C40 49 50 40 52 23 Z" fill="#e9ffdb"/>
                <path d="M14 23 C16 38 25 46 32 46 C39 46 48 38 50 23 Z" fill="url(#sg-melon)"/>
                <ellipse cx="24" cy="31" rx="2" ry="3.2" fill="#2b1218" transform="rotate(-15 24 31)"/>
                <ellipse cx="32" cy="35" rx="2" ry="3.2" fill="#2b1218"/>
                <ellipse cx="40" cy="31" rx="2" ry="3.2" fill="#2b1218" transform="rotate(15 40 31)"/>
                <ellipse cx="29" cy="27" rx="1.7" ry="2.6" fill="#2b1218"/>
                <ellipse cx="36" cy="27" rx="1.7" ry="2.6" fill="#2b1218"/>
            </svg>
        `,
        uvas: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Uvas">
                <path d="M32 10 C32 10 38 6 44 10 C42 15 36 17 32 15 Z" fill="#2eb85c" stroke="#166b32" stroke-width="1.8"/>
                <path d="M32 18 V9" stroke="#5c3b18" stroke-width="3" stroke-linecap="round"/>
                <g stroke="#360b70" stroke-width="1.8">
                    <circle cx="22" cy="24" r="7.5" fill="url(#sg-grape)"/>
                    <circle cx="32" cy="24" r="7.5" fill="url(#sg-grape)"/>
                    <circle cx="42" cy="24" r="7.5" fill="url(#sg-grape)"/>
                    <circle cx="26" cy="34" r="7.5" fill="url(#sg-grape)"/>
                    <circle cx="38" cy="34" r="7.5" fill="url(#sg-grape)"/>
                    <circle cx="32" cy="44" r="7.5" fill="url(#sg-grape)"/>
                </g>
                <g fill="rgba(255,255,255,0.45)">
                    <circle cx="20" cy="21" r="2"/>
                    <circle cx="30" cy="21" r="2"/>
                    <circle cx="40" cy="21" r="2"/>
                    <circle cx="24" cy="31" r="2"/>
                    <circle cx="36" cy="31" r="2"/>
                    <circle cx="30" cy="41" r="2"/>
                </g>
            </svg>
        `,
        limon: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Limón">
                <path d="M10 34 C12 20 24 14 38 15 C46 15 53 20 55 28 C57 38 48 49 34 50 C20 51 9 44 10 34 Z"
                      fill="url(#sg-lemon)" stroke="#9e6c04" stroke-width="2.6"/>
                <circle cx="10" cy="34" r="3.4" fill="#f7c41f" stroke="#9e6c04" stroke-width="2"/>
                <circle cx="54" cy="28" r="3.4" fill="#f7c41f" stroke="#9e6c04" stroke-width="2"/>
                <path d="M35 15 C37 9 45 7 50 11 C47 16 40 18 35 15 Z" fill="#2ec25f" stroke="#156b32" stroke-width="1.8"/>
                <path d="M21 25 C27 21 36 20 43 23" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="3" stroke-linecap="round"/>
            </svg>
        `,
        cereza: `
            <svg viewBox="0 0 64 64" class="symbol-svg" role="img" aria-label="Cerezas">
                <path d="M22 36 C24 22 31 15 39 11 C38 19 42 26 44 35"
                      fill="none" stroke="#2c8c3c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M39 11 C46 9 52 13 54 18 C47 20 42 17 39 11 Z" fill="#34c759" stroke="#1b6e30" stroke-width="1.8"/>
                <circle cx="21" cy="43" r="11.5" fill="url(#sg-cherry)" stroke="#6e0317" stroke-width="2.4"/>
                <circle cx="43" cy="45" r="11.5" fill="url(#sg-cherry)" stroke="#6e0317" stroke-width="2.4"/>
                <ellipse cx="17" cy="39" rx="3.2" ry="2.2" fill="rgba(255,255,255,0.58)" transform="rotate(-30 17 39)"/>
                <ellipse cx="39" cy="41" rx="3.2" ry="2.2" fill="rgba(255,255,255,0.58)" transform="rotate(-30 39 41)"/>
            </svg>
        `
    };

    // ---------------------------------------------------------
    // 2. MOTOR DE SONIDO (WEB AUDIO API SIN ARCHIVOS EXTERNOS)
    // ---------------------------------------------------------
    class SoundEngine {
        constructor() {
            this.ctx = null;
            this.enabled = true;
        }

        ensureContext() {
            if (!this.enabled) return null;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            if (!this.ctx) {
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === "suspended") {
                this.ctx.resume().catch(() => {});
            }
            return this.ctx;
        }

        playTone({ freq, endFreq, type = "sine", duration = 0.12, gain = 0.12, delay = 0 }) {
            const ctx = this.ensureContext();
            if (!ctx) return;

            const start = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const vol = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, start);
            if (endFreq) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
            }

            vol.gain.setValueAtTime(0.0001, start);
            vol.gain.linearRampToValueAtTime(gain, start + 0.012);
            vol.gain.exponentialRampToValueAtTime(0.0001, start + duration);

            osc.connect(vol);
            vol.connect(ctx.destination);

            osc.start(start);
            osc.stop(start + duration + 0.02);
        }

        playClick() {
            this.playTone({ freq: 580, endFreq: 420, type: "triangle", duration: 0.055, gain: 0.08 });
        }

        playLever() {
            this.playTone({ freq: 240, endFreq: 115, type: "sawtooth", duration: 0.14, gain: 0.07 });
            this.playTone({ freq: 420, endFreq: 680, type: "triangle", duration: 0.09, gain: 0.07, delay: 0.09 });
        }

        playReelStop(index, highlight = false) {
            const base = 155 + index * 24;
            this.playTone({ freq: base, endFreq: 68, type: "triangle", duration: 0.11, gain: 0.16 });
            if (highlight) {
                this.playTone({ freq: 660 + index * 140, endFreq: 880 + index * 140, type: "sine", duration: 0.18, gain: 0.1, delay: 0.02 });
            }
        }

        playSuspense() {
            this.playTone({ freq: 380, endFreq: 860, type: "sine", duration: 0.72, gain: 0.075 });
            this.playTone({ freq: 570, endFreq: 1290, type: "triangle", duration: 0.72, gain: 0.04, delay: 0.05 });
        }

        playWin(isTriple) {
            const notes = isTriple
                ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
                : [523.25, 659.25, 783.99];
            notes.forEach((freq, i) => {
                this.playTone({
                    freq,
                    type: isTriple ? "triangle" : "sine",
                    duration: isTriple ? 0.28 : 0.18,
                    gain: 0.12,
                    delay: i * 0.085
                });
            });
        }

        playJackpot() {
            const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5, 1567.98];
            fanfare.forEach((freq, i) => {
                this.playTone({
                    freq,
                    type: "triangle",
                    duration: 0.34,
                    gain: 0.14,
                    delay: i * 0.095
                });
                this.playTone({
                    freq: freq / 2,
                    type: "sine",
                    duration: 0.34,
                    gain: 0.07,
                    delay: i * 0.095
                });
            });
        }

        playRefill() {
            this.playTone({ freq: 987.77, type: "sine", duration: 0.12, gain: 0.1 });
            this.playTone({ freq: 1318.5, type: "sine", duration: 0.22, gain: 0.11, delay: 0.09 });
        }

        playError() {
            this.playTone({ freq: 210, endFreq: 140, type: "sawtooth", duration: 0.18, gain: 0.08 });
        }
    }

    // ---------------------------------------------------------
    // 3. MOTOR DE PARTÍCULAS (MONEDAS DORADAS Y DESTELLOS)
    // ---------------------------------------------------------
    class FxEngine {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext("2d");
            this.particles = [];
            this.rafId = null;
            this.resize();
            window.addEventListener("resize", () => this.resize());
        }

        resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.canvas.width = Math.floor(this.width * dpr);
            this.canvas.height = Math.floor(this.height * dpr);
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        burst({ count = 42, originX = this.width / 2, originY = this.height * 0.42, intense = false } = {}) {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + (Math.random() - 0.5) * (intense ? 2.4 : 1.7);
                const speed = (intense ? 7 : 5) + Math.random() * (intense ? 11 : 7);
                this.particles.push({
                    x: originX + (Math.random() - 0.5) * 120,
                    y: originY + (Math.random() - 0.5) * 30,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - (intense ? 3 : 1.5),
                    gravity: 0.28 + Math.random() * 0.12,
                    size: 7 + Math.random() * 7,
                    spin: Math.random() * Math.PI * 2,
                    spinSpeed: (Math.random() - 0.5) * 0.25,
                    kind: Math.random() < 0.72 ? "coin" : "spark",
                    color: Math.random() < 0.5 ? "#ffdf66" : "#ff5a87",
                    life: 1,
                    decay: 0.008 + Math.random() * 0.007
                });
            }

            if (!this.rafId) {
                this.loop();
            }
        }

        loop() {
            const ctx = this.ctx;
            ctx.clearRect(0, 0, this.width, this.height);

            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.vy += p.gravity;
                p.x += p.vx;
                p.y += p.vy;
                p.spin += p.spinSpeed;
                p.life -= p.decay;

                if (p.life <= 0 || p.y > this.height + 40) {
                    this.particles.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.globalAlpha = Math.min(1, p.life * 1.4);
                ctx.translate(p.x, p.y);

                if (p.kind === "coin") {
                    const scaleX = Math.max(0.22, Math.abs(Math.cos(p.spin)));
                    ctx.scale(scaleX, 1);
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                    ctx.fillStyle = "#f4be41";
                    ctx.fill();
                    ctx.lineWidth = 2;
                    ctx.strokeStyle = "#fff1a8";
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2);
                    ctx.strokeStyle = "#b57409";
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                } else {
                    ctx.rotate(p.spin);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.size * 0.45, -p.size * 0.45, p.size * 0.9, p.size * 0.9);
                }

                ctx.restore();
            }

            if (this.particles.length > 0) {
                this.rafId = requestAnimationFrame(() => this.loop());
            } else {
                this.rafId = null;
            }
        }
    }

    // ---------------------------------------------------------
    // 4. ESTADO DEL JUEGO Y REFERENCIAS DOM
    // ---------------------------------------------------------
    const dom = {
        cabinet: document.getElementById("cabinet"),
        balance: document.getElementById("balance-display"),
        bet: document.getElementById("bet-display"),
        win: document.getElementById("win-display"),
        jackpot: document.getElementById("jackpot-value"),
        status: document.getElementById("status-banner"),
        paylineBeam: document.getElementById("payline-beam"),
        reels: [
            document.getElementById("reel-0"),
            document.getElementById("reel-1"),
            document.getElementById("reel-2")
        ],
        btnSpin: document.getElementById("btn-spin"),
        btnBetDown: document.getElementById("btn-bet-down"),
        btnBetUp: document.getElementById("btn-bet-up"),
        btnBetMax: document.getElementById("btn-bet-max"),
        btnAuto: document.getElementById("btn-auto"),
        btnRefill: document.getElementById("btn-refill"),
        btnSound: document.getElementById("btn-sound"),
        btnTurbo: document.getElementById("btn-turbo"),
        btnReset: document.getElementById("btn-reset"),
        lever: document.getElementById("lever-btn"),
        paytableList: document.getElementById("paytable-list"),
        historyList: document.getElementById("history-list"),
        statWins: document.getElementById("stat-wins"),
        statBest: document.getElementById("stat-best"),
        statStreak: document.getElementById("stat-streak"),
        streakBadge: document.getElementById("streak-badge"),
        fxCanvas: document.getElementById("fx-canvas")
    };

    const sound = new SoundEngine();
    const fx = new FxEngine(dom.fxCanvas);

    const state = {
        balance: INITIAL_BALANCE,
        betIndex: 2, // 5 CR por defecto
        jackpot: INITIAL_JACKPOT,
        lastWin: 0,
        isSpinning: false,
        autoSpin: false,
        turbo: false,
        soundEnabled: true,
        autoTimer: null,
        reelVisible: [],
        history: [],
        stats: {
            spins: 0,
            wins: 0,
            bestWin: 0,
            streak: 0
        }
    };

    // ---------------------------------------------------------
    // 5. UTILIDADES DE PERSISTENCIA Y AZAR PONDERADO
    // ---------------------------------------------------------
    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const saved = JSON.parse(raw);
            if (typeof saved.balance === "number" && saved.balance >= 0) {
                state.balance = Math.floor(saved.balance);
            }
            if (typeof saved.betIndex === "number" && saved.betIndex >= 0 && saved.betIndex < BET_LEVELS.length) {
                state.betIndex = saved.betIndex;
            }
            if (typeof saved.jackpot === "number" && saved.jackpot >= INITIAL_JACKPOT) {
                state.jackpot = Math.floor(saved.jackpot);
            }
            if (typeof saved.soundEnabled === "boolean") {
                state.soundEnabled = saved.soundEnabled;
            }
            if (saved.stats && typeof saved.stats === "object") {
                state.stats.spins = Number(saved.stats.spins) || 0;
                state.stats.wins = Number(saved.stats.wins) || 0;
                state.stats.bestWin = Number(saved.stats.bestWin) || 0;
                state.stats.streak = Number(saved.stats.streak) || 0;
            }
        } catch {
            // Si localStorage no está disponible, continuamos con los valores por defecto
        }
    }

    function saveState() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    balance: state.balance,
                    betIndex: state.betIndex,
                    jackpot: state.jackpot,
                    soundEnabled: state.soundEnabled,
                    stats: state.stats
                })
            );
        } catch {
            // Ignorar errores de almacenamiento en modos privados
        }
    }

    function getCurrentBet() {
        return BET_LEVELS[state.betIndex];
    }

    function pickWeightedSymbol() {
        let roll = Math.random() * TOTAL_WEIGHT;
        for (const sym of SYMBOLS) {
            roll -= sym.weight;
            if (roll <= 0) return sym;
        }
        return SYMBOLS[SYMBOLS.length - 1];
    }

    function pickRandomVisualSymbol() {
        return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    }

    // ---------------------------------------------------------
    // 6. RENDERIZADO DE UI, MARQUESINA, TABLA E HISTORIAL
    // ---------------------------------------------------------
    function injectSharedSvgDefs() {
        document.body.insertAdjacentHTML("afterbegin", SHARED_SVG_DEFS);
    }

    function buildMarqueeBulbs() {
        document.querySelectorAll(".marquee-bulbs").forEach((container) => {
            const count = Number(container.dataset.bulbs) || 12;
            const frag = document.createDocumentFragment();
            for (let i = 0; i < count; i++) {
                const bulb = document.createElement("span");
                bulb.className = "bulb";
                frag.appendChild(bulb);
            }
            container.replaceChildren(frag);
        });
    }

    function createSymbolCell(symbol) {
        const cell = document.createElement("div");
        cell.className = "symbol-cell";
        cell.dataset.symbolId = symbol.id;
        cell.innerHTML = SYMBOL_SVGS[symbol.id];
        return cell;
    }

    function initReels() {
        const initialCenters = [SYMBOL_MAP.siete, SYMBOL_MAP.siete, SYMBOL_MAP.siete];
        state.reelVisible = initialCenters.map((centerSym, index) => {
            const topSym = pickRandomVisualSymbol();
            const botSym = pickRandomVisualSymbol();
            const triplet = [topSym, centerSym, botSym];

            const strip = dom.reels[index].querySelector(".reel-strip");
            strip.innerHTML = "";
            triplet.forEach((sym) => strip.appendChild(createSymbolCell(sym)));
            strip.style.transition = "none";
            strip.style.transform = "translateY(0)";

            return triplet;
        });
    }

    function renderPaytable(activeSymbolId = null) {
        const bet = getCurrentBet();
        const frag = document.createDocumentFragment();

        SYMBOLS.forEach((sym) => {
            const li = document.createElement("li");
            li.className = "paytable-row";
            if (sym.id === activeSymbolId) {
                li.classList.add("paytable-row--active");
            }
            li.dataset.symbolId = sym.id;

            const iconHtml = SYMBOL_SVGS[sym.id];
            const payout = bet * sym.tripleMult;

            li.innerHTML = `
                <div class="paytable-combo">
                    <span class="paytable-icons" aria-hidden="true">${iconHtml}${iconHtml}${iconHtml}</span>
                    <span class="paytable-name">${sym.name}</span>
                </div>
                <div class="paytable-payout">
                    ×${sym.tripleMult} (${payout} CR)
                    ${sym.isJackpot ? `<small>+ BOTE (${state.jackpot} CR)</small>` : ""}
                </div>
            `;
            frag.appendChild(li);
        });

        dom.paytableList.replaceChildren(frag);
    }

    function renderHistory() {
        if (state.history.length === 0) {
            dom.historyList.innerHTML = `<li class="history-empty">Aún no has realizado ninguna tirada.</li>`;
            return;
        }

        const frag = document.createDocumentFragment();
        state.history.forEach((entry) => {
            const li = document.createElement("li");
            li.className = "history-item";
            if (entry.type === "jackpot") {
                li.classList.add("history-item--jackpot");
            } else if (entry.payout > 0) {
                li.classList.add("history-item--win");
            }

            const icons = entry.symbols.map((id) => SYMBOL_SVGS[id]).join("");
            const deltaText = entry.payout > 0 ? `+${entry.payout} CR` : `-${entry.bet} CR`;
            const deltaClass = entry.payout > 0 ? "history-delta--pos" : "history-delta--neg";

            li.innerHTML = `
                <div class="history-reels">
                    ${icons}
                    <span class="history-desc">${entry.label}</span>
                </div>
                <span class="history-delta ${deltaClass}">${deltaText}</span>
            `;
            frag.appendChild(li);
        });

        dom.historyList.replaceChildren(frag);
    }

    function setStatus(message, variant = "default") {
        dom.status.textContent = message;
        dom.status.className = "status-banner";
        if (variant !== "default") {
            dom.status.classList.add(`status-banner--${variant}`);
        }
    }

    function animateCounter(el, fromVal, toVal, duration = 420) {
        if (fromVal === toVal) {
            el.textContent = String(toVal);
            return;
        }
        el.textContent = String(fromVal);
        const start = performance.now();
        el.classList.add("hud-value--pop");

        function step(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(fromVal + (toVal - fromVal) * eased);
            el.textContent = String(current);
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = String(toVal);
                setTimeout(() => el.classList.remove("hud-value--pop"), 120);
            }
        }

        requestAnimationFrame(step);
    }

    function updateUI(activePaytableId = null) {
        const bet = getCurrentBet();
        dom.balance.textContent = String(state.balance);
        dom.bet.textContent = String(bet);
        dom.win.textContent = String(state.lastWin);
        dom.jackpot.textContent = String(state.jackpot);

        dom.statWins.textContent = String(state.stats.wins);
        dom.statBest.textContent = `${state.stats.bestWin} CR`;
        dom.statStreak.textContent = String(state.stats.streak);
        dom.streakBadge.textContent = `${state.stats.spins} ${state.stats.spins === 1 ? "tirada" : "tiradas"}`;

        const canAfford = state.balance >= bet;
        dom.btnSpin.disabled = state.isSpinning || !canAfford;
        dom.lever.disabled = state.isSpinning || !canAfford;
        dom.btnBetDown.disabled = state.isSpinning || state.betIndex === 0;
        dom.btnBetUp.disabled = state.isSpinning || state.betIndex === BET_LEVELS.length - 1;
        dom.btnBetMax.disabled = state.isSpinning || state.betIndex === BET_LEVELS.length - 1;
        dom.btnReset.disabled = state.isSpinning;

        dom.btnAuto.setAttribute("aria-pressed", String(state.autoSpin));
        dom.btnAuto.textContent = state.autoSpin ? "PARAR" : "AUTO";

        dom.btnTurbo.setAttribute("aria-pressed", String(state.turbo));
        dom.btnSound.setAttribute("aria-pressed", String(state.soundEnabled));
        dom.btnSound.querySelector(".icon-btn__symbol").textContent = state.soundEnabled ? "🔊" : "🔇";

        // Destacar botón de recarga si el jugador se queda sin saldo mínimo
        const needsRefill = state.balance < BET_LEVELS[0];
        dom.btnRefill.classList.toggle("ctrl-btn--pulse", needsRefill);

        renderPaytable(activePaytableId);
    }

    // ---------------------------------------------------------
    // 7. EVALUACIÓN DE RESULTADOS Y ANIMACIÓN DE RODILLOS
    // ---------------------------------------------------------
    function evaluateSpin(resultSymbols, bet, jackpot) {
        const [a, b, c] = resultSymbols;

        // 3 símbolos iguales
        if (a.id === b.id && b.id === c.id) {
            if (a.isJackpot) {
                const payout = bet * a.tripleMult + jackpot;
                return {
                    type: "jackpot",
                    payout,
                    winningReels: [0, 1, 2],
                    matchedSymbol: a,
                    label: `¡JACKPOT 777! (+${jackpot} bote)`
                };
            }
            const payout = bet * a.tripleMult;
            return {
                type: "triple",
                payout,
                winningReels: [0, 1, 2],
                matchedSymbol: a,
                label: `Triple ${a.name} (×${a.tripleMult})`
            };
        }

        // Pareja (2 símbolos iguales en la línea central)
        let pairSym = null;
        let pairIndices = [];

        if (a.id === b.id) {
            pairSym = a;
            pairIndices = [0, 1];
        } else if (b.id === c.id) {
            pairSym = b;
            pairIndices = [1, 2];
        } else if (a.id === c.id) {
            pairSym = a;
            pairIndices = [0, 2];
        }

        if (pairSym) {
            const payout = bet * pairSym.pairMult;
            return {
                type: "pair",
                payout,
                winningReels: pairIndices,
                matchedSymbol: pairSym,
                label: `Pareja de ${pairSym.name} (×${pairSym.pairMult})`
            };
        }

        return {
            type: "none",
            payout: 0,
            winningReels: [],
            matchedSymbol: null,
            label: "Sin premio"
        };
    }

    function clearWinHighlights() {
        dom.cabinet.classList.remove("cabinet--win", "cabinet--jackpot");
        dom.paylineBeam.classList.remove("payline-beam--active");
        dom.reels.forEach((reelEl) => {
            reelEl.classList.remove("reel--suspense");
            reelEl.querySelectorAll(".symbol-cell").forEach((cell) => {
                cell.classList.remove("symbol-cell--win", "symbol-cell--dim");
            });
        });
    }

    function spinSingleReel(reelIndex, targetCenterSym, durationMs, extraSteps, highlightStop) {
        return new Promise((resolve) => {
            const reelEl = dom.reels[reelIndex];
            const stripEl = reelEl.querySelector(".reel-strip");
            const prevTriplet = state.reelVisible[reelIndex];

            const newTop = pickRandomVisualSymbol();
            const newBottom = pickRandomVisualSymbol();
            const newTriplet = [newTop, targetCenterSym, newBottom];

            // Construimos la tira: arriba el destino final [0,1,2], abajo los símbolos actuales
            const stripSymbols = [newTop, targetCenterSym, newBottom];
            for (let i = 3; i < extraSteps; i++) {
                stripSymbols.push(pickRandomVisualSymbol());
            }
            stripSymbols.push(prevTriplet[0], prevTriplet[1], prevTriplet[2]);

            const frag = document.createDocumentFragment();
            stripSymbols.forEach((sym) => frag.appendChild(createSymbolCell(sym)));
            stripEl.replaceChildren(frag);

            // Posicionamos instantáneamente en los 3 símbolos anteriores (continuidad exacta)
            stripEl.style.transition = "none";
            stripEl.style.transform = `translateY(calc(-${extraSteps} * var(--symbol-h)))`;

            // Forzamos reflow para que el navegador registre la posición inicial
            void stripEl.offsetHeight;

            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const actualDuration = reducedMotion ? 160 : durationMs;
            const easing = reducedMotion ? "ease-out" : "cubic-bezier(0.14, 0.86, 0.24, 1.035)";

            reelEl.classList.add("reel--spinning");
            stripEl.style.transition = `transform ${actualDuration}ms ${easing}`;
            stripEl.style.transform = "translateY(0)";

            const blurTimer = setTimeout(() => {
                reelEl.classList.remove("reel--spinning");
            }, Math.max(80, actualDuration * 0.82));

            let settled = false;
            const finish = () => {
                if (settled) return;
                settled = true;
                clearTimeout(blurTimer);
                clearTimeout(safetyTimer);
                stripEl.removeEventListener("transitionend", onTransitionEnd);

                reelEl.classList.remove("reel--spinning", "reel--suspense");
                sound.playReelStop(reelIndex, highlightStop);

                // Limpiamos la tira dejando únicamente las 3 celdas visibles finales
                const finalFrag = document.createDocumentFragment();
                newTriplet.forEach((sym) => finalFrag.appendChild(createSymbolCell(sym)));
                stripEl.style.transition = "none";
                stripEl.style.transform = "translateY(0)";
                stripEl.replaceChildren(finalFrag);

                state.reelVisible[reelIndex] = newTriplet;
                resolve();
            };

            const onTransitionEnd = (event) => {
                if (event.target === stripEl && event.propertyName === "transform") {
                    finish();
                }
            };

            stripEl.addEventListener("transitionend", onTransitionEnd);
            const safetyTimer = setTimeout(finish, actualDuration + 180);
        });
    }

    function triggerLeverAnimation() {
        dom.lever.classList.remove("lever--pulled");
        void dom.lever.offsetWidth;
        dom.lever.classList.add("lever--pulled");
        setTimeout(() => dom.lever.classList.remove("lever--pulled"), 380);
    }

    // ---------------------------------------------------------
    // 8. FLUJO PRINCIPAL DE TIRADA
    // ---------------------------------------------------------
    async function spin() {
        if (state.isSpinning) return;

        const bet = getCurrentBet();
        if (state.balance < bet) {
            sound.playError();
            stopAutoSpin();
            setStatus("Saldo insuficiente para esta apuesta. Bájala o pulsa +100 CR.", "warn");
            updateUI();
            return;
        }

        clearTimeout(state.autoTimer);
        clearWinHighlights();

        state.isSpinning = true;
        state.lastWin = 0;
        const previousBalance = state.balance;
        state.balance -= bet;
        state.stats.spins += 1;

        // El bote progresivo crece con cada tirada
        state.jackpot += Math.max(1, Math.round(bet * 0.25));

        triggerLeverAnimation();
        sound.playLever();
        dom.cabinet.classList.add("cabinet--spinning");
        setStatus("Girando rodillos... ¡Mucha suerte!");
        updateUI();
        animateCounter(dom.balance, previousBalance, state.balance, 220);

        // Seleccionamos el resultado ponderado de los 3 rodillos
        const results = [pickWeightedSymbol(), pickWeightedSymbol(), pickWeightedSymbol()];

        // Suspense en el 3.er rodillo si los dos primeros coinciden en símbolo alto
        const hasSuspense =
            !state.turbo &&
            results[0].id === results[1].id &&
            results[0].highTier;

        const durations = state.turbo
            ? [420, 560, 720]
            : [1050, 1520, hasSuspense ? 2650 : 1980];

        const steps = state.turbo
            ? [10, 13, 16]
            : [16, 22, hasSuspense ? 38 : 28];

        const p0 = spinSingleReel(0, results[0], durations[0], steps[0], results[0].highTier);
        const p1 = spinSingleReel(
            1,
            results[1],
            durations[1],
            steps[1],
            results[0].id === results[1].id
        );

        let suspenseTimer = null;
        if (hasSuspense) {
            suspenseTimer = setTimeout(() => {
                dom.reels[2].classList.add("reel--suspense");
                sound.playSuspense();
                setStatus(`¡Dos ${results[0].name}! ¿Llegará el tercero...?`);
            }, durations[1] - 40);
        }

        const p2 = spinSingleReel(
            2,
            results[2],
            durations[2],
            steps[2],
            results[0].id === results[1].id && results[1].id === results[2].id
        );

        await Promise.all([p0, p1, p2]);
        clearTimeout(suspenseTimer);
        dom.cabinet.classList.remove("cabinet--spinning");

        // Evaluamos la línea central
        const outcome = evaluateSpin(results, bet, state.jackpot);
        const balanceBeforeWin = state.balance;

        if (outcome.payout > 0) {
            state.balance += outcome.payout;
            state.lastWin = outcome.payout;
            state.stats.wins += 1;
            state.stats.streak += 1;
            if (outcome.payout > state.stats.bestWin) {
                state.stats.bestWin = outcome.payout;
            }
            if (outcome.type === "jackpot") {
                state.jackpot = INITIAL_JACKPOT;
            }

            // Resaltar celdas ganadoras y atenuar el resto de la línea central
            dom.reels.forEach((reelEl, idx) => {
                const centerCell = reelEl.querySelectorAll(".symbol-cell")[1];
                if (!centerCell) return;
                if (outcome.winningReels.includes(idx)) {
                    centerCell.classList.add("symbol-cell--win");
                } else {
                    centerCell.classList.add("symbol-cell--dim");
                }
            });

            dom.paylineBeam.classList.add("payline-beam--active");
            dom.cabinet.classList.add(outcome.type === "jackpot" ? "cabinet--jackpot" : "cabinet--win");

            const rect = dom.cabinet.getBoundingClientRect();
            const originX = rect.left + rect.width / 2;
            const originY = rect.top + rect.height * 0.45;

            if (outcome.type === "jackpot") {
                sound.playJackpot();
                setStatus(`🏆 ¡JACKPOT 777! Has ganado ${outcome.payout} créditos 🏆`, "jackpot");
                fx.burst({ count: 120, originX, originY, intense: true });
                setTimeout(() => fx.burst({ count: 80, originX, originY, intense: true }), 450);
            } else if (outcome.type === "triple") {
                sound.playWin(true);
                setStatus(`🎉 ¡${outcome.label}! Has ganado +${outcome.payout} créditos`, "win");
                fx.burst({ count: 65, originX, originY, intense: false });
            } else {
                sound.playWin(false);
                setStatus(`✨ ¡${outcome.label}! Has ganado +${outcome.payout} créditos`, "win");
                fx.burst({ count: 22, originX, originY, intense: false });
            }
        } else {
            state.stats.streak = 0;
            setStatus("Sin premio esta vez. ¡Prueba otra tirada!");
        }

        // Registrar en el historial (máximo 15 tiradas recientes)
        state.history.unshift({
            symbols: results.map((s) => s.id),
            bet,
            payout: outcome.payout,
            type: outcome.type,
            label: outcome.label
        });
        if (state.history.length > 15) {
            state.history.pop();
        }
        renderHistory();

        state.isSpinning = false;
        saveState();
        updateUI(outcome.type === "triple" || outcome.type === "jackpot" ? outcome.matchedSymbol.id : null);

        if (outcome.payout > 0) {
            animateCounter(dom.win, 0, outcome.payout, 480);
            animateCounter(dom.balance, balanceBeforeWin, state.balance, 520);
        }

        // Si el modo AUTO está activo, programar la siguiente tirada
        if (state.autoSpin) {
            if (state.balance >= getCurrentBet()) {
                const delay = outcome.type === "jackpot" ? 2600 : outcome.payout > 0 ? 1350 : (state.turbo ? 420 : 850);
                state.autoTimer = setTimeout(() => {
                    if (state.autoSpin && !state.isSpinning) {
                        spin();
                    }
                }, delay);
            } else {
                stopAutoSpin();
                setStatus("Modo AUTO detenido: saldo insuficiente. Recarga fichas o reduce la apuesta.", "warn");
                updateUI();
            }
        }
    }

    // ---------------------------------------------------------
    // 9. CONTROLES Y EVENTOS DE USUARIO
    // ---------------------------------------------------------
    function changeBet(delta) {
        if (state.isSpinning) return;
        const nextIndex = Math.max(0, Math.min(BET_LEVELS.length - 1, state.betIndex + delta));
        if (nextIndex === state.betIndex) return;
        state.betIndex = nextIndex;
        sound.playClick();
        saveState();
        updateUI();
        setStatus(`Apuesta ajustada a ${getCurrentBet()} créditos por tirada.`);
    }

    function setMaxBet() {
        if (state.isSpinning) return;
        // Selecciona la apuesta más alta permitida que el saldo pueda cubrir (o el máximo absoluto)
        let bestIdx = BET_LEVELS.length - 1;
        for (let i = BET_LEVELS.length - 1; i >= 0; i--) {
            if (BET_LEVELS[i] <= state.balance) {
                bestIdx = i;
                break;
            }
        }
        state.betIndex = bestIdx;
        sound.playClick();
        saveState();
        updateUI();
        setStatus(`Apuesta máxima seleccionada: ${getCurrentBet()} créditos.`);
    }

    function stopAutoSpin() {
        state.autoSpin = false;
        clearTimeout(state.autoTimer);
        state.autoTimer = null;
    }

    function toggleAutoSpin() {
        sound.playClick();
        if (state.autoSpin) {
            stopAutoSpin();
            setStatus("Tiradas automáticas detenidas.");
            updateUI();
        } else {
            if (state.balance < getCurrentBet()) {
                sound.playError();
                setStatus("Necesitas saldo suficiente para activar el modo AUTO.", "warn");
                return;
            }
            state.autoSpin = true;
            updateUI();
            if (!state.isSpinning) {
                spin();
            }
        }
    }

    function refillCredits() {
        const before = state.balance;
        state.balance += 100;
        sound.playRefill();
        saveState();
        updateUI();
        animateCounter(dom.balance, before, state.balance, 380);
        setStatus("💰 +100 créditos gratuitos añadidos a tu saldo.", "win");
    }

    function resetGame() {
        if (state.isSpinning) return;
        stopAutoSpin();
        clearWinHighlights();
        state.balance = INITIAL_BALANCE;
        state.betIndex = 2;
        state.jackpot = INITIAL_JACKPOT;
        state.lastWin = 0;
        state.history = [];
        state.stats = { spins: 0, wins: 0, bestWin: 0, streak: 0 };
        sound.playClick();
        saveState();
        initReels();
        renderHistory();
        updateUI();
        setStatus("Partida reiniciada. ¡Listo para volver a jugar!");
    }

    function bindEvents() {
        dom.btnSpin.addEventListener("click", () => spin());
        dom.lever.addEventListener("click", () => spin());
        dom.btnBetDown.addEventListener("click", () => changeBet(-1));
        dom.btnBetUp.addEventListener("click", () => changeBet(1));
        dom.btnBetMax.addEventListener("click", () => setMaxBet());
        dom.btnAuto.addEventListener("click", () => toggleAutoSpin());
        dom.btnRefill.addEventListener("click", () => refillCredits());
        dom.btnReset.addEventListener("click", () => resetGame());

        dom.btnTurbo.addEventListener("click", () => {
            state.turbo = !state.turbo;
            sound.playClick();
            updateUI();
            setStatus(state.turbo ? "⚡ Modo Turbo activado." : "Velocidad normal restaurada.");
        });

        dom.btnSound.addEventListener("click", () => {
            state.soundEnabled = !state.soundEnabled;
            sound.enabled = state.soundEnabled;
            if (state.soundEnabled) sound.playClick();
            saveState();
            updateUI();
        });

        // Atajos de teclado
        document.addEventListener("keydown", (event) => {
            if (event.repeat) return;
            const tag = event.target?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;

            if (event.code === "Space") {
                event.preventDefault();
                spin();
            } else if (event.code === "ArrowUp") {
                event.preventDefault();
                changeBet(1);
            } else if (event.code === "ArrowDown") {
                event.preventDefault();
                changeBet(-1);
            } else if (event.key === "m" || event.key === "M") {
                dom.btnSound.click();
            }
        });
    }

    // ---------------------------------------------------------
    // 10. ARRANQUE INICIAL
    // ---------------------------------------------------------
    function init() {
        loadState();
        sound.enabled = state.soundEnabled;
        injectSharedSvgDefs();
        buildMarqueeBulbs();
        initReels();
        renderHistory();
        bindEvents();
        updateUI();
    }

    init();
})();
