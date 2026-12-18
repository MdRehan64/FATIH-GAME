(() => {
    'use strict';

    // ==================== CONSTANTS & DATA ====================
    const LOGICAL_W = 960;
    const LOGICAL_H = 600;
    const TILE = 60;
    const COLS = 16;
    const ROWS = 10;
    const MAX_WAVES = 10;
    const START_AKCE = 240;
    const START_HEALTH = 20;
    const SETTINGS_KEY = 'fatih_1453_settings';

    const WAYPOINTS = [
        [16, 1], [11, 1], [11, 4], [14, 4], [14, 8],
        [7, 8], [7, 5], [4, 5], [4, 2], [1, 2], [1, 8]
    ];

    const TOWERS = {
        janissary: {
            id: 'janissary',
            name: 'Janissary Musketeer',
            shortName: 'Janissary',
            key: '1',
            cost: 60,
            desc: 'Disciplined matchlock infantry. Strong single-target damage.',
            levels: [
                { dmg: 14, reload: 0.60, range: 125, upCost: 0 },
                { dmg: 24, reload: 0.50, range: 135, upCost: 70 },
                { dmg: 40, reload: 0.42, range: 150, upCost: 110 }
            ]
        },
        sipahi: {
            id: 'sipahi',
            name: 'Sipahi Horse Archer',
            shortName: 'Sipahi',
            key: '2',
            cost: 80,
            desc: 'Very fast horse archer. Weak against heavy armor.',
            levels: [
                { dmg: 6, reload: 0.22, range: 105, upCost: 0 },
                { dmg: 9, reload: 0.18, range: 115, upCost: 80 },
                { dmg: 13, reload: 0.15, range: 125, upCost: 120 }
            ]
        },
        cannon: {
            id: 'cannon',
            name: "Orban's Great Cannon",
            shortName: 'Cannon',
            key: '3',
            cost: 160,
            desc: 'Massive bronze bombard dealing heavy splash damage.',
            levels: [
                { dmg: 55, reload: 2.40, range: 170, splash: 55, upCost: 0 },
                { dmg: 90, reload: 2.10, range: 180, splash: 65, upCost: 130 },
                { dmg: 150, reload: 1.80, range: 190, splash: 75, upCost: 190 }
            ]
        },
        mehter: {
            id: 'mehter',
            name: 'Mehter Band',
            shortName: 'Mehter',
            key: '4',
            cost: 120,
            desc: 'No direct attack. Inspires nearby towers and weakens foes.',
            isAura: true,
            levels: [
                { range: 130, haste: 0.15, slow: 0.00, vuln: 0.00, upCost: 0 },
                { range: 145, haste: 0.30, slow: 0.12, vuln: 0.00, upCost: 100 },
                { range: 160, haste: 0.45, slow: 0.20, vuln: 0.15, upCost: 160 }
            ]
        }
    };

    const ENEMIES = {
        foot: {
            id: 'foot', name: 'Byzantine Footman', hp: 40, speed: 48, armor: 0, reward: 6, leak: 1,
            desc: 'Spearman carrying a round shield with a crimson cross.'
        },
        cross: {
            id: 'cross', name: 'Genoese Crossbowman', hp: 32, speed: 58, armor: 0, reward: 7, leak: 1,
            desc: 'Nimble Genoese mercenary armed with a heavy crossbow.'
        },
        horse: {
            id: 'horse', name: 'Light Cavalry', hp: 55, speed: 98, armor: 0, reward: 9, leak: 1,
            desc: 'Swift mounted scout rushing down the siege road.'
        },
        knight: {
            id: 'knight', name: 'Armored Knight', hp: 150, speed: 38, armor: 3, reward: 18, leak: 1,
            desc: 'Heavily plated defender. Resists rapid light arrows.'
        },
        marine: {
            id: 'marine', name: 'Venetian Marine', hp: 100, speed: 48, armor: 1, reward: 14, leak: 1,
            desc: 'Tough naval infantry from the Venetian galleys.'
        },
        boss: {
            id: 'boss', name: 'Giustiniani (Boss)', hp: 4500, speed: 30, armor: 4, reward: 300, leak: 10,
            desc: 'Genoese commander of the walls. Massive health and heavy armor.'
        }
    };

    const WAVES = [
        {
            date: '6 April', title: 'The siege begins',
            groups: [{ type: 'foot', count: 8, interval: 1.2, delay: 0 }]
        },
        {
            date: '12 April', title: 'Sortie from the gates',
            groups: [
                { type: 'foot', count: 10, interval: 1.0, delay: 0 },
                { type: 'cross', count: 4, interval: 1.3, delay: 4 }
            ]
        },
        {
            date: '20 April', title: 'Relief ships break through',
            groups: [
                { type: 'foot', count: 8, interval: 1.0, delay: 0 },
                { type: 'horse', count: 6, interval: 0.8, delay: 6 },
                { type: 'marine', count: 3, interval: 2.2, delay: 10 }
            ]
        },
        {
            date: '22 April', title: 'Ships over land',
            groups: [
                { type: 'cross', count: 10, interval: 0.9, delay: 0 },
                { type: 'horse', count: 8, interval: 0.7, delay: 5 },
                { type: 'knight', count: 2, interval: 3.0, delay: 9 }
            ]
        },
        {
            date: '28 April', title: 'Night raid',
            groups: [
                { type: 'foot', count: 14, interval: 0.7, delay: 0 },
                { type: 'marine', count: 6, interval: 1.5, delay: 6 },
                { type: 'horse', count: 8, interval: 0.7, delay: 12 }
            ]
        },
        {
            date: '7 May', title: 'Crossbow barrage',
            groups: [
                { type: 'cross', count: 14, interval: 0.7, delay: 0 },
                { type: 'knight', count: 5, interval: 2.2, delay: 5 },
                { type: 'horse', count: 10, interval: 0.6, delay: 10 }
            ]
        },
        {
            date: '12 May', title: 'Knights sortie',
            groups: [
                { type: 'knight', count: 8, interval: 1.8, delay: 0 },
                { type: 'marine', count: 8, interval: 1.5, delay: 4 },
                { type: 'foot', count: 16, interval: 0.6, delay: 8 }
            ]
        },
        {
            date: '18 May', title: 'Counter-mining',
            groups: [
                { type: 'horse', count: 18, interval: 0.5, delay: 0 },
                { type: 'knight', count: 8, interval: 1.6, delay: 5 },
                { type: 'cross', count: 16, interval: 0.6, delay: 9 }
            ]
        },
        {
            date: '25 May', title: 'Desperate defence',
            groups: [
                { type: 'knight', count: 12, interval: 1.3, delay: 0 },
                { type: 'marine', count: 12, interval: 1.1, delay: 5 },
                { type: 'horse', count: 14, interval: 0.6, delay: 10 }
            ]
        },
        {
            date: '29 May', title: 'The last assault',
            groups: [
                { type: 'foot', count: 20, interval: 0.6, delay: 0 },
                { type: 'knight', count: 10, interval: 1.4, delay: 6 },
                { type: 'marine', count: 10, interval: 1.1, delay: 10 },
                { type: 'boss', count: 1, interval: 1.0, delay: 16 }
            ]
        }
    ];

    const POWERS = [
        {
            id: 'command', key: 'Q', name: "Fatih's Command", short: 'Command',
            svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f8dfa0" stroke-width="2"><path d="M4 20L18 6M14 4l6 6M20 20L6 6M10 4L4 10"/></svg>'
        },
        {
            id: 'decree', key: 'W', name: 'Imperial Decree', short: 'Decree',
            svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f8dfa0" stroke-width="2"><path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>'
        },
        {
            id: 'ships', key: 'E', name: 'Ships over Land', short: 'Ships',
            svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f8dfa0" stroke-width="2"><path d="M3 16l3 4h12l3-4H3zM12 4v12M12 5l6 5-6 3"/></svg>'
        },
        {
            id: 'mehter', key: 'R', name: 'Mehter March', short: 'Mehter',
            svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f8dfa0" stroke-width="2"><ellipse cx="12" cy="8" rx="7" ry="3"/><path d="M5 8v8c0 1.7 3.1 3 7 3s7-1.3 7-3V8"/></svg>'
        }
    ];

    // ==================== SETTINGS & AUDIO ====================
    const settings = {
        musicEnabled: true,
        musicVolume: 0.8,
        sfxEnabled: true
    };

    function loadSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (typeof parsed.musicEnabled === 'boolean') settings.musicEnabled = parsed.musicEnabled;
                if (typeof parsed.musicVolume === 'number') settings.musicVolume = Math.min(1, Math.max(0, parsed.musicVolume));
                if (typeof parsed.sfxEnabled === 'boolean') settings.sfxEnabled = parsed.sfxEnabled;
            }
        } catch (_) { }
    }

    function saveSettings() {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch (_) { }
    }

    const AudioSys = {
        ctx: null,
        musicGain: null,
        sfxGain: null,
        musicBuffer: null,
        musicSource: null,
        started: false,
        loading: false,
        fallbackTimer: null,
        fallbackStep: 0,
        noiseBuffer: null,

        initOnGesture() {
            if (!this.ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return;
                this.ctx = new AC();
                this.musicGain = this.ctx.createGain();
                this.sfxGain = this.ctx.createGain();
                this.musicGain.connect(this.ctx.destination);
                this.sfxGain.connect(this.ctx.destination);
                this.createNoiseBuffer();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => { });
            }
            if (!this.started) {
                this.started = true;
                this.startMusic();
            }
            this.updateMusicVolume();
        },

        createNoiseBuffer() {
            if (!this.ctx) return;
            const sr = this.ctx.sampleRate;
            const buf = this.ctx.createBuffer(1, sr * 1.0, sr);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
            this.noiseBuffer = buf;
        },

        async startMusic() {
            if (this.loading || !this.ctx) return;
            this.loading = true;
            try {
                const resp = await fetch('./mehter.mp3');
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                const arr = await resp.arrayBuffer();
                this.musicBuffer = await this.ctx.decodeAudioData(arr);
                this.playBufferLoop();
            } catch (_) {
                this.startFallbackKosLoop();
            }
        },

        playBufferLoop() {
            if (!this.ctx || !this.musicBuffer) return;
            if (this.musicSource) {
                try { this.musicSource.stop(); } catch (_) { }
            }
            const src = this.ctx.createBufferSource();
            src.buffer = this.musicBuffer;
            src.loop = true;
            src.connect(this.musicGain);
            src.start(0);
            this.musicSource = src;
            this.updateMusicVolume();
        },

        startFallbackKosLoop() {
            if (this.fallbackTimer) return;
            // Synthesized kös drum & zurna-like rhythmic march fallback
            const beat = () => {
                if (!this.ctx || !settings.musicEnabled) return;
                const now = this.ctx.currentTime;
                const step = this.fallbackStep % 8;
                this.fallbackStep++;
                // Deep kös hit on beats 0, 3, 4, 6
                if (step === 0 || step === 3 || step === 4 || step === 6) {
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sine';
                    const f0 = step === 0 ? 92 : 78;
                    osc.frequency.setValueAtTime(f0, now);
                    osc.frequency.exponentialRampToValueAtTime(34, now + 0.24);
                    g.gain.setValueAtTime(0.45, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                    osc.connect(g);
                    g.connect(this.musicGain);
                    osc.start(now);
                    osc.stop(now + 0.3);
                }
                // Cymbal / zil accent
                if (step === 2 || step === 6) {
                    this.playFilteredNoise(0.08, 4500, 'highpass', 0.12, this.musicGain);
                }
            };
            this.fallbackTimer = setInterval(beat, 260);
        },

        getContextMultiplier() {
            if (state.screen !== 'game') return 0.5;
            if (state.ended) return 0.3;
            if (state.powers.mehter.activeTimer > 0) return 1.0;
            if (state.wave === 10 && state.waveActive) return 0.7;
            return 0.4;
        },

        updateMusicVolume() {
            if (!this.ctx || !this.musicGain) return;
            const target = settings.musicEnabled ? settings.musicVolume * this.getContextMultiplier() : 0;
            this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
        },

        playFilteredNoise(dur, freq, filterType, vol, dest) {
            if (!this.ctx || !this.noiseBuffer) return;
            const now = this.ctx.currentTime;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = filterType;
            filter.frequency.setValueAtTime(freq, now);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(vol, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + dur);
            src.connect(filter);
            filter.connect(g);
            g.connect(dest || this.sfxGain);
            src.start(now);
            src.stop(now + dur + 0.02);
        },

        sfx(type) {
            if (!settings.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
            const now = this.ctx.currentTime;
            const out = this.sfxGain;
            switch (type) {
                case 'musket': {
                    this.playFilteredNoise(0.11, 1600, 'bandpass', 0.24, out);
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(280, now);
                    osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
                    g.gain.setValueAtTime(0.18, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                    osc.connect(g); g.connect(out);
                    osc.start(now); osc.stop(now + 0.11);
                    break;
                }
                case 'arrow': {
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(920, now);
                    osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
                    g.gain.setValueAtTime(0.10, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
                    osc.connect(g); g.connect(out);
                    osc.start(now); osc.stop(now + 0.07);
                    break;
                }
                case 'cannon': {
                    this.playFilteredNoise(0.32, 360, 'lowpass', 0.4, out);
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(135, now);
                    osc.frequency.exponentialRampToValueAtTime(32, now + 0.32);
                    g.gain.setValueAtTime(0.45, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
                    osc.connect(g); g.connect(out);
                    osc.start(now); osc.stop(now + 0.35);
                    break;
                }
                case 'explosion': {
                    this.playFilteredNoise(0.28, 520, 'lowpass', 0.35, out);
                    break;
                }
                case 'place': {
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(320, now);
                    osc.frequency.setValueAtTime(480, now + 0.05);
                    g.gain.setValueAtTime(0.2, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
                    osc.connect(g); g.connect(out);
                    osc.start(now); osc.stop(now + 0.15);
                    break;
                }
                case 'leak': {
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(190, now);
                    osc.frequency.exponentialRampToValueAtTime(95, now + 0.25);
                    g.gain.setValueAtTime(0.22, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
                    osc.connect(g); g.connect(out);
                    osc.start(now); osc.stop(now + 0.27);
                    break;
                }
                case 'levelup': {
                    [440, 554, 659, 880].forEach((freq, i) => {
                        const osc = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        osc.type = 'triangle';
                        osc.frequency.setValueAtTime(freq, now + i * 0.07);
                        g.gain.setValueAtTime(0.18, now + i * 0.07);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.18);
                        osc.connect(g); g.connect(out);
                        osc.start(now + i * 0.07); osc.stop(now + i * 0.07 + 0.2);
                    });
                    break;
                }
                case 'kos': {
                    [0, 0.22].forEach((offset, idx) => {
                        const osc = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(idx === 0 ? 110 : 88, now + offset);
                        osc.frequency.exponentialRampToValueAtTime(36, now + offset + 0.22);
                        g.gain.setValueAtTime(0.45, now + offset);
                        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.25);
                        osc.connect(g); g.connect(out);
                        osc.start(now + offset); osc.stop(now + offset + 0.26);
                    });
                    break;
                }
                case 'power': {
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(360, now);
                    osc.frequency.exponentialRampToValueAtTime(720, now + 0.22);
                    g.gain.setValueAtTime(0.22, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
                    osc.connect(g); g.connect(out);
                    osc.start(now); osc.stop(now + 0.26);
                    break;
                }
                case 'victory': {
                    [523, 659, 784, 1046].forEach((f, i) => {
                        const osc = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        osc.type = 'triangle';
                        osc.frequency.setValueAtTime(f, now + i * 0.14);
                        g.gain.setValueAtTime(0.24, now + i * 0.14);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.4);
                        osc.connect(g); g.connect(out);
                        osc.start(now + i * 0.14); osc.stop(now + i * 0.14 + 0.42);
                    });
                    break;
                }
                case 'defeat': {
                    [330, 293, 246, 196].forEach((f, i) => {
                        const osc = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        osc.type = 'sawtooth';
                        osc.frequency.setValueAtTime(f, now + i * 0.18);
                        g.gain.setValueAtTime(0.16, now + i * 0.18);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.36);
                        osc.connect(g); g.connect(out);
                        osc.start(now + i * 0.18); osc.stop(now + i * 0.18 + 0.38);
                    });
                    break;
                }
            }
        }
    };

    // ==================== MAP & PATH ====================
    const pathPoints = WAYPOINTS.map(([c, r]) => ({
        x: c * TILE + TILE / 2,
        y: r * TILE + TILE / 2
    }));

    const buildableGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(true));
    (function initGrid() {
        // Row 0 is Golden Horn sea
        for (let c = 0; c < COLS; c++) buildableGrid[0][c] = false;
        // Road segments
        for (let i = 0; i < WAYPOINTS.length - 1; i++) {
            const [c1, r1] = WAYPOINTS[i];
            const [c2, r2] = WAYPOINTS[i + 1];
            const dc = Math.sign(c2 - c1);
            const dr = Math.sign(r2 - r1);
            let c = c1, r = r1;
            while (true) {
                if (c >= 0 && c < COLS && r >= 0 && r < ROWS) buildableGrid[r][c] = false;
                if (c === c2 && r === r2) break;
                c += dc;
                r += dr;
            }
        }
        // City wall & gate at top right
        buildableGrid[1][15] = false;
        buildableGrid[2][15] = false;
        // Ottoman camp tent at bottom left
        buildableGrid[8][1] = false;
        buildableGrid[9][1] = false;
        buildableGrid[8][0] = false;
        buildableGrid[9][0] = false;
    })();

    const terrainCanvas = document.createElement('canvas');
    terrainCanvas.width = LOGICAL_W;
    terrainCanvas.height = LOGICAL_H;
    (function renderTerrain() {
        const ctx = terrainCanvas.getContext('2d');
        // Base grass
        const grassGrad = ctx.createLinearGradient(0, TILE, 0, LOGICAL_H);
        grassGrad.addColorStop(0, '#2a3d2b');
        grassGrad.addColorStop(1, '#1e2c1f');
        ctx.fillStyle = grassGrad;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        // Subtle tile grid & grass tufts
        for (let r = 1; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = c * TILE;
                const y = r * TILE;
                ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
                ctx.fillRect(x, y, TILE, TILE);
                ctx.strokeStyle = 'rgba(212,168,67,0.07)';
                ctx.strokeRect(x, y, TILE, TILE);
            }
        }

        // Golden Horn Sea (row 0)
        const seaGrad = ctx.createLinearGradient(0, 0, 0, TILE);
        seaGrad.addColorStop(0, '#0f2342');
        seaGrad.addColorStop(1, '#1b3b66');
        ctx.fillStyle = seaGrad;
        ctx.fillRect(0, 0, LOGICAL_W, TILE);
        // Shoreline stone edge
        ctx.fillStyle = '#5e5848';
        ctx.fillRect(0, TILE - 6, LOGICAL_W, 8);
        ctx.fillStyle = '#9c8b6e';
        ctx.fillRect(0, TILE - 6, LOGICAL_W, 2);

        // Dirt Road
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#4e3c28';
        ctx.lineWidth = 42;
        ctx.beginPath();
        pathPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.strokeStyle = '#755c3e';
        ctx.lineWidth = 34;
        ctx.beginPath();
        pathPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.strokeStyle = 'rgba(212,168,67,0.16)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 10]);
        ctx.beginPath();
        pathPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.setLineDash([]);

        // City Wall & Gate (Top Right)
        ctx.fillStyle = '#6f675b';
        ctx.fillRect(15 * TILE + 8, TILE - 6, 52, 132);
        ctx.fillStyle = '#8b8173';
        for (let y = TILE; y < TILE + 120; y += 18) {
            ctx.fillRect(15 * TILE + 4, y, 12, 10);
        }
        // City Gate arch
        ctx.fillStyle = '#2b1b12';
        ctx.beginPath();
        ctx.arc(15 * TILE + 30, 1 * TILE + 34, 18, Math.PI, 0);
        ctx.lineTo(15 * TILE + 48, 1 * TILE + 54);
        ctx.lineTo(15 * TILE + 12, 1 * TILE + 54);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4a843';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Ottoman Red & Gold Tent (Bottom Left)
        const tx = 1 * TILE + 30;
        const ty = 8 * TILE + 48;
        // Tent shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(tx, ty + 34, 46, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tent body
        ctx.fillStyle = '#9f2030';
        ctx.beginPath();
        ctx.moveTo(tx - 42, ty + 30);
        ctx.lineTo(tx - 34, ty - 14);
        ctx.lineTo(tx, ty - 40);
        ctx.lineTo(tx + 34, ty - 14);
        ctx.lineTo(tx + 42, ty + 30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ebc466';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Gold trim & crescent finial
        ctx.fillStyle = '#ebc466';
        ctx.fillRect(tx - 2, ty - 52, 4, 14);
        ctx.beginPath();
        ctx.arc(tx, ty - 54, 6, 0.3, Math.PI * 1.7);
        ctx.strokeStyle = '#f8dfa0';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Tent entrance
        ctx.fillStyle = '#240b10';
        ctx.beginPath();
        ctx.moveTo(tx - 12, ty + 30);
        ctx.lineTo(tx, ty + 2);
        ctx.lineTo(tx + 12, ty + 30);
        ctx.closePath();
        ctx.fill();
    })();

    // ==================== GAME STATE ====================
    const state = {
        screen: 'home',
        akce: START_AKCE,
        health: START_HEALTH,
        wave: 0,
        waveActive: false,
        speed: 1,
        paused: false,
        ended: false,
        won: false,
        sultanLevel: 1,
        sultanXp: 0,
        selectedTowerType: null,
        selectedTower: null,
        armedPower: null,
        hoverCell: null,
        towers: [],
        enemies: [],
        projectiles: [],
        particles: [],
        galleys: [],
        spawnQueue: [],
        waveTimer: 0,
        bannerTimer: 0,
        stats: { kills: 0, akceEarned: 0, wavesCleared: 0 },
        powers: {
            command: { cd: 0, activeTimer: 0 },
            decree: { usedThisWave: false, activeTimer: 0 },
            ships: { cd: 0 },
            mehter: { usedThisWave: false, activeTimer: 0, stunTimer: 0 }
        }
    };

    function getSultanScale() {
        return 1 + 0.12 * (state.sultanLevel - 1);
    }

    function getXpNeeded(lvl) {
        return 80 + 40 * (lvl - 1);
    }

    function addSultanXp(amount) {
        if (state.sultanLevel >= 10) return;
        state.sultanXp += amount;
        while (state.sultanLevel < 10 && state.sultanXp >= getXpNeeded(state.sultanLevel)) {
            state.sultanXp -= getXpNeeded(state.sultanLevel);
            state.sultanLevel++;
            AudioSys.sfx('levelup');
            spawnFloatingText(1 * TILE + 30, 8 * TILE, `Sultan Level ${state.sultanLevel}!`, '#f8dfa0');
        }
    }

    function spawnFloatingText(x, y, text, color) {
        state.particles.push({ kind: 'text', x, y, text, color, life: 1.2, maxLife: 1.2 });
    }

    // ==================== DOM & NAVIGATION ====================
    const screens = {
        home: document.getElementById('screen-home'),
        howto: document.getElementById('screen-howto'),
        units: document.getElementById('screen-units'),
        history: document.getElementById('screen-history'),
        settings: document.getElementById('screen-settings'),
        game: document.getElementById('screen-game')
    };

    function showScreen(name) {
        state.screen = name;
        Object.entries(screens).forEach(([k, el]) => {
            el.hidden = k !== name;
        });
        AudioSys.updateMusicVolume();
        if (name === 'game') {
            resizeCanvas();
        }
    }

    // Populate Units & Foes page
    function renderUnitsPage() {
        const tGrid = document.getElementById('units-towers-grid');
        const eGrid = document.getElementById('units-enemies-grid');
        tGrid.innerHTML = '';
        eGrid.innerHTML = '';

        Object.values(TOWERS).forEach((t) => {
            const card = document.createElement('div');
            card.className = 'unit-card';
            const rowsHtml = t.levels.map((lv, idx) => {
                const up = idx === 0 ? '-' : `up ${lv.upCost}`;
                if (t.isAura) {
                    return `<tr><td>L${idx + 1}</td><td>${lv.range}</td><td>+${Math.round(lv.haste * 100)}%</td><td>${lv.slow ? Math.round(lv.slow * 100) + '%' : '-'}</td><td>${lv.vuln ? '+' + Math.round(lv.vuln * 100) + '%' : '-'}</td><td>${up}</td></tr>`;
                }
                return `<tr><td>L${idx + 1}</td><td>${lv.dmg}</td><td>${lv.reload}s</td><td>${lv.range}</td><td>${lv.splash || '-'}</td><td>${up}</td></tr>`;
            }).join('');

            const headCols = t.isAura
                ? '<tr><th>Lvl</th><th>Rng</th><th>Haste</th><th>Slow</th><th>Bonus</th><th>Cost</th></tr>'
                : '<tr><th>Lvl</th><th>Dmg</th><th>Rld</th><th>Rng</th><th>Spl</th><th>Cost</th></tr>';

            card.innerHTML = `
        <div class="unit-card-head">
          <canvas class="unit-portrait" width="56" height="56" data-portrait="tower:${t.id}"></canvas>
          <div>
            <div class="unit-card-title">${t.name}</div>
            <div class="unit-card-sub">Cost: ${t.cost} akçe • Key ${t.key}</div>
          </div>
        </div>
        <p style="margin:0; font-size:0.9rem; color:var(--parchment-dim);">${t.desc}</p>
        <table class="stat-table"><thead>${headCols}</thead><tbody>${rowsHtml}</tbody></table>
      `;
            tGrid.appendChild(card);
        });

        Object.values(ENEMIES).forEach((e) => {
            const card = document.createElement('div');
            card.className = 'unit-card';
            card.innerHTML = `
        <div class="unit-card-head">
          <canvas class="unit-portrait" width="56" height="56" data-portrait="enemy:${e.id}"></canvas>
          <div>
            <div class="unit-card-title">${e.name}</div>
            <div class="unit-card-sub">Reward: ${e.reward} akçe • Camp Dmg: ${e.leak}</div>
          </div>
        </div>
        <p style="margin:0; font-size:0.9rem; color:var(--parchment-dim);">${e.desc}</p>
        <table class="stat-table">
          <thead><tr><th>Base HP</th><th>Speed</th><th>Armor</th><th>Reward</th></tr></thead>
          <tbody><tr><td>${e.hp}</td><td>${e.speed}</td><td>${e.armor}</td><td>${e.reward}</td></tr></tbody>
        </table>
      `;
            eGrid.appendChild(card);
        });

        document.querySelectorAll('[data-portrait]').forEach((c) => {
            const [kind, id] = c.dataset.portrait.split(':');
            const pctx = c.getContext('2d');
            pctx.clearRect(0, 0, 56, 56);
            if (kind === 'tower') drawTowerSprite(pctx, id, 1, 28, 30, 0);
            else drawEnemySprite(pctx, id, 28, 32, 1, 0, id === 'boss' ? 0.8 : 1.05);
        });
    }

    // ==================== CHARACTER & TOWER DRAWING ====================
    function drawTowerSprite(ctx, type, level, x, y, angle) {
        ctx.save();
        ctx.translate(x, y);
        // Base stone/wood platform
        ctx.fillStyle = level === 3 ? '#6b4d1d' : level === 2 ? '#4d3a24' : '#352b22';
        ctx.beginPath();
        ctx.arc(0, 4, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = level === 3 ? '#f8dfa0' : level === 2 ? '#d4a843' : '#8b7a5e';
        ctx.lineWidth = level === 3 ? 2.5 : 1.5;
        ctx.stroke();

        if (type === 'janissary') {
            // Coat
            ctx.fillStyle = '#9f2030';
            ctx.beginPath();
            ctx.roundRect(-8, -4, 16, 15, 4);
            ctx.fill();
            // Head
            ctx.fillStyle = '#e6be9a';
            ctx.beginPath();
            ctx.arc(0, -8, 6, 0, Math.PI * 2);
            ctx.fill();
            // Janissary börk hat
            ctx.fillStyle = '#f4efe2';
            ctx.fillRect(-5, -18, 10, 8);
            ctx.fillStyle = '#d4a843';
            ctx.fillRect(-6, -12, 12, 2.5);
            // Musket barrel
            ctx.save();
            ctx.rotate(angle);
            ctx.fillStyle = '#5c3c24';
            ctx.fillRect(2, -2, 16, 4);
            ctx.fillStyle = '#b4bcc8';
            ctx.fillRect(8, -1.5, 14, 2.5);
            ctx.restore();
        } else if (type === 'sipahi') {
            // Horse body
            ctx.fillStyle = '#6c4228';
            ctx.beginPath();
            ctx.ellipse(0, 6, 13, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            // Rider
            ctx.fillStyle = '#1f4478';
            ctx.beginPath();
            ctx.roundRect(-6, -6, 12, 12, 3);
            ctx.fill();
            ctx.fillStyle = '#e6be9a';
            ctx.beginPath();
            ctx.arc(0, -10, 5, 0, Math.PI * 2);
            ctx.fill();
            // Turban with plume
            ctx.fillStyle = '#f4e6c8';
            ctx.beginPath();
            ctx.arc(0, -13, 5.5, Math.PI, 0);
            ctx.fill();
            // Bow
            ctx.save();
            ctx.rotate(angle);
            ctx.strokeStyle = '#ebc466';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(6, 0, 9, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
            ctx.restore();
        } else if (type === 'cannon') {
            // Wooden carriage
            ctx.fillStyle = '#5d3b21';
            ctx.fillRect(-13, 2, 26, 9);
            ctx.fillStyle = '#2d1c10';
            ctx.beginPath();
            ctx.arc(-9, 10, 5, 0, Math.PI * 2);
            ctx.arc(9, 10, 5, 0, Math.PI * 2);
            ctx.fill();
            // Great Bronze Bombard
            ctx.save();
            ctx.rotate(angle);
            const grad = ctx.createLinearGradient(0, -7, 0, 7);
            grad.addColorStop(0, '#c89b3c');
            grad.addColorStop(0.5, '#8f6a20');
            grad.addColorStop(1, '#583f10');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(-10, -7, 26, 14, 3);
            ctx.fill();
            ctx.strokeStyle = '#f8dfa0';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
        } else if (type === 'mehter') {
            // Crimson robe & turban
            ctx.fillStyle = '#b72838';
            ctx.beginPath();
            ctx.roundRect(-9, -4, 18, 15, 4);
            ctx.fill();
            ctx.fillStyle = '#e6be9a';
            ctx.beginPath();
            ctx.arc(0, -9, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f6efe0';
            ctx.beginPath();
            ctx.ellipse(0, -13, 7, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Kös Drum in front
            ctx.fillStyle = '#d4a843';
            ctx.beginPath();
            ctx.ellipse(0, 6, 9, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f4e6c8';
            ctx.beginPath();
            ctx.ellipse(0, 4, 8, 3.2, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Level stars
        for (let i = 0; i < level; i++) {
            ctx.fillStyle = '#f8dfa0';
            ctx.beginPath();
            ctx.arc((i - (level - 1) / 2) * 7, -23, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawEnemySprite(ctx, type, x, y, dir, walkPhase, scale = 1) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * scale, scale);
        const stride = Math.sin(walkPhase) * 4;

        if (type === 'horse') {
            // Horse
            ctx.fillStyle = '#8b5e3c';
            ctx.beginPath();
            ctx.ellipse(0, 4, 13, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            // Horse head
            ctx.fillRect(8, -6, 6, 10);
            // Legs
            ctx.strokeStyle = '#5a3a22';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-7, 9); ctx.lineTo(-7 - stride, 16);
            ctx.moveTo(7, 9); ctx.lineTo(7 + stride, 16);
            ctx.stroke();
            // Rider
            ctx.fillStyle = '#3b5b8c';
            ctx.fillRect(-5, -8, 10, 11);
            ctx.fillStyle = '#ecc8a6';
            ctx.beginPath();
            ctx.arc(0, -12, 4.5, 0, Math.PI * 2);
            ctx.fill();
            // Spear
            ctx.strokeStyle = '#d4d8df';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-6, 0); ctx.lineTo(15, -7);
            ctx.stroke();
            ctx.restore();
            return;
        }

        const isBoss = type === 'boss';
        const bodyW = isBoss ? 15 : 11;
        const bodyH = isBoss ? 18 : 13;

        // Cloak for Giustiniani
        if (isBoss) {
            ctx.fillStyle = '#7c1824';
            ctx.beginPath();
            ctx.moveTo(-12, -6);
            ctx.lineTo(-16, 14);
            ctx.lineTo(4, 14);
            ctx.closePath();
            ctx.fill();
        }

        // Legs
        ctx.strokeStyle = '#252b3b';
        ctx.lineWidth = isBoss ? 3.5 : 2.6;
        ctx.beginPath();
        ctx.moveTo(-3, 7); ctx.lineTo(-3 - stride, 15);
        ctx.moveTo(3, 7); ctx.lineTo(3 + stride, 15);
        ctx.stroke();

        // Body / Armor
        const bodyColors = {
            foot: '#4a5c7a',
            cross: '#3f6a4e',
            knight: '#9aa4b2',
            marine: '#8d2d3d',
            boss: '#c7a246'
        };
        ctx.fillStyle = bodyColors[type] || '#556';
        ctx.beginPath();
        ctx.roundRect(-bodyW / 2, -6, bodyW, bodyH, 3);
        ctx.fill();
        if (type === 'knight' || isBoss) {
            ctx.strokeStyle = '#e6ecf5';
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        // Head
        ctx.fillStyle = '#ecc8a6';
        ctx.beginPath();
        ctx.arc(0, -11, isBoss ? 6.5 : 5, 0, Math.PI * 2);
        ctx.fill();

        // Helmet / Crown
        if (type === 'knight') {
            ctx.fillStyle = '#aeb8c6';
            ctx.beginPath();
            ctx.arc(0, -12, 5.5, Math.PI, 0);
            ctx.fill();
        } else if (isBoss) {
            ctx.fillStyle = '#f8dfa0';
            ctx.beginPath();
            ctx.moveTo(-6, -15);
            ctx.lineTo(-4, -22);
            ctx.lineTo(0, -17);
            ctx.lineTo(4, -22);
            ctx.lineTo(6, -15);
            ctx.closePath();
            ctx.fill();
        }

        // Weapons & Shields
        if (type === 'foot') {
            // Spear
            ctx.strokeStyle = '#c8cfd8';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-4, 4); ctx.lineTo(14, -12);
            ctx.stroke();
            // Round shield with red cross
            ctx.fillStyle = '#e8dec8';
            ctx.beginPath();
            ctx.arc(5, 1, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#b72838';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(5, -3); ctx.lineTo(5, 5);
            ctx.moveTo(1, 1); ctx.lineTo(9, 1);
            ctx.stroke();
        } else if (type === 'cross') {
            // Crossbow
            ctx.strokeStyle = '#6f4e37';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(2, 0); ctx.lineTo(12, 0);
            ctx.stroke();
            ctx.strokeStyle = '#d4d8df';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(9, 0, 5, -Math.PI * 0.5, Math.PI * 0.5);
            ctx.stroke();
        } else if (type === 'knight' || type === 'marine' || isBoss) {
            // Sword
            ctx.strokeStyle = '#e3e9f2';
            ctx.lineWidth = isBoss ? 2.8 : 2;
            ctx.beginPath();
            ctx.moveTo(4, 2); ctx.lineTo(14, -9);
            ctx.stroke();
            // Heater shield
            ctx.fillStyle = isBoss ? '#9f2030' : '#4a5568';
            ctx.fillRect(-9, -3, 6, 9);
        }

        ctx.restore();
    }

    // ==================== DOCK & UI SYNC ====================
    const dockTowersEl = document.getElementById('dock-towers');
    const dockPowersEl = document.getElementById('dock-powers');

    function buildDock() {
        dockTowersEl.innerHTML = '';
        Object.values(TOWERS).forEach((t) => {
            const btn = document.createElement('button');
            btn.className = 'tower-btn';
            btn.dataset.tower = t.id;
            btn.innerHTML = `
        <span class="btn-key">${t.key}</span>
        <canvas width="32" height="32" style="width:28px;height:28px;"></canvas>
        <span class="btn-cost">${t.cost}</span>
        <span class="btn-label">${t.shortName}</span>
      `;
            const c = btn.querySelector('canvas').getContext('2d');
            c.scale(0.65, 0.65);
            drawTowerSprite(c, t.id, 1, 24, 26, 0);
            btn.addEventListener('click', () => selectTowerType(t.id));
            dockTowersEl.appendChild(btn);
        });

        dockPowersEl.innerHTML = '';
        POWERS.forEach((p) => {
            const btn = document.createElement('button');
            btn.className = 'power-btn';
            btn.dataset.power = p.id;
            btn.title = `${p.name} (${p.key})`;
            btn.innerHTML = `
        <span class="btn-key">${p.key}</span>
        ${p.svg}
        <span class="btn-label">${p.short}</span>
        <div class="cooldown-overlay" hidden></div>
      `;
            btn.addEventListener('click', () => triggerPower(p.id));
            dockPowersEl.appendChild(btn);
        });
    }

    function syncMusicUI() {
        const on = settings.musicEnabled;
        // 1. HUD speaker icon + slash
        const slash = document.querySelector('#hud-speaker-svg .speaker-slash');
        const waves = document.querySelector('#hud-speaker-svg .speaker-waves');
        if (slash) slash.hidden = on;
        if (waves) waves.style.opacity = on ? '1' : '0.2';

        // 2. Pause menu toggle
        const pauseBtn = document.getElementById('pause-music-btn');
        if (pauseBtn) pauseBtn.textContent = `Music: ${on ? 'ON' : 'OFF'}`;

        // 3. Settings page toggle
        const setBtn = document.getElementById('settings-music-toggle');
        if (setBtn) {
            setBtn.textContent = on ? 'ON' : 'OFF';
            setBtn.classList.toggle('is-on', on);
            setBtn.classList.toggle('is-off', !on);
        }

        const volSlider = document.getElementById('settings-volume-slider');
        const volLabel = document.getElementById('settings-volume-label');
        if (volSlider) volSlider.value = Math.round(settings.musicVolume * 100);
        if (volLabel) volLabel.textContent = `${Math.round(settings.musicVolume * 100)}%`;

        const sfxBtn = document.getElementById('settings-sfx-toggle');
        if (sfxBtn) {
            sfxBtn.textContent = settings.sfxEnabled ? 'ON' : 'OFF';
            sfxBtn.classList.toggle('is-on', settings.sfxEnabled);
            sfxBtn.classList.toggle('is-off', !settings.sfxEnabled);
        }
    }

    function toggleMusic() {
        settings.musicEnabled = !settings.musicEnabled;
        saveSettings();
        syncMusicUI();
        AudioSys.updateMusicVolume();
    }

    function updateHUD() {
        document.getElementById('hud-akce').textContent = Math.floor(state.akce);
        document.getElementById('hud-health').textContent = Math.max(0, state.health);
        document.getElementById('hud-wave').textContent = `${state.wave}/${MAX_WAVES}`;
        document.getElementById('hud-sultan-lvl').textContent = `Lvl ${state.sultanLevel}`;
        const xpPct = state.sultanLevel >= 10 ? 100 : (state.sultanXp / getXpNeeded(state.sultanLevel)) * 100;
        document.getElementById('hud-xp-fill').style.width = `${Math.min(100, xpPct)}%`;
        document.getElementById('hud-speed-btn').textContent = `${state.speed}x`;

        // Tower button states
        document.querySelectorAll('.tower-btn').forEach((btn) => {
            const t = TOWERS[btn.dataset.tower];
            btn.classList.toggle('is-selected', state.selectedTowerType === t.id);
            btn.disabled = state.akce < t.cost;
        });

        // Power button states
        document.querySelectorAll('.power-btn').forEach((btn) => {
            const pid = btn.dataset.power;
            const overlay = btn.querySelector('.cooldown-overlay');
            btn.classList.toggle('is-armed', pid === 'ships' && state.armedPower === 'ships');
            let label = '';
            let disabled = false;

            if (pid === 'command') {
                if (state.powers.command.activeTimer > 0) {
                    label = `${Math.ceil(state.powers.command.activeTimer)}s`;
                } else if (state.powers.command.cd > 0) {
                    label = `${Math.ceil(state.powers.command.cd)}s`;
                    disabled = true;
                }
            } else if (pid === 'decree') {
                if (state.powers.decree.activeTimer > 0) {
                    label = `${Math.ceil(state.powers.decree.activeTimer)}s`;
                } else if (state.powers.decree.usedThisWave) {
                    label = 'Used';
                    disabled = true;
                }
            } else if (pid === 'ships') {
                if (state.powers.ships.cd > 0) {
                    label = `${Math.ceil(state.powers.ships.cd)}s`;
                    disabled = true;
                }
            } else if (pid === 'mehter') {
                if (state.powers.mehter.activeTimer > 0) {
                    label = `${Math.ceil(state.powers.mehter.activeTimer)}s`;
                } else if (state.powers.mehter.usedThisWave) {
                    label = 'Used';
                    disabled = true;
                }
            }

            overlay.hidden = !label;
            overlay.textContent = label;
            btn.disabled = disabled || state.ended;
        });

        document.getElementById('mehter-border').hidden = state.powers.mehter.activeTimer <= 0;

        // Start wave button
        const startBtn = document.getElementById('btn-start-wave');
        if (state.wave >= MAX_WAVES && !state.waveActive) {
            startBtn.disabled = true;
            startBtn.textContent = 'Final Wave';
        } else if (state.waveActive) {
            startBtn.disabled = true;
            startBtn.textContent = 'In Progress';
        } else {
            startBtn.disabled = false;
            startBtn.textContent = `Start Wave ${state.wave + 1}`;
        }

        updateWavePreview();
        updateInspector();
    }

    function updateWavePreview() {
        const box = document.getElementById('wave-preview');
        const nextIdx = state.waveActive ? state.wave : state.wave;
        if (nextIdx >= MAX_WAVES) {
            box.innerHTML = '<span style="font-size:0.76rem; color:var(--gold-300);">29 May: Final Assault</span>';
            return;
        }
        const w = WAVES[nextIdx];
        const counts = {};
        w.groups.forEach((g) => { counts[g.type] = (counts[g.type] || 0) + g.count; });

        box.innerHTML = '';
        Object.entries(counts).forEach(([type, count]) => {
            const chip = document.createElement('div');
            chip.className = 'preview-chip';
            const c = document.createElement('canvas');
            c.width = 24; c.height = 24;
            const pctx = c.getContext('2d');
            drawEnemySprite(pctx, type, 12, 14, 1, 0, type === 'boss' ? 0.5 : 0.65);
            chip.appendChild(c);
            const span = document.createElement('span');
            span.textContent = `×${count}`;
            chip.appendChild(span);
            box.appendChild(chip);
        });
    }

    function updateInspector() {
        const insp = document.getElementById('tower-inspector');
        const t = state.selectedTower;
        if (!t) {
            insp.hidden = true;
            return;
        }
        insp.hidden = false;
        const def = TOWERS[t.type];
        const lv = def.levels[t.level - 1];
        document.getElementById('insp-name').textContent = `${def.name} (L${t.level})`;
        document.getElementById('insp-stats').textContent = def.isAura
            ? `Range ${lv.range} • Haste +${Math.round(lv.haste * 100)}%`
            : `Dmg ${lv.dmg} • Reload ${lv.reload}s • Range ${lv.range}`;

        const upBtn = document.getElementById('insp-upgrade-btn');
        if (t.level >= 3) {
            upBtn.textContent = 'MAX';
            upBtn.disabled = true;
        } else {
            const nextCost = def.levels[t.level].upCost;
            upBtn.textContent = `up ${nextCost}`;
            upBtn.disabled = state.akce < nextCost;
        }
        const sellAmt = Math.round(t.totalSpent * 0.6);
        document.getElementById('insp-sell-btn').textContent = `Sell (+${sellAmt})`;
    }

    // ==================== GAME ACTIONS ====================
    function resetGame() {
        state.akce = START_AKCE;
        state.health = START_HEALTH;
        state.wave = 0;
        state.waveActive = false;
        state.speed = 1;
        state.paused = false;
        state.ended = false;
        state.won = false;
        state.sultanLevel = 1;
        state.sultanXp = 0;
        state.selectedTowerType = null;
        state.selectedTower = null;
        state.armedPower = null;
        state.towers = [];
        state.enemies = [];
        state.projectiles = [];
        state.particles = [];
        state.galleys = [];
        state.spawnQueue = [];
        state.waveTimer = 0;
        state.bannerTimer = 0;
        state.stats = { kills: 0, akceEarned: 0, wavesCleared: 0 };
        state.powers = {
            command: { cd: 0, activeTimer: 0 },
            decree: { usedThisWave: false, activeTimer: 0 },
            ships: { cd: 0 },
            mehter: { usedThisWave: false, activeTimer: 0, stunTimer: 0 }
        };
        document.getElementById('modal-pause').hidden = true;
        document.getElementById('modal-end').hidden = true;
        document.getElementById('wave-banner').hidden = true;
        updateHUD();
        AudioSys.updateMusicVolume();
    }

    function selectTowerType(type) {
        if (state.ended) return;
        state.armedPower = null;
        state.selectedTower = null;
        state.selectedTowerType = state.selectedTowerType === type ? null : type;
        updateHUD();
    }

    function cancelSelection() {
        state.selectedTowerType = null;
        state.selectedTower = null;
        state.armedPower = null;
        updateHUD();
    }

    function placeTower(col, row) {
        if (!state.selectedTowerType) return;
        if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
        if (!buildableGrid[row][col]) return;
        if (state.towers.some((tw) => tw.col === col && tw.row === row)) return;

        const def = TOWERS[state.selectedTowerType];
        if (state.akce < def.cost) return;

        state.akce -= def.cost;
        const tower = {
            type: def.id,
            col,
            row,
            x: col * TILE + TILE / 2,
            y: row * TILE + TILE / 2,
            level: 1,
            totalSpent: def.cost,
            cooldown: 0,
            angle: 0
        };
        state.towers.push(tower);
        state.selectedTower = tower;
        state.selectedTowerType = null;
        AudioSys.sfx('place');
        updateHUD();
    }

    function upgradeSelectedTower() {
        const t = state.selectedTower;
        if (!t || t.level >= 3) return;
        const def = TOWERS[t.type];
        const cost = def.levels[t.level].upCost;
        if (state.akce < cost) return;
        state.akce -= cost;
        t.totalSpent += cost;
        t.level++;
        AudioSys.sfx('place');
        updateHUD();
    }

    function sellSelectedTower() {
        const t = state.selectedTower;
        if (!t) return;
        const refund = Math.round(t.totalSpent * 0.6);
        state.akce += refund;
        state.towers = state.towers.filter((tw) => tw !== t);
        state.selectedTower = null;
        AudioSys.sfx('place');
        updateHUD();
    }

    function startNextWave() {
        if (state.waveActive || state.wave >= MAX_WAVES || state.ended) return;
        state.wave++;
        state.waveActive = true;
        state.waveTimer = 0;
        state.powers.decree.usedThisWave = false;
        state.powers.mehter.usedThisWave = false;

        const wDef = WAVES[state.wave - 1];
        const q = [];
        wDef.groups.forEach((g) => {
            for (let i = 0; i < g.count; i++) {
                q.push({ type: g.type, time: g.delay + i * g.interval });
            }
        });
        q.sort((a, b) => a.time - b.time);
        state.spawnQueue = q;

        // Show Wave Banner
        document.getElementById('wave-banner-date').textContent = `${wDef.date} 1453`;
        document.getElementById('wave-banner-title').textContent = wDef.title;
        document.getElementById('wave-banner').hidden = false;
        state.bannerTimer = 3.2;

        AudioSys.sfx('kos');
        AudioSys.updateMusicVolume();
        updateHUD();
    }

    function triggerPower(pid) {
        if (state.ended || state.paused) return;
        const scale = getSultanScale();

        if (pid === 'command') {
            if (state.powers.command.cd > 0) return;
            state.powers.command.activeTimer = 6 + 0.5 * state.sultanLevel;
            state.powers.command.cd = 28;
            AudioSys.sfx('power');
        } else if (pid === 'decree') {
            if (state.powers.decree.usedThisWave) return;
            state.powers.decree.usedThisWave = true;
            state.powers.decree.activeTimer = 3 + 0.3 * state.sultanLevel;
            AudioSys.sfx('power');
        } else if (pid === 'ships') {
            if (state.powers.ships.cd > 0) return;
            state.selectedTowerType = null;
            state.selectedTower = null;
            state.armedPower = state.armedPower === 'ships' ? null : 'ships';
        } else if (pid === 'mehter') {
            if (state.powers.mehter.usedThisWave) return;
            state.powers.mehter.usedThisWave = true;
            state.powers.mehter.stunTimer = 2.0;
            state.powers.mehter.activeTimer = 8 + 0.5 * state.sultanLevel;
            AudioSys.sfx('kos');
            AudioSys.updateMusicVolume();
        }
        updateHUD();
    }

    function launchGalley(y) {
        if (state.powers.ships.cd > 0) return;
        state.armedPower = null;
        state.powers.ships.cd = 24;
        state.galleys.push({
            x: -60,
            y: Math.max(TILE + 20, Math.min(LOGICAL_H - 20, y)),
            hitSet: new Set(),
            dmg: 110 * getSultanScale()
        });
        AudioSys.sfx('power');
        updateHUD();
    }

    // ==================== SIMULATION UPDATE ====================
    function spawnEnemy(type) {
        const def = ENEMIES[type];
        const mult = 1 + 0.3 * (state.wave - 1);
        const hp = Math.round(def.hp * mult);
        state.enemies.push({
            type,
            x: pathPoints[0].x,
            y: pathPoints[0].y,
            wpIdx: 1,
            dir: -1,
            hp,
            maxHp: hp,
            speed: def.speed,
            armor: def.armor,
            reward: def.reward,
            leak: def.leak,
            progress: 0,
            walkPhase: Math.random() * 6,
            slowFactor: 0,
            vulnFactor: 0
        });
    }

    function getActiveAuraForPoint(x, y) {
        let bestHaste = 0;
        let bestSlow = 0;
        let bestVuln = 0;
        for (const tw of state.towers) {
            if (tw.type !== 'mehter') continue;
            const lv = TOWERS.mehter.levels[tw.level - 1];
            const dx = tw.x - x;
            const dy = tw.y - y;
            if (dx * dx + dy * dy <= lv.range * lv.range) {
                if (lv.haste > bestHaste) bestHaste = lv.haste;
                if (lv.slow > bestSlow) bestSlow = lv.slow;
                if (lv.vuln > bestVuln) bestVuln = lv.vuln;
            }
        }
        return { haste: bestHaste, slow: bestSlow, vuln: bestVuln };
    }

    function applyDamage(enemy, rawDmg) {
        const dmg = Math.max(rawDmg - enemy.armor, rawDmg * 0.25) * (1 + enemy.vulnFactor);
        enemy.hp -= dmg;
        if (enemy.hp <= 0 && !enemy.dead) {
            enemy.dead = true;
            state.akce += enemy.reward;
            state.stats.kills++;
            state.stats.akceEarned += enemy.reward;
            addSultanXp(enemy.type === 'boss' ? 80 : enemy.type === 'knight' ? 12 : 6);
            spawnFloatingText(enemy.x, enemy.y - 16, `+${enemy.reward}`, '#f8dfa0');
        }
    }

    function updateGame(dt) {
        if (state.paused || state.ended || state.screen !== 'game') return;
        const simDt = dt * state.speed;

        // Banner timer
        if (state.bannerTimer > 0) {
            state.bannerTimer -= dt;
            if (state.bannerTimer <= 0) document.getElementById('wave-banner').hidden = true;
        }

        // Power timers
        if (state.powers.command.cd > 0) state.powers.command.cd = Math.max(0, state.powers.command.cd - simDt);
        if (state.powers.command.activeTimer > 0) state.powers.command.activeTimer = Math.max(0, state.powers.command.activeTimer - simDt);
        if (state.powers.decree.activeTimer > 0) state.powers.decree.activeTimer = Math.max(0, state.powers.decree.activeTimer - simDt);
        if (state.powers.ships.cd > 0) state.powers.ships.cd = Math.max(0, state.powers.ships.cd - simDt);
        if (state.powers.mehter.stunTimer > 0) state.powers.mehter.stunTimer = Math.max(0, state.powers.mehter.stunTimer - simDt);
        if (state.powers.mehter.activeTimer > 0) {
            state.powers.mehter.activeTimer = Math.max(0, state.powers.mehter.activeTimer - simDt);
            if (state.powers.mehter.activeTimer === 0) AudioSys.updateMusicVolume();
        }

        // Spawn queue
        if (state.waveActive) {
            state.waveTimer += simDt;
            while (state.spawnQueue.length > 0 && state.spawnQueue[0].time <= state.waveTimer) {
                spawnEnemy(state.spawnQueue.shift().type);
            }
        }

        // Update Galleys (Ships over Land)
        for (const g of state.galleys) {
            g.x += 900 * simDt;
            for (const e of state.enemies) {
                if (!e.dead && !g.hitSet.has(e) && Math.abs(e.x - g.x) < 42 && Math.abs(e.y - g.y) <= 38) {
                    g.hitSet.add(e);
                    applyDamage(e, g.dmg);
                }
            }
        }
        state.galleys = state.galleys.filter((g) => g.x < LOGICAL_W + 80);

        // Update Enemies
        const frozen = state.powers.decree.activeTimer > 0 || state.powers.mehter.stunTimer > 0;
        const marchSlow = state.powers.mehter.activeTimer > 0 && state.powers.mehter.stunTimer <= 0 ? 0.30 : 0;

        for (const e of state.enemies) {
            if (e.dead) continue;
            const aura = getActiveAuraForPoint(e.x, e.y);
            e.slowFactor = Math.max(aura.slow, marchSlow);
            e.vulnFactor = aura.vuln;

            if (frozen) continue;

            const moveSpeed = e.speed * (1 - e.slowFactor);
            let distToMove = moveSpeed * simDt;
            e.walkPhase += simDt * (moveSpeed * 0.2);

            while (distToMove > 0 && e.wpIdx < pathPoints.length) {
                const target = pathPoints[e.wpIdx];
                const dx = target.x - e.x;
                const dy = target.y - e.y;
                const dist = Math.hypot(dx, dy);
                if (Math.abs(dx) > 0.5) e.dir = dx >= 0 ? 1 : -1;

                if (dist <= distToMove) {
                    e.x = target.x;
                    e.y = target.y;
                    e.progress += dist;
                    distToMove -= dist;
                    e.wpIdx++;
                } else {
                    e.x += (dx / dist) * distToMove;
                    e.y += (dy / dist) * distToMove;
                    e.progress += distToMove;
                    distToMove = 0;
                }
            }

            if (e.wpIdx >= pathPoints.length) {
                e.dead = true;
                state.health = Math.max(0, state.health - e.leak);
                AudioSys.sfx('leak');
                if (state.health <= 0) {
                    endGame(false);
                    return;
                }
            }
        }
        state.enemies = state.enemies.filter((e) => !e.dead);

        // Update Towers
        const cmdMult = state.powers.command.activeTimer > 0 ? 2.0 : 1.0;
        const marchMult = state.powers.mehter.activeTimer > 0 ? 1.5 : 1.0;

        for (const tw of state.towers) {
            const def = TOWERS[tw.type];
            if (def.isAura) continue;
            const lv = def.levels[tw.level - 1];
            const aura = getActiveAuraForPoint(tw.x, tw.y);
            const speedMult = (1 + aura.haste) * cmdMult * marchMult;

            tw.cooldown = Math.max(0, tw.cooldown - simDt * speedMult);
            if (tw.cooldown > 0) continue;

            // Target enemy furthest along the road
            let best = null;
            let bestProg = -1;
            for (const e of state.enemies) {
                if (e.dead) continue;
                const d2 = (e.x - tw.x) ** 2 + (e.y - tw.y) ** 2;
                if (d2 <= lv.range * lv.range && e.progress > bestProg) {
                    bestProg = e.progress;
                    best = e;
                }
            }

            if (best) {
                tw.angle = Math.atan2(best.y - tw.y, best.x - tw.x);
                tw.cooldown = lv.reload;
                state.projectiles.push({
                    kind: tw.type,
                    x: tw.x + Math.cos(tw.angle) * 14,
                    y: tw.y + Math.sin(tw.angle) * 14,
                    target: best,
                    dmg: lv.dmg,
                    splash: lv.splash || 0,
                    speed: tw.type === 'cannon' ? 300 : tw.type === 'sipahi' ? 520 : 460
                });
                AudioSys.sfx(tw.type === 'cannon' ? 'cannon' : tw.type === 'sipahi' ? 'arrow' : 'musket');
            }
        }

        // Update Projectiles (homing)
        for (const p of state.projectiles) {
            if (!p.target || p.target.dead) {
                p.done = true;
                continue;
            }
            const dx = p.target.x - p.x;
            const dy = p.target.y - p.y;
            const dist = Math.hypot(dx, dy);
            const step = p.speed * simDt;
            if (dist <= step + 6) {
                p.done = true;
                if (p.splash > 0) {
                    AudioSys.sfx('explosion');
                    state.particles.push({ kind: 'ring', x: p.target.x, y: p.target.y, radius: p.splash, life: 0.35, maxLife: 0.35 });
                    for (let i = 0; i < 10; i++) {
                        const a = Math.random() * Math.PI * 2;
                        const spd = 40 + Math.random() * 90;
                        state.particles.push({
                            kind: 'spark', x: p.target.x, y: p.target.y,
                            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
                            life: 0.35, maxLife: 0.35, color: '#f59e0b'
                        });
                    }
                    for (const e of state.enemies) {
                        if (!e.dead && Math.hypot(e.x - p.target.x, e.y - p.target.y) <= p.splash) {
                            applyDamage(e, p.dmg);
                        }
                    }
                } else {
                    applyDamage(p.target, p.dmg);
                }
            } else {
                p.x += (dx / dist) * step;
                p.y += (dy / dist) * step;
            }
        }
        state.projectiles = state.projectiles.filter((p) => !p.done);
        state.enemies = state.enemies.filter((e) => !e.dead);

        // Update Particles
        for (const pt of state.particles) {
            pt.life -= simDt;
            if (pt.kind === 'spark') {
                pt.x += pt.vx * simDt;
                pt.y += pt.vy * simDt;
            } else if (pt.kind === 'text') {
                pt.y -= 24 * simDt;
            }
        }
        state.particles = state.particles.filter((pt) => pt.life > 0);

        // Check Wave Clear
        if (state.waveActive && state.spawnQueue.length === 0 && state.enemies.length === 0) {
            state.waveActive = false;
            const bonus = 40 + 8 * state.wave;
            state.akce += bonus;
            state.stats.akceEarned += bonus;
            state.stats.wavesCleared = state.wave;
            spawnFloatingText(1 * TILE + 30, 8 * TILE - 10, `Wave Cleared +${bonus} akçe`, '#46b877');
            AudioSys.updateMusicVolume();
            if (state.wave >= MAX_WAVES) {
                endGame(true);
            }
        }

        updateHUD();
    }

    function endGame(won) {
        state.ended = true;
        state.won = won;
        state.waveActive = false;
        AudioSys.sfx(won ? 'victory' : 'defeat');
        AudioSys.updateMusicVolume();

        document.getElementById('end-title').textContent = won
            ? 'Conquest of Constantinople, 29 May 1453'
            : 'The camp has fallen';
        document.getElementById('end-subtitle').textContent = won
            ? 'Sultan Mehmed II enters history as Fatih, the Conqueror.'
            : 'The defenders overwhelmed the Ottoman siege camp.';

        document.getElementById('end-stats').innerHTML = `
      <div><span>Waves Survived</span><strong>${state.stats.wavesCleared} / ${MAX_WAVES}</strong></div>
      <div><span>Enemies Defeated</span><strong>${state.stats.kills}</strong></div>
      <div><span>Total Akçe Earned</span><strong>${state.stats.akceEarned}</strong></div>
      <div><span>Sultan Level</span><strong>${state.sultanLevel}</strong></div>
      <div><span>Camp Health</span><strong>${state.health} / ${START_HEALTH}</strong></div>
    `;
        document.getElementById('modal-end').hidden = false;
        updateHUD();
    }

    // ==================== CANVAS RENDERING ====================
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    let dpr = 1;

    function resizeCanvas() {
        const wrap = canvas.parentElement;
        if (!wrap) return;
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (w <= 0 || h <= 0) return;

        const scale = Math.min(w / LOGICAL_W, h / LOGICAL_H);
        const cssW = Math.floor(LOGICAL_W * scale);
        const cssH = Math.floor(LOGICAL_H * scale);
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        canvas.width = Math.floor(LOGICAL_W * dpr);
        canvas.height = Math.floor(LOGICAL_H * dpr);
    }

    function renderGame(nowMs) {
        if (state.screen !== 'game') return;
        const t = nowMs * 0.001;
        ctx.save();
        ctx.scale(dpr, dpr);

        // 1. Pre-rendered terrain
        ctx.drawImage(terrainCanvas, 0, 0);

        // 2. Decorative galleys on Golden Horn (row 0)
        for (let i = 0; i < 3; i++) {
            const gx = ((t * 18 + i * 320) % (LOGICAL_W + 120)) - 60;
            const gy = 26 + Math.sin(t * 2 + i) * 3;
            ctx.save();
            ctx.translate(gx, gy);
            ctx.fillStyle = '#5c3820';
            ctx.beginPath();
            ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.lineTo(14, 10); ctx.lineTo(-14, 10); ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#f4e6c8';
            ctx.beginPath();
            ctx.moveTo(0, -16); ctx.lineTo(12, -2); ctx.lineTo(0, -2); ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // 3. Mehter pulsing aura rings
        for (const tw of state.towers) {
            if (tw.type !== 'mehter') continue;
            const lv = TOWERS.mehter.levels[tw.level - 1];
            const pulse = (t * 0.7) % 1;
            ctx.strokeStyle = `rgba(235, 196, 102, ${0.42 * (1 - pulse)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(tw.x, tw.y, lv.range * (0.35 + 0.65 * pulse), 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(212, 168, 67, 0.28)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(tw.x, tw.y, lv.range, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 4. Placement preview or Ships over Land lane preview
        if (state.hoverCell) {
            const { col, row } = state.hoverCell;
            if (state.selectedTowerType && col >= 0 && col < COLS && row >= 0 && row < ROWS) {
                const def = TOWERS[state.selectedTowerType];
                const canBuild = buildableGrid[row][col] && !state.towers.some((tw) => tw.col === col && tw.row === row);
                ctx.fillStyle = canBuild ? 'rgba(70, 184, 119, 0.35)' : 'rgba(226, 75, 75, 0.38)';
                ctx.fillRect(col * TILE, row * TILE, TILE, TILE);
                ctx.strokeStyle = canBuild ? '#46b877' : '#e24b4b';
                ctx.lineWidth = 2;
                ctx.strokeRect(col * TILE + 1, row * TILE + 1, TILE - 2, TILE - 2);

                ctx.strokeStyle = canBuild ? 'rgba(248, 223, 160, 0.5)' : 'rgba(226, 75, 75, 0.35)';
                ctx.beginPath();
                ctx.arc(col * TILE + TILE / 2, row * TILE + TILE / 2, def.levels[0].range, 0, Math.PI * 2);
                ctx.stroke();
            } else if (state.armedPower === 'ships') {
                const y = Math.max(TILE + 20, Math.min(LOGICAL_H - 20, row * TILE + TILE / 2));
                ctx.fillStyle = 'rgba(235, 196, 102, 0.2)';
                ctx.fillRect(0, y - 38, LOGICAL_W, 76);
                ctx.strokeStyle = '#f8dfa0';
                ctx.setLineDash([8, 6]);
                ctx.strokeRect(0, y - 38, LOGICAL_W, 76);
                ctx.setLineDash([]);
            }
        }

        // 5. Selected tower range ring
        if (state.selectedTower) {
            const tw = state.selectedTower;
            const lv = TOWERS[tw.type].levels[tw.level - 1];
            ctx.strokeStyle = 'rgba(248, 223, 160, 0.6)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(tw.x, tw.y, lv.range, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 6. Towers
        for (const tw of state.towers) {
            drawTowerSprite(ctx, tw.type, tw.level, tw.x, tw.y, tw.angle);
        }

        // 7. Enemies
        const frozen = state.powers.decree.activeTimer > 0 || state.powers.mehter.stunTimer > 0;
        for (const e of state.enemies) {
            // Slow / Freeze ring under feet
            if (frozen || e.slowFactor > 0) {
                ctx.strokeStyle = frozen ? '#67e8f9' : '#f59e0b';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(e.x, e.y + 15, e.type === 'boss' ? 18 : 12, 5, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
            drawEnemySprite(ctx, e.type, e.x, e.y, e.dir, e.walkPhase, e.type === 'boss' ? 1.45 : 1);

            // Health bar when damaged (or always for boss)
            if (e.hp < e.maxHp || e.type === 'boss') {
                const bw = e.type === 'boss' ? 46 : 26;
                const bh = e.type === 'boss' ? 6 : 4;
                const bx = e.x - bw / 2;
                const by = e.y - (e.type === 'boss' ? 34 : 23);
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
                ctx.fillStyle = e.type === 'boss' ? '#e24b4b' : '#46b877';
                ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
            }
        }

        // 8. Projectiles
        for (const p of state.projectiles) {
            ctx.fillStyle = p.kind === 'cannon' ? '#1e2430' : p.kind === 'sipahi' ? '#f8dfa0' : '#ffd166';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.kind === 'cannon' ? 5.5 : 3, 0, Math.PI * 2);
            ctx.fill();
            if (p.kind === 'cannon') {
                ctx.strokeStyle = '#f59e0b';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
        }

        // 9. Ships over Land Galley
        for (const g of state.galleys) {
            ctx.save();
            ctx.translate(g.x, g.y);
            ctx.fillStyle = 'rgba(235, 196, 102, 0.25)';
            ctx.fillRect(-50, -38, 100, 76);
            ctx.fillStyle = '#6c3e20';
            ctx.beginPath();
            ctx.moveTo(-42, 6); ctx.lineTo(44, 6); ctx.lineTo(28, 22); ctx.lineTo(-30, 22); ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#f8dfa0';
            ctx.lineWidth = 2;
            ctx.stroke();
            // Sail with crescent
            ctx.fillStyle = '#9f2030';
            ctx.beginPath();
            ctx.moveTo(-4, -32); ctx.lineTo(26, 2); ctx.lineTo(-4, 2); ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // 10. Particles & Floating Text
        for (const pt of state.particles) {
            const alpha = Math.max(0, pt.life / pt.maxLife);
            if (pt.kind === 'ring') {
                const r = pt.radius * (1 - alpha * 0.6);
                ctx.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
                ctx.stroke();
            } else if (pt.kind === 'spark') {
                ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 3 * alpha, 0, Math.PI * 2);
                ctx.fill();
            } else if (pt.kind === 'text') {
                ctx.font = 'bold 14px Cinzel, serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = pt.color;
                ctx.globalAlpha = alpha;
                ctx.fillText(pt.text, pt.x, pt.y);
                ctx.globalAlpha = 1;
            }
        }

        ctx.restore();
    }

    // ==================== INPUT & EVENTS ====================
    function canvasCoords(ev) {
        const rect = canvas.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / rect.width) * LOGICAL_W;
        const y = ((ev.clientY - rect.top) / rect.height) * LOGICAL_H;
        return { x, y, col: Math.floor(x / TILE), row: Math.floor(y / TILE) };
    }

    canvas.addEventListener('pointermove', (ev) => {
        state.hoverCell = canvasCoords(ev);
    });

    canvas.addEventListener('pointerleave', () => {
        state.hoverCell = null;
    });

    canvas.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        cancelSelection();
    });

    canvas.addEventListener('pointerdown', (ev) => {
        AudioSys.initOnGesture();
        if (ev.button === 2) {
            cancelSelection();
            return;
        }
        if (state.paused || state.ended) return;
        const pos = canvasCoords(ev);
        state.hoverCell = pos;

        if (state.armedPower === 'ships') {
            launchGalley(pos.y);
            return;
        }

        if (state.selectedTowerType) {
            placeTower(pos.col, pos.row);
            return;
        }

        // Tap placed tower to inspect
        const clicked = state.towers.find((tw) => tw.col === pos.col && tw.row === pos.row);
        state.selectedTower = clicked || null;
        updateHUD();
    });

    // Global first-gesture audio unlock
    ['pointerdown', 'keydown'].forEach((evt) => {
        window.addEventListener(evt, () => AudioSys.initOnGesture(), { once: true });
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
        const key = ev.key.toUpperCase();
        if (key === 'M') {
            toggleMusic();
            return;
        }
        if (state.screen !== 'game') return;

        if (key === '1') selectTowerType('janissary');
        else if (key === '2') selectTowerType('sipahi');
        else if (key === '3') selectTowerType('cannon');
        else if (key === '4') selectTowerType('mehter');
        else if (key === 'Q') triggerPower('command');
        else if (key === 'W') triggerPower('decree');
        else if (key === 'E') triggerPower('ships');
        else if (key === 'R') triggerPower('mehter');
        else if (ev.code === 'Space') {
            ev.preventDefault();
            startNextWave();
        } else if (key === 'U') {
            upgradeSelectedTower();
        } else if (ev.key === 'Escape') {
            cancelSelection();
        } else if (key === 'P') {
            togglePause();
        }
    });

    function togglePause(forcePause) {
        if (state.ended || state.screen !== 'game') return;
        state.paused = typeof forcePause === 'boolean' ? forcePause : !state.paused;
        document.getElementById('modal-pause').hidden = !state.paused;
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && state.screen === 'game' && !state.ended) {
            togglePause(true);
        }
    });

    window.addEventListener('resize', resizeCanvas);

    // Button wiring
    document.getElementById('btn-play').addEventListener('click', () => {
        resetGame();
        showScreen('game');
    });
    document.getElementById('btn-howto').addEventListener('click', () => showScreen('howto'));
    document.getElementById('btn-units').addEventListener('click', () => showScreen('units'));
    document.getElementById('btn-history').addEventListener('click', () => showScreen('history'));
    document.getElementById('btn-settings').addEventListener('click', () => showScreen('settings'));
    document.querySelectorAll('[data-nav="home"]').forEach((b) => {
        b.addEventListener('click', () => showScreen('home'));
    });

    document.getElementById('hud-menu-btn').addEventListener('click', () => togglePause(true));
    document.getElementById('hud-music-btn').addEventListener('click', toggleMusic);
    document.getElementById('hud-speed-btn').addEventListener('click', () => {
        state.speed = state.speed === 1 ? 2 : 1;
        updateHUD();
    });
    document.getElementById('btn-start-wave').addEventListener('click', startNextWave);

    document.getElementById('insp-upgrade-btn').addEventListener('click', upgradeSelectedTower);
    document.getElementById('insp-sell-btn').addEventListener('click', sellSelectedTower);
    document.getElementById('insp-close-btn').addEventListener('click', () => {
        state.selectedTower = null;
        updateHUD();
    });

    document.getElementById('pause-resume-btn').addEventListener('click', () => togglePause(false));
    document.getElementById('pause-music-btn').addEventListener('click', toggleMusic);
    document.getElementById('pause-restart-btn').addEventListener('click', () => {
        resetGame();
    });
    document.getElementById('pause-menu-btn').addEventListener('click', () => {
        state.paused = false;
        document.getElementById('modal-pause').hidden = true;
        showScreen('home');
    });

    document.getElementById('end-again-btn').addEventListener('click', () => {
        resetGame();
    });
    document.getElementById('end-menu-btn').addEventListener('click', () => {
        document.getElementById('modal-end').hidden = true;
        showScreen('home');
    });

    document.getElementById('settings-music-toggle').addEventListener('click', toggleMusic);
    document.getElementById('settings-volume-slider').addEventListener('input', (ev) => {
        settings.musicVolume = Number(ev.target.value) / 100;
        saveSettings();
        syncMusicUI();
        AudioSys.updateMusicVolume();
    });
    document.getElementById('settings-sfx-toggle').addEventListener('click', () => {
        settings.sfxEnabled = !settings.sfxEnabled;
        saveSettings();
        syncMusicUI();
    });

    // ==================== MAIN LOOP ====================
    let lastTime = performance.now();
    function loop(now) {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        updateGame(dt);
        renderGame(now);
        requestAnimationFrame(loop);
    }

    // Boot
    loadSettings();
    syncMusicUI();
    renderUnitsPage();
    buildDock();
    showScreen('home');
    requestAnimationFrame(loop);
})();
