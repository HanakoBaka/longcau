(() => {
    'use strict';

    /* =========================================================================
       0. HẰNG SỐ CHUẨN SÂN BWF & BẢNG MÀU TỦ ĐỒ (HÀI HÒA, DỊU MẮT, RÕ NÉT)
       ========================================================================= */
    const BWF = {
        LENGTH: 13.40,
        HALF_LENGTH: 6.70,
        DOUBLES_WIDTH: 6.10,
        DOUBLES_HALF_W: 3.05,
        SINGLES_WIDTH: 5.18,
        SINGLES_HALF_W: 2.59,
        SHORT_SERVICE: 1.98,
        LONG_SERVICE_OFFSET: 0.76,
        NET_CENTER_H: 1.524,
        NET_POST_H: 1.55,
        EYE_HEIGHT: 1.63
    };

    const PALETTES = {
        court: [
            { id: 'emerald', name: 'Xanh Lục BWF',  hex: '#1c5743', outer: '#12362a' },
            { id: 'sage',    name: 'Xanh Rêu Dịu',  hex: '#245a4e', outer: '#163831' },
            { id: 'ocean',   name: 'Xanh Biển Sâu', hex: '#1a4963', outer: '#112e40' },
            { id: 'slate',   name: 'Xám Xanh Cozy', hex: '#294250', outer: '#1a2a33' }
        ],
        racket: [
            { id: 'pearl',   name: 'Trắng Ngọc',   hex: 0xd0d9e3 },
            { id: 'mint',    name: 'Xanh Mint',    hex: 0x269972 },
            { id: 'gold',    name: 'Vàng Champ',   hex: 0xc4952b },
            { id: 'crimson', name: 'Đỏ Thể Thao',  hex: 0xba4c4c },
            { id: 'carbon',  name: 'Đen Carbon',   hex: 0x293342 }
        ],
        strings: [
            { id: 'neon',   name: 'Vàng Chanh',    hex: 0xb1c76b },
            { id: 'sky',    name: 'Xanh Thiên',    hex: 0x3992bd },
            { id: 'coral',  name: 'Cam San Hô',    hex: 0xcb7a44 },
            { id: 'pink',   name: 'Hồng Phấn',     hex: 0xc06892 },
            { id: 'white',  name: 'Trắng Cổ Điển', hex: 0xcbd5df }
        ],
        wristband: [
            { id: 'sky',     name: 'Xanh Thiên',   hex: 0x2d87b3 },
            { id: 'emerald', name: 'Xanh Lục',     hex: 0x178561 },
            { id: 'coral',   name: 'Đỏ Cam',       hex: 0xbd5665 },
            { id: 'gold',    name: 'Vàng Nổi',     hex: 0xc29125 },
            { id: 'obsidian',name: 'Đen Thể Thao', hex: 0x1d2734 },
            { id: 'white',   name: 'Trắng Tinh',   hex: 0xced6de }
        ],
        playerShirt: [
            { id: 'sky',    name: 'Xanh Thiên',    hex: 0x2d87b3 },
            { id: 'mint',   name: 'Xanh Bạc Hà',   hex: 0x188562 },
            { id: 'cobalt', name: 'Xanh Cobalt',   hex: 0x3164ad },
            { id: 'coral',  name: 'Đỏ Cam',        hex: 0xbd4b4b },
            { id: 'violet', name: 'Tím Than',      hex: 0x674bad },
            { id: 'amber',  name: 'Vàng Nghệ',     hex: 0xbd7b1e }
        ],
        aiShirt: [
            { id: 'coral',  name: 'Đỏ Cam',        hex: 0xbd4b4b },
            { id: 'cobalt', name: 'Xanh Cobalt',   hex: 0x3164ad },
            { id: 'violet', name: 'Tím Than',      hex: 0x674bad },
            { id: 'amber',  name: 'Vàng Nghệ',     hex: 0xbd7b1e },
            { id: 'mint',   name: 'Xanh Bạc Hà',   hex: 0x188562 }
        ]
    };

    const findShirtPalette = (id, preferPlayer = false) => {
        const primary = preferPlayer ? PALETTES.playerShirt : PALETTES.aiShirt;
        const secondary = preferPlayer ? PALETTES.aiShirt : PALETTES.playerShirt;
        return primary.find((s) => s.id === id)
            || secondary.find((s) => s.id === id)
            || primary[0];
    };

    const DEFAULT_KEYBINDS = {
        moveUp: 'KeyW',
        moveDown: 'KeyS',
        moveLeft: 'KeyA',
        moveRight: 'KeyD',
        dashJump: 'Space',
        slowMoHold: 'ShiftLeft',
        slowMoToggle: 'KeyQ',
        pause: 'KeyP',
        restart: 'KeyR'
    };

    const KEYBIND_LABELS = [
        { action: 'moveUp',       label: 'Di chuyển lên (tiến lưới)' },
        { action: 'moveDown',     label: 'Di chuyển xuống (lùi sâu)' },
        { action: 'moveLeft',     label: 'Di chuyển sang trái' },
        { action: 'moveRight',    label: 'Di chuyển sang phải' },
        { action: 'dashJump',     label: 'Lướt nhanh / Nhảy đập (Jump Smash)' },
        { action: 'slowMoHold',   label: 'Làm chậm thời gian (Giữ)' },
        { action: 'slowMoToggle', label: 'Làm chậm thời gian (Bật/Tắt)' },
        { action: 'pause',        label: 'Tạm dừng & Mở cài đặt' },
        { action: 'restart',      label: 'Đánh lại nhanh ván đấu' }
    ];

    /* =========================================================================
       1. STORAGE MODULE — Lưu cấu hình, Tủ đồ & Thống kê offline (localStorage)
       ========================================================================= */
    const StorageModule = {
        KEY: 'fpv_badminton_3d_v2',
        defaults() {
            return {
                mouseSensitivity: 1.0,
                autoTrackStrength: 0.75,
                volume: 0.70,
                bgmVolume: 0.45,
                bgmMode: 'all',
                matchFormat: '1v1',
                targetPoints: 21,
                serveTimeLimit: 8,
                aiDifficulty: 'medium',
                cosmetics: {
                    venue: 'indoor',
                    court: 'emerald',
                    playerGender: 'male',
                    playerShirt: 'sky',
                    racket: 'pearl',
                    strings: 'neon',
                    wristband: 'sky',
                    playerCustom: {
                        rotY: 0,
                        height: 1.72,
                        colorMode: 'auto_kit'
                    },
                    aiGender: 'male',
                    aiShirt: 'coral',
                    aiRacket: 'pearl',
                    aiStrings: 'neon',
                    aiWristband: 'coral',
                    aiCustom: {
                        rotY: 0,
                        height: 1.72,
                        colorMode: 'auto_kit'
                    }
                },
                keybinds: { ...DEFAULT_KEYBINDS },
                stats: {
                    wins: 0,
                    losses: 0,
                    bestRally: 0,
                    totalSmashes: 0,
                    beatenDifficulties: []
                }
            };
        },
        load() {
            const base = this.defaults();
            try {
                const raw = localStorage.getItem(this.KEY);
                if (!raw) return base;
                const parsed = JSON.parse(raw);
                const mergedCosmetics = { ...base.cosmetics, ...(parsed.cosmetics || {}) };
                if (parsed.cosmetics && parsed.cosmetics.accent) {
                    if (!parsed.cosmetics.strings) mergedCosmetics.strings = parsed.cosmetics.accent;
                    if (!parsed.cosmetics.wristband) mergedCosmetics.wristband = parsed.cosmetics.accent;
                }
                return {
                    ...base,
                    ...parsed,
                    cosmetics: {
                        ...mergedCosmetics,
                        playerCustom: {
                            ...base.cosmetics.playerCustom,
                            ...((parsed.cosmetics && parsed.cosmetics.playerCustom) || {})
                        },
                        aiCustom: {
                            ...base.cosmetics.aiCustom,
                            ...((parsed.cosmetics && parsed.cosmetics.aiCustom) || {})
                        }
                    },
                    keybinds: { ...base.keybinds, ...(parsed.keybinds || {}) },
                    stats: {
                        ...base.stats,
                        ...(parsed.stats || {}),
                        beatenDifficulties: Array.isArray(parsed.stats && parsed.stats.beatenDifficulties)
                            ? parsed.stats.beatenDifficulties
                            : []
                    }
                };
            } catch (e) {
                return base;
            }
        },
        save(data) {
            try {
                localStorage.setItem(this.KEY, JSON.stringify(data));
            } catch (e) {
                // Bỏ qua nếu bộ nhớ cục bộ bị giới hạn
            }
        }
    };

    /* =========================================================================
       2. MODEL CACHE DB — Lưu trữ mô hình 3D (.FBX / .GLB) & Texture trong IndexedDB
       ========================================================================= */
    const ModelCacheDB = {
        DB_NAME: 'longcau_3d_models_v1',
        STORE_NAME: 'assets',
        _open() {
            return new Promise((resolve, reject) => {
                if (typeof indexedDB === 'undefined') {
                    reject(new Error('IndexedDB không khả dụng'));
                    return;
                }
                const req = indexedDB.open(this.DB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(this.STORE_NAME)) {
                        db.createObjectStore(this.STORE_NAME);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error || new Error('Không thể mở IndexedDB'));
            });
        },
        async set(key, value) {
            try {
                const db = await this._open();
                return await new Promise((resolve, reject) => {
                    const tx = db.transaction(this.STORE_NAME, 'readwrite');
                    tx.objectStore(this.STORE_NAME).put(value, key);
                    tx.oncomplete = () => resolve(true);
                    tx.onerror = () => reject(tx.error);
                });
            } catch (e) {
                return false;
            }
        },
        async get(key) {
            try {
                const db = await this._open();
                return await new Promise((resolve, reject) => {
                    const tx = db.transaction(this.STORE_NAME, 'readonly');
                    const req = tx.objectStore(this.STORE_NAME).get(key);
                    req.onsuccess = () => resolve(req.result || null);
                    req.onerror = () => reject(req.error);
                });
            } catch (e) {
                return null;
            }
        },
        async remove(key) {
            try {
                const db = await this._open();
                return await new Promise((resolve, reject) => {
                    const tx = db.transaction(this.STORE_NAME, 'readwrite');
                    tx.objectStore(this.STORE_NAME).delete(key);
                    tx.oncomplete = () => resolve(true);
                    tx.onerror = () => reject(tx.error);
                });
            } catch (e) {
                return false;
            }
        }
    };

    /* =========================================================================
       3. AUDIO MODULE — Tổng hợp âm thanh cầu lông & nhạc nền 100% Web Audio API
       ========================================================================= */
    const AudioModule = {
        ctx: null,
        masterGain: null,
        sfxGain: null,
        bgmGain: null,
        bgmFilter: null,
        volume: 0.70,
        bgmVolume: 0.45,
        bgmMode: 'all',
        currentTrack: 'menu',
        isPaused: false,
        slowMo: false,
        _bgmTimer: null,
        _bgmStep: 0,
        _noiseBuffer: null,

        init(volume = 0.70, bgmVolume = 0.45, bgmMode = 'all') {
            this.volume = volume;
            this.bgmVolume = bgmVolume;
            this.bgmMode = bgmMode;
        },

        _ensureContext() {
            if (this.ctx) return true;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return false;
            try {
                this.ctx = new AudioCtx();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = 1.0;
                this.masterGain.connect(this.ctx.destination);

                this.sfxGain = this.ctx.createGain();
                this.sfxGain.gain.value = this.volume;
                this.sfxGain.connect(this.masterGain);

                this.bgmFilter = this.ctx.createBiquadFilter();
                this.bgmFilter.type = 'lowpass';
                this.bgmFilter.frequency.value = 2600;

                this.bgmGain = this.ctx.createGain();
                this.bgmGain.gain.value = this._calcBGMGain();
                this.bgmFilter.connect(this.bgmGain);
                this.bgmGain.connect(this.masterGain);

                const bufLen = Math.floor(this.ctx.sampleRate * 0.25);
                this._noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
                const data = this._noiseBuffer.getChannelData(0);
                for (let i = 0; i < bufLen; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                this._startBGMLoop();
                return true;
            } catch (e) {
                return false;
            }
        },

        unlock() {
            if (!this._ensureContext()) return;
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            this._updateBGMGain();
        },

        _calcBGMGain() {
            if (this.bgmMode === 'off' || this.bgmVolume <= 0.001) return 0;
            if (this.bgmMode === 'menu' && this.currentTrack === 'match') return 0;
            const pauseMul = this.isPaused ? 0.45 : 1.0;
            return this.bgmVolume * 0.18 * pauseMul;
        },

        _updateBGMGain() {
            if (!this.ctx || !this.bgmGain) return;
            const now = this.ctx.currentTime;
            this.bgmGain.gain.cancelScheduledValues(now);
            this.bgmGain.gain.setTargetAtTime(this._calcBGMGain(), now, 0.08);
        },

        setVolume(v) {
            this.volume = Math.max(0, Math.min(1, v));
            if (this.sfxGain && this.ctx) {
                this.sfxGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
            }
        },

        setBGMVolume(v) {
            this.bgmVolume = Math.max(0, Math.min(1, v));
            this._updateBGMGain();
        },

        setBGMMode(mode) {
            this.bgmMode = mode;
            this._updateBGMGain();
        },

        setBGMTrack(track, paused = false) {
            this.currentTrack = track;
            this.isPaused = !!paused;
            this._updateBGMGain();
        },

        setBGMSlowMo(active) {
            this.slowMo = !!active;
            if (this.ctx && this.bgmFilter) {
                const targetFreq = this.slowMo ? 520 : 2600;
                this.bgmFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.10);
            }
        },

        _startBGMLoop() {
            if (this._bgmTimer) return;
            const menuChords = [
                [261.63, 329.63, 392.00],
                [220.00, 261.63, 329.63],
                [174.61, 220.00, 261.63],
                [196.00, 246.94, 293.66]
            ];
            const matchBass = [130.81, 130.81, 164.81, 196.00, 146.83, 146.83, 174.61, 196.00];

            this._bgmTimer = setInterval(() => {
                if (!this.ctx || this.ctx.state !== 'running') return;
                if (this._calcBGMGain() <= 0.001) return;

                const now = this.ctx.currentTime;
                const step = this._bgmStep++;

                if (this.currentTrack === 'match') {
                    const freq = matchBass[step % matchBass.length] * (this.slowMo ? 0.75 : 1.0);
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now);
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.exponentialRampToValueAtTime(0.24, now + 0.02);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                    osc.connect(g);
                    g.connect(this.bgmFilter);
                    osc.start(now);
                    osc.stop(now + 0.26);
                } else if (step % 4 === 0) {
                    const chord = menuChords[Math.floor(step / 4) % menuChords.length];
                    chord.forEach((f, idx) => {
                        const osc = this.ctx.createOscillator();
                        const g = this.ctx.createGain();
                        osc.type = idx === 0 ? 'sine' : 'triangle';
                        osc.frequency.setValueAtTime(f, now);
                        g.gain.setValueAtTime(0.001, now);
                        g.gain.linearRampToValueAtTime(0.09, now + 0.12);
                        g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
                        osc.connect(g);
                        g.connect(this.bgmFilter);
                        osc.start(now);
                        osc.stop(now + 1.2);
                    });
                }
            }, 320);
        },

        _playTone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.25) {
            if (!this._ensureContext() || !this.sfxGain || this.volume <= 0.001) return;
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freqStart, now);
            if (freqEnd !== freqStart) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
            }
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(now);
            osc.stop(now + duration + 0.02);
        },

        _playNoise(filterFreq, q, duration, gainPeak = 0.22) {
            if (!this._ensureContext() || !this._noiseBuffer || !this.sfxGain || this.volume <= 0.001) return;
            const now = this.ctx.currentTime;
            const src = this.ctx.createBufferSource();
            src.buffer = this._noiseBuffer;
            const flt = this.ctx.createBiquadFilter();
            flt.type = 'bandpass';
            flt.frequency.setValueAtTime(filterFreq, now);
            flt.Q.value = q;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(gainPeak, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + duration);
            src.connect(flt);
            flt.connect(g);
            g.connect(this.sfxGain);
            src.start(now);
            src.stop(now + duration + 0.02);
        },

        playHit(kind = 'clear', isHeavy = false) {
            const smash = isHeavy || kind === 'smash' || kind === 'jump_smash' || kind === 'net_kill';
            const soft = kind === 'drop' || kind === 'slice_drop' || kind === 'defend_block' || kind === 'serve_short';
            if (smash) {
                this._playNoise(1850, 1.8, 0.14, 0.55);
                this._playTone(340, 88, 0.13, 'triangle', 0.45);
                this._playTone(960, 420, 0.07, 'sine', 0.22);
            } else if (soft) {
                this._playNoise(1350, 2.2, 0.07, 0.22);
                this._playTone(540, 240, 0.07, 'sine', 0.18);
            } else {
                this._playNoise(1600, 2.0, 0.10, 0.34);
                this._playTone(460, 165, 0.09, 'triangle', 0.28);
            }
        },

        playScore(playerWon) {
            if (playerWon) {
                this._playTone(523.25, 523.25, 0.12, 'triangle', 0.22);
                setTimeout(() => this._playTone(659.25, 659.25, 0.14, 'triangle', 0.24), 90);
                setTimeout(() => this._playTone(783.99, 783.99, 0.22, 'triangle', 0.26), 185);
            } else {
                this._playTone(330, 280, 0.16, 'sine', 0.20);
                setTimeout(() => this._playTone(247, 196, 0.24, 'sine', 0.22), 130);
            }
        },

        playDeuceChime() {
            this._playTone(880, 880, 0.14, 'sine', 0.20);
            setTimeout(() => this._playTone(1174.66, 1174.66, 0.28, 'sine', 0.22), 120);
        },

        playSlowMo(active) {
            if (active) this._playTone(520, 180, 0.20, 'sine', 0.20);
            else this._playTone(220, 480, 0.15, 'sine', 0.16);
        },

        playJump() {
            this._playTone(180, 390, 0.14, 'sine', 0.18);
            this._playNoise(900, 1.0, 0.09, 0.12);
        },

        playDash() {
            this._playNoise(1200, 0.9, 0.12, 0.24);
            this._playTone(260, 140, 0.10, 'sine', 0.14);
        },

        playServeTick(urgent = false) {
            this._playTone(urgent ? 980 : 720, urgent ? 980 : 720, 0.07, 'square', urgent ? 0.16 : 0.10);
        },

        playFaultWhistle() {
            this._playTone(1320, 980, 0.26, 'sawtooth', 0.16);
        },

        playPostHit() {
            this._playTone(840, 620, 0.16, 'triangle', 0.26);
        },

        playNetTape() {
            this._playNoise(2200, 1.5, 0.09, 0.28);
            this._playTone(420, 220, 0.08, 'sine', 0.16);
        },

        playNetHit() {
            this._playNoise(820, 1.2, 0.13, 0.30);
            this._playTone(190, 95, 0.11, 'sine', 0.20);
        },

        playFloorBounce() {
            this._playTone(170, 75, 0.08, 'sine', 0.22);
            this._playNoise(650, 1.4, 0.05, 0.12);
        }
    };

    /* =========================================================================
       4. TEXTURE MODULE — Sinh họa tiết 2D/PBR sắc nét (không cần tải ảnh ngoài)
       ========================================================================= */
    const TextureModule = {
        _makeCanvas(w, h) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            return c;
        },

        createCourtTexture(courtPal) {
            const w = 1024;
            const h = 2048;
            const c = this._makeCanvas(w, h);
            const ctx = c.getContext('2d');

            ctx.fillStyle = courtPal.outer || '#12362a';
            ctx.fillRect(0, 0, w, h);

            const courtW = w * 0.85;
            const courtH = h * 0.91;
            const ox = (w - courtW) * 0.5;
            const oy = (h - courtH) * 0.5;

            ctx.fillStyle = courtPal.hex || '#1c5743';
            ctx.fillRect(ox, oy, courtW, courtH);

            ctx.fillStyle = 'rgba(255,255,255,0.015)';
            for (let i = 0; i < 4200; i++) {
                ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
            }

            const pxPerMeterX = courtW / BWF.DOUBLES_WIDTH;
            const pxPerMeterZ = courtH / BWF.LENGTH;
            const lw = Math.max(4, Math.round(0.045 * pxPerMeterX));

            ctx.strokeStyle = '#d2dfd9';
            ctx.lineWidth = lw;

            ctx.strokeRect(ox + lw * 0.5, oy + lw * 0.5, courtW - lw, courtH - lw);

            const singlesInset = ((BWF.DOUBLES_WIDTH - BWF.SINGLES_WIDTH) * 0.5) * pxPerMeterX;
            ctx.beginPath();
            ctx.moveTo(ox + singlesInset, oy);
            ctx.lineTo(ox + singlesInset, oy + courtH);
            ctx.moveTo(ox + courtW - singlesInset, oy);
            ctx.lineTo(ox + courtW - singlesInset, oy + courtH);

            const midY = h * 0.5;
            const shortOff = BWF.SHORT_SERVICE * pxPerMeterZ;
            ctx.moveTo(ox, midY - shortOff);
            ctx.lineTo(ox + courtW, midY - shortOff);
            ctx.moveTo(ox, midY + shortOff);
            ctx.lineTo(ox + courtW, midY + shortOff);

            const longOff = BWF.LONG_SERVICE_OFFSET * pxPerMeterZ;
            ctx.moveTo(ox, oy + longOff);
            ctx.lineTo(ox + courtW, oy + longOff);
            ctx.moveTo(ox, oy + courtH - longOff);
            ctx.lineTo(ox + courtW, oy + courtH - longOff);

            const midX = w * 0.5;
            ctx.moveTo(midX, oy);
            ctx.lineTo(midX, midY - shortOff);
            ctx.moveTo(midX, midY + shortOff);
            ctx.lineTo(midX, oy + courtH);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(210, 223, 217, 0.28)';
            ctx.lineWidth = Math.max(2, lw * 0.5);
            ctx.beginPath();
            ctx.moveTo(ox, midY);
            ctx.lineTo(ox + courtW, midY);
            ctx.stroke();

            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            tex.anisotropy = 8;
            return tex;
        },

        createCourtBumpTexture() {
            const c = this._makeCanvas(256, 256);
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 6500; i++) {
                const v = 112 + Math.floor(Math.random() * 32);
                ctx.fillStyle = `rgb(${v},${v},${v})`;
                ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
            }
            const tex = new THREE.CanvasTexture(c);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(16, 28);
            return tex;
        },

        createWoodFloorTexture() {
            const c = this._makeCanvas(512, 512);
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#36261b';
            ctx.fillRect(0, 0, 512, 512);
            const rows = 16;
            const rowH = 512 / rows;
            for (let r = 0; r < rows; r++) {
                const y = r * rowH;
                let x = (r % 2) * -64;
                while (x < 512) {
                    const plankW = 96 + ((r * 37 + Math.abs(x)) % 48);
                    const shade = 46 + ((r * 19 + Math.abs(x) * 3) % 16);
                    ctx.fillStyle = `rgb(${shade + 21}, ${shade + 6}, ${shade - 8})`;
                    ctx.fillRect(x + 1, y + 1, plankW - 2, rowH - 2);
                    ctx.fillStyle = 'rgba(0,0,0,0.22)';
                    ctx.fillRect(x, y, plankW, 1.5);
                    x += plankW;
                }
            }
            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(7, 8);
            return tex;
        },

        createSkinBumpTexture() {
            const c = this._makeCanvas(128, 128);
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, 128, 128);
            for (let i = 0; i < 1800; i++) {
                const v = 120 + Math.floor(Math.random() * 18);
                ctx.fillStyle = `rgb(${v},${v},${v})`;
                ctx.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
            }
            const tex = new THREE.CanvasTexture(c);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(4, 4);
            return tex;
        },

        createFabricBumpTexture() {
            const c = this._makeCanvas(128, 128);
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#7e7e7e';
            ctx.fillRect(0, 0, 128, 128);
            ctx.strokeStyle = '#929292';
            ctx.lineWidth = 1;
            for (let i = 0; i < 128; i += 4) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, 128);
                ctx.moveTo(0, i);
                ctx.lineTo(128, i);
                ctx.stroke();
            }
            const tex = new THREE.CanvasTexture(c);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(6, 6);
            return tex;
        },

        createArenaEnvMap(renderer, isOutdoor = false) {
            let pmrem = null;
            let envScene = null;
            try {
                pmrem = new THREE.PMREMGenerator(renderer);
                pmrem.compileEquirectangularShader();
                envScene = new THREE.Scene();
                envScene.background = new THREE.Color(isOutdoor ? 0x678dad : 0x1a2635);

                if (isOutdoor) {
                    const sun = new THREE.Mesh(
                        new THREE.SphereGeometry(2.5, 12, 12),
                        new THREE.MeshBasicMaterial({ color: 0xe8d7b2 })
                    );
                    sun.position.set(10, 12, -12);
                    envScene.add(sun);
                    const ground = new THREE.Mesh(
                        new THREE.PlaneGeometry(40, 40),
                        new THREE.MeshBasicMaterial({ color: 0x2d5232 })
                    );
                    ground.rotation.x = -Math.PI / 2;
                    ground.position.y = -4;
                    envScene.add(ground);
                } else {
                    const lightMat = new THREE.MeshBasicMaterial({ color: 0xb2c4d6 });
                    [-5, 0, 5].forEach((lx) => {
                        [-5, 5].forEach((lz) => {
                            const panel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 0.9), lightMat);
                            panel.position.set(lx, 7, lz);
                            envScene.add(panel);
                        });
                    });
                }

                const rt = pmrem.fromScene(envScene, 0.04);
                return rt.texture;
            } catch (e) {
                return null;
            } finally {
                if (envScene) {
                    const geos = new Set();
                    const mats = new Set();
                    envScene.traverse((obj) => {
                        if (obj.geometry) geos.add(obj.geometry);
                        if (obj.material) {
                            const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
                            arr.forEach((m) => { if (m) mats.add(m); });
                        }
                    });
                    geos.forEach((g) => g.dispose());
                    mats.forEach((m) => m.dispose());
                }
                if (pmrem) pmrem.dispose();
            }
        },

        createShadowBlobTexture() {
            const c = this._makeCanvas(128, 128);
            const ctx = c.getContext('2d');
            const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
            grad.addColorStop(0, 'rgba(5, 8, 14, 0.56)');
            grad.addColorStop(0.55, 'rgba(5, 8, 14, 0.24)');
            grad.addColorStop(1, 'rgba(5, 8, 14, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 128, 128);
            return new THREE.CanvasTexture(c);
        },

        createBannerTexture(text, accentColor = '#148a64') {
            const c = this._makeCanvas(1024, 160);
            const ctx = c.getContext('2d');
            const grad = ctx.createLinearGradient(0, 0, 1024, 0);
            grad.addColorStop(0, '#101b27');
            grad.addColorStop(0.5, '#18283b');
            grad.addColorStop(1, '#101b27');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 1024, 160);

            ctx.fillStyle = accentColor;
            ctx.fillRect(0, 0, 1024, 10);
            ctx.fillRect(0, 150, 1024, 10);

            ctx.font = '800 50px "Barlow Condensed", "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#d1dce6';
            ctx.fillText(text, 512, 82);

            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            return tex;
        },

        createSkyDomeTexture() {
            const c = this._makeCanvas(512, 256);
            const ctx = c.getContext('2d');
            const grad = ctx.createLinearGradient(0, 0, 0, 256);
            grad.addColorStop(0, '#386891');
            grad.addColorStop(0.48, '#6290b5');
            grad.addColorStop(0.82, '#a3bdd0');
            grad.addColorStop(1, '#647e60');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 512, 256);
            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            return tex;
        },

        createNetTexture() {
            const c = this._makeCanvas(256, 64);
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, 256, 64);
            ctx.strokeStyle = 'rgba(196, 208, 220, 0.58)';
            ctx.lineWidth = 1.6;
            const step = 12;
            for (let x = 0; x <= 256; x += step) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, 64);
                ctx.stroke();
            }
            for (let y = 0; y <= 64; y += step) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(256, y);
                ctx.stroke();
            }
            const tex = new THREE.CanvasTexture(c);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(16, 2);
            return tex;
        },

        createFeatherSkirtTexture() {
            const c = this._makeCanvas(256, 128);
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, 256, 128);
            const count = 16;
            const fw = 256 / count;
            for (let i = 0; i < count; i++) {
                const cx = (i + 0.5) * fw;
                ctx.fillStyle = 'rgba(232, 233, 226, 0.92)';
                ctx.beginPath();
                ctx.moveTo(cx - fw * 0.42, 6);
                ctx.lineTo(cx + fw * 0.42, 6);
                ctx.lineTo(cx + fw * 0.20, 86);
                ctx.lineTo(cx - fw * 0.20, 86);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = 'rgba(186, 192, 198, 0.88)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(cx, 6);
                ctx.lineTo(cx, 126);
                ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(194, 200, 206, 0.90)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, 74);
            ctx.lineTo(256, 74);
            ctx.moveTo(0, 96);
            ctx.lineTo(256, 96);
            ctx.stroke();

            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            return tex;
        },

        createStringBedTexture(hexColor = 0xb1c76b) {
            const c = this._makeCanvas(256, 256);
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, 256, 256);
            const col = '#' + new THREE.Color(hexColor).getHexString();
            ctx.strokeStyle = col;
            ctx.lineWidth = 2.0;
            const step = 13;
            for (let i = 6; i < 256; i += step) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, 256);
                ctx.moveTo(0, i);
                ctx.lineTo(256, i);
                ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(12, 18, 28, 0.34)';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(92, 96);
            ctx.lineTo(128, 162);
            ctx.lineTo(164, 96);
            ctx.stroke();

            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            return tex;
        },

        createJerseyTexture(hexColor = 0xbd4b4b, isFemale = false) {
            const c = this._makeCanvas(512, 512);
            const ctx = c.getContext('2d');
            const baseCol = new THREE.Color(hexColor);
            const darkCol = baseCol.clone().multiplyScalar(0.66);
            const lightCol = baseCol.clone().lerp(new THREE.Color(0xe2e8f0), 0.16);

            const grad = ctx.createLinearGradient(0, 0, 0, 512);
            grad.addColorStop(0, '#' + lightCol.getHexString());
            grad.addColorStop(0.45, '#' + baseCol.getHexString());
            grad.addColorStop(1, '#' + darkCol.getHexString());
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 512, 512);

            ctx.fillStyle = 'rgba(232, 238, 245, 0.12)';
            ctx.beginPath();
            ctx.moveTo(0, 140);
            ctx.lineTo(512, 65);
            ctx.lineTo(512, 130);
            ctx.lineTo(0, 205);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgba(12, 18, 28, 0.22)';
            ctx.fillRect(0, 0, 512, 34);

            ctx.fillStyle = 'rgba(230, 236, 242, 0.88)';
            ctx.font = '900 104px "Barlow Condensed", "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const num = isFemale ? '07' : '01';
            ctx.fillText(num, 128, 275);
            ctx.fillText(num, 384, 275);

            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            return tex;
        }
    };

    /* =========================================================================
       4A. PHYSICS MODULE — Động lực học cầu lông có lực cản không khí chuẩn
       ========================================================================= */
    const PhysicsModule = {
        GRAVITY: 9.81,
        DRAG_K: 0.21,
        FIXED_STEP: 1 / 120,

        getNetHeightAt(x) {
            const norm = Math.min(1, Math.abs(x) / BWF.DOUBLES_HALF_W);
            return BWF.NET_CENTER_H + (BWF.NET_POST_H - BWF.NET_CENTER_H) * norm * norm;
        },

        stepShuttle(pos, vel, dt) {
            // Tích phân RK2 giữ độ chính xác quỹ đạo khi có lực cản khí động
            const speed1 = Math.hypot(vel.x, vel.y, vel.z);
            const ax1 = -this.DRAG_K * speed1 * vel.x;
            const ay1 = -this.GRAVITY - this.DRAG_K * speed1 * vel.y;
            const az1 = -this.DRAG_K * speed1 * vel.z;

            const halfDt = dt * 0.5;
            const vxM = vel.x + ax1 * halfDt;
            const vyM = vel.y + ay1 * halfDt;
            const vzM = vel.z + az1 * halfDt;
            const speed2 = Math.hypot(vxM, vyM, vzM);

            const ax2 = -this.DRAG_K * speed2 * vxM;
            const ay2 = -this.GRAVITY - this.DRAG_K * speed2 * vyM;
            const az2 = -this.DRAG_K * speed2 * vzM;

            pos.x += vxM * dt;
            pos.y += vyM * dt;
            pos.z += vzM * dt;
            vel.x += ax2 * dt;
            vel.y += ay2 * dt;
            vel.z += az2 * dt;
        },

        predictLanding(pos, vel, maxTime = 4.2) {
            const p = { x: pos.x, y: pos.y, z: pos.z };
            const v = { x: vel.x, y: vel.y, z: vel.z };
            const dt = 0.025;
            let t = 0;
            while (t < maxTime && p.y > 0.02) {
                this.stepShuttle(p, v, dt);
                t += dt;
            }
            return { x: p.x, y: Math.max(0, p.y), z: p.z, time: t };
        },

        solveShotVelocity(startPos, targetX, targetZ, flightTime, minNetMargin = 0.22) {
            // Tìm vận tốc đầu bằng lặp Newton đơn giản trên cùng bộ tích phân lực cản
            let T = Math.max(0.28, Math.min(2.35, flightTime));
            const targetY = 0.03;

            const attemptSolve = (duration) => {
                let vx = (targetX - startPos.x) / duration;
                let vy = (targetY - startPos.y + 0.5 * this.GRAVITY * duration * duration) / duration;
                let vz = (targetZ - startPos.z) / duration;

                for (let iter = 0; iter < 60; iter++) {
                    const p = { x: startPos.x, y: startPos.y, z: startPos.z };
                    const v = { x: vx, y: vy, z: vz };
                    const step = 0.02;
                    let elapsed = 0;
                    while (elapsed < duration) {
                        const dt = Math.min(step, duration - elapsed);
                        this.stepShuttle(p, v, dt);
                        elapsed += dt;
                    }
                    const ex = targetX - p.x;
                    const ey = targetY - p.y;
                    const ez = targetZ - p.z;
                    const gain = 0.92;
                    vx += (ex / duration) * gain;
                    vy += (ey / duration) * gain;
                    vz += (ez / duration) * gain;
                    if (Math.hypot(ex, ey, ez) < 0.04) break;
                }

                // Kiểm tra độ cao khi băng qua lưới z = 0
                let netY = null;
                let netX = startPos.x;
                const cp = { x: startPos.x, y: startPos.y, z: startPos.z };
                const cv = { x: vx, y: vy, z: vz };
                const prevSign = Math.sign(cp.z);
                for (let elapsed = 0; elapsed < duration; elapsed += 0.015) {
                    const px = cp.x;
                    const py = cp.y;
                    const pz = cp.z;
                    this.stepShuttle(cp, cv, 0.015);
                    if (prevSign !== 0 && Math.sign(cp.z) !== prevSign) {
                        const ratio = Math.abs(pz) / (Math.abs(pz) + Math.abs(cp.z) + 1e-6);
                        netY = py + (cp.y - py) * ratio;
                        netX = px + (cp.x - px) * ratio;
                        break;
                    }
                }
                return { vx, vy, vz, netY, netX, duration };
            };

            let best = attemptSolve(T);
            // Tự nâng nhẹ vòng cung nếu quỹ đạo bị chạm lưới ngoài ý muốn
            if (minNetMargin > -0.5 && best.netY !== null) {
                const reqY = this.getNetHeightAt(best.netX) + minNetMargin;
                let retries = 0;
                while (best.netY < reqY && retries < 4) {
                    T += 0.14;
                    best = attemptSolve(T);
                    retries++;
                }
            }

            // Giới hạn tốc độ tối đa: kéo dài thời gian bay rồi tính lại (không cắt vận tốc làm lệch điểm rơi)
            const maxSpd = 70;
            for (let i = 0; i < 20 && Math.hypot(best.vx, best.vy, best.vz) > maxSpd; i++) {
                T += 0.06;
                best = attemptSolve(T);
            }

            return { x: best.vx, y: best.vy, z: best.vz };
        }
    };

    /* =========================================================================
       4B. SCENE MODULE — Dựng sân đấu 3D, Ánh sáng PBR hài hòa, Vợt FPV & Nhân vật AI
       ========================================================================= */
    const SceneModule = {
        renderer: null,
        scene: null,
        camera: null,

        skinBumpTex: null,
        fabricBumpTex: null,
        envMapIndoor: null,
        envMapOutdoor: null,
        _realismHooksInstalled: false,

        hemiLight: null,
        mainDirLight: null,
        fillDirLight: null,
        rimDirLight: null,

        courtMesh: null,
        courtBumpTex: null,
        indoorGroup: null,
        outdoorGroup: null,
        outdoorTrees: [],
        outdoorClouds: [],
        skyDomeMesh: null,
        arenaDustPoints: null,

        netMesh: null,
        netTapeMesh: null,
        netBasePos: null,
        netTapeBasePos: null,
        netRipple: { active: false, hitX: 0, hitY: 0, amp: 0, phase: 0 },

        shuttleGroup: null,
        shuttleShadowMesh: null,
        trailLine: null,
        trailPositions: null,
        trailHistory: [],
        trailMaxPts: 26,

        aimRingGroup: null,
        aimOuterMat: null,
        aimDotMat: null,
        landingRingGroup: null,
        landingInnerMesh: null,
        serviceOriginMesh: null,
        serviceTargetMesh: null,

        aiGroup: null,
        aiShadowMesh: null,
        aiDefaultRig: null,
        aiShirtMat: null,
        aiArmPivot: null,
        aiStridePhase: 0,

        aiCustomRoot: null,
        aiCustomPivot: null,
        aiCustomYawGroup: null,
        aiCustomLoadedObj: null,
        aiCustomMeta: null,
        aiCustomMeshes: [],
        aiCustomOrigMaterials: null,
        aiCustomBaseBox: null,
        aiCustomTexture: null,
        aiCustomMixer: null,
        aiCustomActions: null,
        aiCustomActiveAction: null,
        aiCustomActiveState: 'idle',
        aiCustomRigInfo: null,
        aiCustomPoseState: null,
        aiCustomLastSwingTimer: 0,
        aiHasPlayingClip: false,
        aiRig: null,
        aiCustomRacketPivot: null,
        aiCustomRacketFrameMat: null,
        aiCustomRacketStringMat: null,
        aiCustomRacketAttachMode: 'none', // 'hand' | 'forearm' | 'root' | 'none'
        _aiCustomRArmDrop: null,
        _activeCustomSlot: 'ai',
        _customSlotStore: null,

        lockerPreviewSmashTimer: 0,
        lockerPreviewSmashDur: 0.72,
        lockerPreviewSwingKind: 'smash',
        lockerPreviewRun: false,
        lockerPreviewTarget: null, // null | 'player' | 'ai'
        activeOpponentOverride: null,
        extraActors: {},
        _extraShadowTex: null,

        _tmpV1: null,
        _tmpV2: null,
        _tmpV3: null,
        _tmpV4: null,
        _tmpQ1: null,
        _tmpQ2: null,
        _tmpQ3: null,
        _tmpQ4: null,
        _tmpS: null,
        _tmpEuler: null,
        _loadedExternalScripts: {},

        fpvGroup: null,
        racketRig: null,
        racketFrameMat: null,
        racketStringMat: null,
        racketStringMesh: null,
        racketWristMat: null,
        playerSkinMat: null,
        playerSleeveMat: null,
        forearmMesh: null,
        wristbandMesh: null,
        sleeveMesh: null,
        fpvHandGroup: null,
        smashTrailMesh: null,
        leftHandMesh: null,

        impactBursts: [],
        _lastCustomSwingTimer: 0,
        _lastFpvSwingKind: 'clear',

        init(canvas, cosmetics) {
            this._tmpV1 = new THREE.Vector3();
            this._tmpV2 = new THREE.Vector3();
            this._tmpV3 = new THREE.Vector3();
            this._tmpV4 = new THREE.Vector3();
            this._tmpQ1 = new THREE.Quaternion();
            this._tmpQ2 = new THREE.Quaternion();
            this._tmpQ3 = new THREE.Quaternion();
            this._tmpQ4 = new THREE.Quaternion();
            this._tmpS = new THREE.Vector3();
            this._tmpEuler = new THREE.Euler(0, 0, 0, 'XYZ');
            this._tmpM1 = new THREE.Matrix4();
            this._tmpM2 = new THREE.Matrix4();

            this.renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                powerPreference: 'high-performance'
            });
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.02;
            this.renderer.outputEncoding = THREE.sRGBEncoding;

            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x16212d);
            this.scene.fog = new THREE.Fog(0x16212d, 22, 54);

            this.skinBumpTex = TextureModule.createSkinBumpTexture();
            this.fabricBumpTex = TextureModule.createFabricBumpTexture();
            this.envMapIndoor = TextureModule.createArenaEnvMap(this.renderer, false);
            this.envMapOutdoor = TextureModule.createArenaEnvMap(this.renderer, true);
            if (this.envMapIndoor) {
                this.scene.environment = cosmetics.venue === 'outdoor' ? this.envMapOutdoor : this.envMapIndoor;
            }

            this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.08, 130);
            this.scene.add(this.camera);

            this._buildLights();
            this._buildCourtAndEnvironments(cosmetics);
            this._buildNet();
            this._buildShuttleAndTrail();
            this._buildFloorIndicators();

            this.aiGroup = new THREE.Group();
            this.scene.add(this.aiGroup);

            const blobTex = TextureModule.createShadowBlobTexture();
            this.aiShadowMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(1.18, 1.18),
                new THREE.MeshBasicMaterial({
                    map: blobTex,
                    transparent: true,
                    opacity: 0.72,
                    depthWrite: false
                })
            );
            this.aiShadowMesh.rotation.x = -Math.PI / 2;
            this.aiShadowMesh.position.y = 0.008;
            this.scene.add(this.aiShadowMesh);

            // Làm nét các vân bề mặt khi nhìn xiên (sân, sàn gỗ...)
            const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
            this.scene.traverse((node) => {
                const mats = node.material ? [].concat(node.material) : [];
                mats.forEach((m) => {
                    if (m.map) { m.map.anisotropy = maxAniso; m.map.needsUpdate = true; }
                });
            });

            this._installRealismHooks();
            this._buildFPVViewModel(cosmetics);
            this._enhanceFPVRealism();
            this.applyCosmetics(cosmetics);

            window.addEventListener('resize', () => {
                if (!this.camera || !this.renderer) return;
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(window.innerWidth, window.innerHeight);
            });
        },

        _installRealismHooks() {
            if (this._realismHooksInstalled) return;
            this._realismHooksInstalled = true;

            if (typeof this._rebuildAI === 'function') {
                const origRebuildAI = this._rebuildAI.bind(this);
                this._rebuildAI = (...args) => {
                    const res = origRebuildAI(...args);
                    this._enhanceAIRealism();
                    return res;
                };
            }

            if (typeof this.applyCosmetics === 'function') {
                const origApplyCosmetics = this.applyCosmetics.bind(this);
                this.applyCosmetics = (...args) => {
                    const res = origApplyCosmetics(...args);
                    const isOutdoor = !!(this.outdoorGroup && this.outdoorGroup.visible);
                    if (this.scene) {
                        this.scene.environment = isOutdoor ? this.envMapOutdoor : this.envMapIndoor;
                        const bgHex = isOutdoor ? 0x6b91b0 : 0x16212d;
                        this.scene.background.setHex(bgHex);
                        if (this.scene.fog) {
                            this.scene.fog.color.setHex(bgHex);
                            this.scene.fog.near = isOutdoor ? 28 : 22;
                            this.scene.fog.far = isOutdoor ? 78 : 54;
                        }
                    }
                    if (this.renderer) {
                        this.renderer.toneMappingExposure = isOutdoor ? 0.98 : 1.02;
                    }
                    if (this.hemiLight) {
                        this.hemiLight.color.setHex(isOutdoor ? 0xdfe9f2 : 0xd5e2ee);
                        this.hemiLight.groundColor.setHex(isOutdoor ? 0x3b5938 : 0x26352f);
                        this.hemiLight.intensity = isOutdoor ? 0.68 : 0.52;
                    }
                    if (this.mainDirLight) {
                        this.mainDirLight.color.setHex(isOutdoor ? 0xfaefd9 : 0xf5ead8);
                        this.mainDirLight.intensity = isOutdoor ? 0.94 : 0.86;
                    }
                    if (this.rimDirLight) {
                        this.rimDirLight.intensity = isOutdoor ? 0.24 : 0.30;
                        this.rimDirLight.color.setHex(isOutdoor ? 0xebe0ca : 0xb2cbe0);
                    }
                    if (this.fillDirLight) {
                        this.fillDirLight.intensity = isOutdoor ? 0.30 : 0.36;
                    }
                    this._enhanceFPVRealism();
                    this._enhanceAIRealism();
                    return res;
                };
            }

            if (typeof this.updateEnvironmentAmbient === 'function') {
                const origUpdateEnv = this.updateEnvironmentAmbient.bind(this);
                this.updateEnvironmentAmbient = (dt) => {
                    origUpdateEnv(dt);
                    if (this.arenaDustPoints && this.indoorGroup && this.indoorGroup.visible) {
                        const posAttr = this.arenaDustPoints.geometry.attributes.position;
                        const now = performance.now() * 0.00045;
                        for (let i = 0; i < posAttr.count; i++) {
                            let y = posAttr.getY(i) - dt * (0.045 + (i % 5) * 0.009);
                            if (y < 0.8) y = 8.4;
                            const x = posAttr.getX(i) + Math.sin(now + i * 1.7) * dt * 0.04;
                            posAttr.setXY(i, x, y);
                        }
                        posAttr.needsUpdate = true;
                    }
                };
            }
        },

        _enhanceAIRealism() {
            if (!this.aiGroup) return;

            this.aiGroup.traverse((obj) => {
                if (!obj.isMesh || !obj.material) return;
                if (!obj.userData._noShadow) {
                    obj.castShadow = true;
                    obj.receiveShadow = true;
                }
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                mats.forEach((mat) => {
                    if (!mat || !mat.isMeshStandardMaterial) return;
                    if (mat === this.aiShirtMat) {
                        if (this.fabricBumpTex) {
                            mat.bumpMap = this.fabricBumpTex;
                            mat.bumpScale = 0.0075;
                        }
                        mat.roughness = 0.84;
                        mat.metalness = 0.02;
                        mat.envMapIntensity = 0.28;
                        mat.needsUpdate = true;
                    } else if (mat.vertexColors) {
                        if (this.fabricBumpTex) {
                            mat.bumpMap = this.fabricBumpTex;
                            mat.bumpScale = 0.0032;
                        }
                        mat.roughness = 0.76;
                        mat.envMapIntensity = 0.30;
                        mat.needsUpdate = true;
                    } else if (mat.color) {
                        const hsl = {};
                        mat.color.getHSL(hsl);
                        if (hsl.h < 0.12 && hsl.s > 0.18 && hsl.s < 0.76 && hsl.l > 0.54 && hsl.l < 0.90) {
                            if (this.skinBumpTex) {
                                mat.bumpMap = this.skinBumpTex;
                                mat.bumpScale = 0.0022;
                            }
                            mat.roughness = 0.62;
                            mat.metalness = 0.01;
                            mat.envMapIntensity = 0.32;
                            mat.needsUpdate = true;
                        } else if (hsl.l < 0.24) {
                            mat.roughness = Math.max(0.68, mat.roughness);
                            mat.envMapIntensity = 0.30;
                        } else if (hsl.l > 0.75) {
                            mat.envMapIntensity = 0.38;
                        }
                    }
                });
            });

            if (!this.aiCustomRoot && this.aiDefaultRig) {
                const { head, torso } = this.aiDefaultRig;
                if (head && !head.userData._realismAdded) {
                    head.userData._realismAdded = true;

                    let skinMat = null;
                    let hairMat = null;
                    let hasEars = false;
                    let hasNose = false;
                    let hasBrows = false;
                    let hasCatchlights = false;

                    head.children.forEach((ch) => {
                        if (!ch.isMesh) return;
                        const p = ch.position;
                        if (Math.abs(p.x) > 0.115 && p.y > -0.04 && p.y < 0.05) hasEars = true;
                        if (Math.abs(p.x) < 0.02 && p.z > 0.12 && p.y > -0.04 && p.y < 0.03) hasNose = true;
                        if (Math.abs(p.x) > 0.025 && Math.abs(p.x) < 0.075 && p.y > 0.03 && p.y < 0.065 && p.z > 0.10) hasBrows = true;
                        if (Math.abs(p.x) > 0.03 && p.z > 0.132 && ch.material && ch.material.color && ch.material.color.getHex() > 0xc0c0c0) {
                            hasCatchlights = true;
                        }
                        if (ch.material && ch.material.isMeshStandardMaterial && ch.material.color) {
                            const hsl = {};
                            ch.material.color.getHSL(hsl);
                            if (!skinMat && hsl.h < 0.12 && hsl.l > 0.54 && hsl.l < 0.90) skinMat = ch.material;
                            if (!hairMat && hsl.l < 0.24) hairMat = ch.material;
                        }
                    });

                    if (!skinMat) {
                        skinMat = new THREE.MeshStandardMaterial({
                            color: 0xd9b399,
                            bumpMap: this.skinBumpTex,
                            bumpScale: 0.0022,
                            roughness: 0.62,
                            metalness: 0.01
                        });
                    }
                    if (!hairMat) {
                        hairMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.84 });
                    }

                    if (!hasEars) {
                        const earGeo = new THREE.SphereGeometry(0.026, 10, 8);
                        [-1, 1].forEach((side) => {
                            const ear = new THREE.Mesh(earGeo, skinMat);
                            ear.scale.set(0.45, 1.15, 0.78);
                            ear.position.set(side * 0.134, 0.002, 0.006);
                            ear.castShadow = true;
                            head.add(ear);
                        });
                    }

                    if (!hasNose) {
                        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.044, 8), skinMat);
                        nose.position.set(0, -0.008, 0.134);
                        nose.rotation.x = Math.PI * 0.44;
                        nose.scale.set(0.85, 1.0, 0.75);
                        head.add(nose);

                        const mouthMat = new THREE.MeshStandardMaterial({
                            color: 0xb06f64,
                            roughness: 0.68,
                            metalness: 0.01
                        });
                        const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.008, 0.010), mouthMat);
                        mouth.position.set(0, -0.056, 0.125);
                        head.add(mouth);
                    }

                    if (!hasBrows) {
                        const browGeo = new THREE.BoxGeometry(0.036, 0.009, 0.010);
                        [-1, 1].forEach((side) => {
                            const brow = new THREE.Mesh(browGeo, hairMat);
                            brow.position.set(side * 0.046, 0.040, 0.126);
                            brow.rotation.z = side * -0.10;
                            head.add(brow);
                        });
                    }

                    if (!hasCatchlights) {
                        const glintMat = new THREE.MeshBasicMaterial({ color: 0xd0d8e0 });
                        const glintGeo = new THREE.SphereGeometry(0.0046, 6, 6);
                        [-1, 1].forEach((side) => {
                            const glint = new THREE.Mesh(glintGeo, glintMat);
                            glint.position.set(side * 0.040 + 0.004, 0.021, 0.137);
                            glint.userData._noShadow = true;
                            head.add(glint);
                        });
                    }

                    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.13, 12), skinMat);
                    neck.position.set(0, -0.145, -0.004);
                    neck.castShadow = true;
                    head.add(neck);
                }

                if (torso && !torso.userData._realismAdded) {
                    torso.userData._realismAdded = true;
                    const collarMat = new THREE.MeshStandardMaterial({
                        color: 0xcad3de,
                        bumpMap: this.fabricBumpTex,
                        bumpScale: 0.006,
                        roughness: 0.84
                    });
                    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.013, 8, 20), collarMat);
                    collar.rotation.x = Math.PI / 2;
                    collar.position.y = 0.24;
                    collar.scale.set(1.0, 0.85, 1.0);
                    torso.add(collar);
                }
            }
        },

        _enhanceFPVRealism() {
            if (this.playerSkinMat && this.playerSkinMat.isMeshStandardMaterial) {
                if (this.skinBumpTex) {
                    this.playerSkinMat.bumpMap = this.skinBumpTex;
                    this.playerSkinMat.bumpScale = 0.0024;
                }
                this.playerSkinMat.roughness = 0.62;
                this.playerSkinMat.metalness = 0.01;
                this.playerSkinMat.envMapIntensity = 0.34;
                this.playerSkinMat.needsUpdate = true;
            }
            if (this.racketWristMat && this.racketWristMat.isMeshStandardMaterial) {
                if (this.fabricBumpTex) {
                    this.racketWristMat.bumpMap = this.fabricBumpTex;
                    this.racketWristMat.bumpScale = 0.014;
                }
                this.racketWristMat.roughness = 0.90;
                this.racketWristMat.envMapIntensity = 0.22;
                this.racketWristMat.needsUpdate = true;
            }
            if (this.playerSleeveMat && this.playerSleeveMat.isMeshStandardMaterial) {
                if (this.fabricBumpTex) {
                    this.playerSleeveMat.bumpMap = this.fabricBumpTex;
                    this.playerSleeveMat.bumpScale = 0.008;
                }
                this.playerSleeveMat.roughness = 0.84;
                this.playerSleeveMat.envMapIntensity = 0.24;
                this.playerSleeveMat.needsUpdate = true;
            }
            if (this.racketFrameMat && this.racketFrameMat.isMeshStandardMaterial) {
                this.racketFrameMat.roughness = 0.36;
                this.racketFrameMat.metalness = 0.36;
                this.racketFrameMat.envMapIntensity = 0.62;
                this.racketFrameMat.needsUpdate = true;
            }
        },

        _buildLights() {
            // Hệ thống 3 điểm sáng + bán cầu hài hòa: rõ khối, dịu mắt, không quá tối hay chói lóa
            this.hemiLight = new THREE.HemisphereLight(0xd5e2ee, 0x26352f, 0.52);
            this.hemiLight.position.set(0, 14, 0);
            this.scene.add(this.hemiLight);

            this.mainDirLight = new THREE.DirectionalLight(0xf5ead8, 0.86);
            this.mainDirLight.position.set(5.4, 12.2, 4.8);
            this.mainDirLight.castShadow = true;
            this.mainDirLight.shadow.mapSize.width = 3072;
            this.mainDirLight.shadow.mapSize.height = 3072;
            this.mainDirLight.shadow.camera.near = 2;
            this.mainDirLight.shadow.camera.far = 28;
            this.mainDirLight.shadow.camera.left = -7.5;
            this.mainDirLight.shadow.camera.right = 7.5;
            this.mainDirLight.shadow.camera.top = 9.2;
            this.mainDirLight.shadow.camera.bottom = -9.2;
            this.mainDirLight.shadow.bias = -0.00035;
            this.mainDirLight.shadow.normalBias = 0.022;
            this.mainDirLight.shadow.radius = 2.5;
            this.scene.add(this.mainDirLight);

            this.fillDirLight = new THREE.DirectionalLight(0x9bb7d1, 0.36);
            this.fillDirLight.position.set(-6.5, 7.5, -6.5);
            this.scene.add(this.fillDirLight);

            this.rimDirLight = new THREE.DirectionalLight(0xb2cbe0, 0.30);
            this.rimDirLight.position.set(-1.2, 5.8, -10.5);
            this.scene.add(this.rimDirLight);
        },

        _buildCourtAndEnvironments(cosmetics) {
            const courtPal = PALETTES.court.find((c) => c.id === cosmetics.court) || PALETTES.court[0];
            const planeW = BWF.DOUBLES_WIDTH / 0.85;
            const planeL = BWF.LENGTH / 0.91;

            this.courtBumpTex = TextureModule.createCourtBumpTexture();
            const courtGeo = new THREE.PlaneGeometry(planeW, planeL);
            const courtMat = new THREE.MeshStandardMaterial({
                map: TextureModule.createCourtTexture(courtPal),
                bumpMap: this.courtBumpTex,
                bumpScale: 0.0085,
                roughness: 0.6,
                metalness: 0.0,
                envMapIntensity: 0.42
            });
            this.courtMesh = new THREE.Mesh(courtGeo, courtMat);
            this.courtMesh.rotation.x = -Math.PI / 2;
            this.courtMesh.position.y = 0;
            this.courtMesh.receiveShadow = true;
            this.scene.add(this.courtMesh);

            this.indoorGroup = new THREE.Group();

            // Hai đèn pha sân đấu: tạo vùng sáng tập trung và độ bóng trên mặt thảm
            [-1, 1].forEach((side) => {
                const spot = new THREE.SpotLight(0xfff1dc, 0.42, 30, Math.PI / 5, 0.7, 1);
                spot.position.set(side * 5.5, 10, side * 3.5);
                spot.target.position.set(0, 0, side * 2.5);
                this.indoorGroup.add(spot, spot.target);
            });

            const hallFloor = new THREE.Mesh(
                new THREE.PlaneGeometry(36, 40),
                new THREE.MeshStandardMaterial({
                    map: TextureModule.createWoodFloorTexture(),
                    roughness: 0.64,
                    metalness: 0.03,
                    envMapIntensity: 0.28
                })
            );
            hallFloor.rotation.x = -Math.PI / 2;
            hallFloor.position.y = -0.015;
            hallFloor.receiveShadow = true;
            this.indoorGroup.add(hallFloor);

            const wallMat = new THREE.MeshStandardMaterial({ color: 0x18222e, roughness: 0.90, metalness: 0.02 });
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(30, 10.6, 0.4), wallMat);
            backWall.position.set(0, 5.3, -14.2);
            this.indoorGroup.add(backWall);

            const frontWall = new THREE.Mesh(new THREE.BoxGeometry(30, 10.6, 0.4), wallMat);
            frontWall.position.set(0, 5.3, 14.2);
            this.indoorGroup.add(frontWall);

            [-12.2, 12.2].forEach((wx) => {
                const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 10.6, 28.8), wallMat);
                sideWall.position.set(wx, 5.3, 0);
                this.indoorGroup.add(sideWall);
            });

            const tierMat = new THREE.MeshStandardMaterial({ color: 0x1f2c3c, roughness: 0.88, metalness: 0.04 });
            const seatMat = new THREE.MeshStandardMaterial({ color: 0x27374b, roughness: 0.84, metalness: 0.04 });
            const ledMat = new THREE.MeshBasicMaterial({ color: 0x1a9970, transparent: true, opacity: 0.34 });
            const spectatorPalette = [0x243447, 0x2c3e54, 0x383145, 0x263f3d, 0x403133];
            const spectatorMats = spectatorPalette.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.92 }));
            const specHeadGeo = new THREE.SphereGeometry(0.125, 7, 6);
            const specBodyGeo = new THREE.BoxGeometry(0.36, 0.36, 0.22);

            for (let t = 0; t < 4; t++) {
                const y = 0.65 + t * 0.72;
                const zBack = -11.0 - t * 0.85;
                const tier = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.68, 0.82), t % 2 === 0 ? tierMat : seatMat);
                tier.position.set(0, y, zBack);
                this.indoorGroup.add(tier);

                for (let sx = -9.6; sx <= 9.6; sx += 1.55) {
                    const seed = Math.abs(Math.sin(sx * 12.7 + t * 4.3));
                    if (seed < 0.34) continue;
                    const sMat = spectatorMats[Math.floor(seed * 100) % spectatorMats.length];
                    const jitterX = (seed - 0.5) * 0.42;
                    const body = new THREE.Mesh(specBodyGeo, sMat);
                    body.position.set(sx + jitterX, y + 0.50, zBack + 0.05);
                    this.indoorGroup.add(body);
                    const head = new THREE.Mesh(specHeadGeo, sMat);
                    head.position.set(sx + jitterX, y + 0.77, zBack + 0.06);
                    this.indoorGroup.add(head);
                }

                [-1, 1].forEach((side) => {
                    const sideTier = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 18.6), t % 2 === 0 ? tierMat : seatMat);
                    sideTier.position.set(side * (9.2 + t * 0.85), y, 0);
                    this.indoorGroup.add(sideTier);
                });
            }

            const screenFrame = new THREE.Mesh(
                new THREE.BoxGeometry(6.8, 1.52, 0.18),
                new THREE.MeshStandardMaterial({ color: 0x0f1722, roughness: 0.58, metalness: 0.30 })
            );
            screenFrame.position.set(0, 5.55, -13.94);
            this.indoorGroup.add(screenFrame);
            const screenFace = new THREE.Mesh(
                new THREE.PlaneGeometry(6.48, 1.24),
                new THREE.MeshBasicMaterial({
                    map: TextureModule.createBannerTexture('BWF WORLD TOUR   •   LỒNg CÂU ARENA', '#148f67')
                })
            );
            screenFace.position.set(0, 5.55, -13.84);
            this.indoorGroup.add(screenFace);

            const backLed = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.05, 0.05), ledMat);
            backLed.position.set(0, 3.65, -13.95);
            this.indoorGroup.add(backLed);
            [-11.95, 11.95].forEach((lx) => {
                const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 22), ledMat);
                sideLed.position.set(lx, 3.65, 0);
                this.indoorGroup.add(sideLed);
            });

            const bannerMat = new THREE.MeshStandardMaterial({
                map: TextureModule.createBannerTexture('LỒNg CÂU   •   BWF PRO ARENA   •   COURT 01', '#158f68'),
                roughness: 0.70,
                metalness: 0.05
            });
            const boardBackMat = new THREE.MeshStandardMaterial({ color: 0x131d29, roughness: 0.84 });
            [-9.1, 9.1].forEach((bz) => {
                const b = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.88, 0.16), [
                    boardBackMat, boardBackMat, boardBackMat, boardBackMat, bannerMat, bannerMat
                ]);
                b.position.set(0, 0.44, bz);
                b.castShadow = true;
                b.receiveShadow = true;
                this.indoorGroup.add(b);
            });

            const umpireGroup = new THREE.Group();
            const metalMat = new THREE.MeshStandardMaterial({ color: 0x455366, roughness: 0.44, metalness: 0.46, envMapIntensity: 0.50 });
            const chairSeatMat = new THREE.MeshStandardMaterial({ color: 0x16202e, roughness: 0.76 });
            [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 1.85, 8), metalMat);
                leg.position.set(lx, 0.925, lz);
                leg.castShadow = true;
                umpireGroup.add(leg);
            });
            const uSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), chairSeatMat);
            uSeat.position.set(0, 1.86, 0);
            umpireGroup.add(uSeat);
            const uBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.52), chairSeatMat);
            uBack.position.set(0.24, 2.14, 0);
            umpireGroup.add(uBack);
            const uDesk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.46), metalMat);
            uDesk.position.set(-0.24, 2.18, 0);
            umpireGroup.add(uDesk);

            const boxMat = new THREE.MeshStandardMaterial({ color: 0x1d2b3b, roughness: 0.78 });
            const towelBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), boxMat);
            towelBox.position.set(0.15, 0.17, 1.15);
            towelBox.castShadow = true;
            umpireGroup.add(towelBox);
            const shuttleTube = new THREE.Mesh(
                new THREE.CylinderGeometry(0.036, 0.036, 0.39, 12),
                new THREE.MeshStandardMaterial({ color: 0xc2ccd6, roughness: 0.56 })
            );
            shuttleTube.position.set(-0.18, 0.195, -0.78);
            shuttleTube.castShadow = true;
            umpireGroup.add(shuttleTube);

            umpireGroup.position.set(BWF.DOUBLES_HALF_W + 1.45, 0, 0);
            this.indoorGroup.add(umpireGroup);

            const benchMat = new THREE.MeshStandardMaterial({ color: 0x202e40, roughness: 0.80 });
            const bottleMat = new THREE.MeshStandardMaterial({ color: 0x33a1cc, roughness: 0.35, metalness: 0.08, transparent: true, opacity: 0.80 });
            const bagMat = new THREE.MeshStandardMaterial({ color: 0x1a2736, roughness: 0.84 });
            [-2.2, 2.2].forEach((bz) => {
                const bx = -(BWF.DOUBLES_HALF_W + 1.85);
                const bench = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.42, 1.55), benchMat);
                bench.position.set(bx, 0.21, bz);
                bench.castShadow = true;
                bench.receiveShadow = true;
                this.indoorGroup.add(bench);

                const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.22, 10), bottleMat);
                bottle.position.set(bx + 0.08, 0.53, bz - 0.52);
                this.indoorGroup.add(bottle);

                const bag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.68), bagMat);
                bag.position.set(bx + 0.36, 0.12, bz + 0.35);
                bag.rotation.y = 0.22;
                bag.castShadow = true;
                this.indoorGroup.add(bag);
            });

            const beamMat = new THREE.MeshStandardMaterial({ color: 0x202e3e, roughness: 0.66, metalness: 0.32 });
            const lampMat = new THREE.MeshBasicMaterial({ color: 0xd4dfe8 });
            const coneGeo = new THREE.ConeGeometry(2.6, 5.2, 16, 1, true);
            const coneMat = new THREE.MeshBasicMaterial({
                color: 0xc2d8e8,
                transparent: true,
                opacity: 0.015,
                side: THREE.DoubleSide,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            [-6.6, -2.2, 2.2, 6.6].forEach((tz) => {
                const beam = new THREE.Mesh(new THREE.BoxGeometry(24, 0.28, 0.26), beamMat);
                beam.position.set(0, 9.5, tz);
                this.indoorGroup.add(beam);

                [-4.2, 0, 4.2].forEach((lx) => {
                    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 0.56), beamMat);
                    housing.position.set(lx, 9.32, tz);
                    this.indoorGroup.add(housing);

                    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.44), lampMat);
                    lamp.position.set(lx, 9.23, tz);
                    this.indoorGroup.add(lamp);

                    if (Math.abs(tz) < 5) {
                        const cone = new THREE.Mesh(coneGeo, coneMat);
                        cone.position.set(lx, 6.6, tz);
                        this.indoorGroup.add(cone);
                    }
                });
            });

            const dustCount = 46;
            const dustArr = new Float32Array(dustCount * 3);
            for (let i = 0; i < dustCount; i++) {
                dustArr[i * 3] = (Math.random() - 0.5) * 12.0;
                dustArr[i * 3 + 1] = 1.0 + Math.random() * 7.2;
                dustArr[i * 3 + 2] = (Math.random() - 0.5) * 15.0;
            }
            const dustGeo = new THREE.BufferGeometry();
            dustGeo.setAttribute('position', new THREE.BufferAttribute(dustArr, 3));
            this.arenaDustPoints = new THREE.Points(
                dustGeo,
                new THREE.PointsMaterial({
                    color: 0xc8d5e0,
                    size: 0.032,
                    transparent: true,
                    opacity: 0.10,
                    depthWrite: false
                })
            );
            this.indoorGroup.add(this.arenaDustPoints);

            this.scene.add(this.indoorGroup);

            // Sân ngoài trời nắng dịu buổi chiều hài hòa
            this.outdoorGroup = new THREE.Group();
            this.outdoorGroup.visible = false;
            this.outdoorTrees = [];
            this.outdoorClouds = [];

            this.skyDomeMesh = new THREE.Mesh(
                new THREE.SphereGeometry(64, 24, 16),
                new THREE.MeshBasicMaterial({
                    map: TextureModule.createSkyDomeTexture(),
                    side: THREE.BackSide,
                    fog: false
                })
            );
            this.outdoorGroup.add(this.skyDomeMesh);

            const grass = new THREE.Mesh(
                new THREE.PlaneGeometry(110, 110),
                new THREE.MeshStandardMaterial({ color: 0x335e38, roughness: 0.94, metalness: 0.0 })
            );
            grass.rotation.x = -Math.PI / 2;
            grass.position.y = -0.02;
            grass.receiveShadow = true;
            this.outdoorGroup.add(grass);

            const concretePad = new THREE.Mesh(
                new THREE.PlaneGeometry(planeW + 2.8, planeL + 2.8),
                new THREE.MeshStandardMaterial({ color: 0x6c7a88, roughness: 0.90, metalness: 0.0 })
            );
            concretePad.rotation.x = -Math.PI / 2;
            concretePad.position.y = -0.008;
            concretePad.receiveShadow = true;
            this.outdoorGroup.add(concretePad);

            const fenceMat = new THREE.MeshStandardMaterial({ color: 0x63462d, roughness: 0.86 });
            [[-6.2, 0, 0.14, 18.4], [6.2, 0, 0.14, 18.4], [0, -9.2, 12.5, 0.14], [0, 9.2, 12.5, 0.14]].forEach(([fx, fz, fw, fd]) => {
                const railTop = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.10, fd), fenceMat);
                railTop.position.set(fx, 0.82, fz);
                railTop.castShadow = true;
                this.outdoorGroup.add(railTop);

                const railMid = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.08, fd), fenceMat);
                railMid.position.set(fx, 0.42, fz);
                this.outdoorGroup.add(railMid);
            });

            const postGeo = new THREE.BoxGeometry(0.14, 0.96, 0.14);
            for (let pz = -9.2; pz <= 9.21; pz += 3.06) {
                [-6.2, 6.2].forEach((px) => {
                    const fp = new THREE.Mesh(postGeo, fenceMat);
                    fp.position.set(px, 0.48, pz);
                    fp.castShadow = true;
                    this.outdoorGroup.add(fp);
                });
            }
            for (let px = -3.1; px <= 3.11; px += 3.1) {
                [-9.2, 9.2].forEach((pz) => {
                    const fp = new THREE.Mesh(postGeo, fenceMat);
                    fp.position.set(px, 0.48, pz);
                    fp.castShadow = true;
                    this.outdoorGroup.add(fp);
                });
            }

            const trunkMat = new THREE.MeshStandardMaterial({ color: 0x573b23, roughness: 0.92 });
            const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2b613a, roughness: 0.86 });
            const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x387546, roughness: 0.84 });
            const leafMat3 = new THREE.MeshStandardMaterial({ color: 0x478752, roughness: 0.84 });
            const treePositions = [
                [-8.5, -10.5], [-3.2, -12.8], [3.5, -12.4], [8.8, -10.2],
                [-9.8, -4.5], [9.8, -4.2], [-10.0, 2.5], [10.0, 2.8],
                [-8.4, 10.8], [8.4, 10.8]
            ];
            treePositions.forEach(([tx, tz], idx) => {
                const tree = new THREE.Group();
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 2.5, 8), trunkMat);
                trunk.position.y = 1.25;
                trunk.castShadow = true;
                tree.add(trunk);

                const crownGroup = new THREE.Group();
                crownGroup.position.y = 2.85;
                const mainR = 1.35 + (idx % 3) * 0.22;
                const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(mainR, 1), idx % 2 === 0 ? leafMat1 : leafMat2);
                c1.position.set(0, 0.35, 0);
                c1.castShadow = true;
                crownGroup.add(c1);

                const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(mainR * 0.72, 1), leafMat3);
                c2.position.set(0.75, -0.05, 0.35);
                crownGroup.add(c2);

                const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(mainR * 0.68, 1), leafMat2);
                c3.position.set(-0.72, 0.05, -0.3);
                crownGroup.add(c3);

                tree.add(crownGroup);
                tree.position.set(tx, 0, tz);
                tree.userData = { crown: crownGroup, phase: idx * 0.9 };
                this.outdoorTrees.push(tree);
                this.outdoorGroup.add(tree);
            });

            const sun = new THREE.Mesh(
                new THREE.SphereGeometry(2.2, 18, 14),
                new THREE.MeshBasicMaterial({ color: 0xebdcb4, fog: false })
            );
            sun.position.set(17, 25, -38);
            this.outdoorGroup.add(sun);

            const cloudMat = new THREE.MeshBasicMaterial({ color: 0xd4dee8, transparent: true, opacity: 0.56, fog: false });
            [[-18, 18, -30], [2, 22, -36], [22, 17, -28], [-6, 20, -44]].forEach(([cx, cy, cz], idx) => {
                const c = new THREE.Group();
                [[-1.3, 0, 0, 1.35], [0, 0.45, 0, 1.85], [1.45, -0.08, 0, 1.3], [0.55, 0.25, 0.6, 1.15]].forEach(([ox, oy, oz, r]) => {
                    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
                    puff.position.set(ox, oy, oz);
                    c.add(puff);
                });
                c.position.set(cx, cy, cz);
                c.userData = { speed: 0.32 + idx * 0.09 };
                this.outdoorClouds.push(c);
                this.outdoorGroup.add(c);
            });

            this.scene.add(this.outdoorGroup);
        },

        _buildNet() {
            const postMat = new THREE.MeshStandardMaterial({ color: 0x3f4c5e, roughness: 0.46, metalness: 0.46, envMapIntensity: 0.52 });
            const baseMat = new THREE.MeshStandardMaterial({ color: 0x1b2533, roughness: 0.74, metalness: 0.20 });
            const capMat = new THREE.MeshStandardMaterial({ color: 0x121a26, roughness: 0.60, metalness: 0.28 });
            const sideTapeMat = new THREE.MeshStandardMaterial({ color: 0xc2cdd8, roughness: 0.88 });

            [-BWF.DOUBLES_HALF_W, BWF.DOUBLES_HALF_W].forEach((px) => {
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, BWF.NET_POST_H, 12), postMat);
                post.position.set(px, BWF.NET_POST_H / 2, 0);
                post.castShadow = true;
                this.scene.add(post);

                const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.036, 12), capMat);
                topCap.position.set(px, BWF.NET_POST_H + 0.012, 0);
                this.scene.add(topCap);

                const foot = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.065, 0.28), baseMat);
                foot.position.set(px, 0.0325, 0);
                foot.castShadow = true;
                foot.receiveShadow = true;
                this.scene.add(foot);

                const sideTape = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.76, 0.008), sideTapeMat);
                sideTape.position.set(px * 0.992, BWF.NET_POST_H - 0.38, 0);
                this.scene.add(sideTape);
            });

            const segX = 32;
            const segY = 6;
            const netH = 0.76;
            const netGeo = new THREE.PlaneGeometry(BWF.DOUBLES_WIDTH, netH, segX, segY);
            const posAttr = netGeo.attributes.position;

            for (let i = 0; i < posAttr.count; i++) {
                const x = posAttr.getX(i);
                const localY = posAttr.getY(i);
                const topH = PhysicsModule.getNetHeightAt(x);
                posAttr.setY(i, topH - netH * 0.5 + localY);
            }
            netGeo.computeVertexNormals();
            this.netBasePos = new Float32Array(posAttr.array);

            const netMat = new THREE.MeshLambertMaterial({
                map: TextureModule.createNetTexture(),
                transparent: true,
                opacity: 0.76,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            this.netMesh = new THREE.Mesh(netGeo, netMat);
            this.scene.add(this.netMesh);

            const tapeH = 0.075;
            const tapeGeo = new THREE.PlaneGeometry(BWF.DOUBLES_WIDTH, tapeH, segX, 1);
            const tAttr = tapeGeo.attributes.position;
            for (let i = 0; i < tAttr.count; i++) {
                const x = tAttr.getX(i);
                const localY = tAttr.getY(i);
                const topH = PhysicsModule.getNetHeightAt(x);
                tAttr.setY(i, topH - tapeH * 0.5 + localY);
            }
            tapeGeo.computeVertexNormals();
            this.netTapeBasePos = new Float32Array(tAttr.array);

            const tapeMat = new THREE.MeshStandardMaterial({
                color: 0xcad4de,
                bumpMap: this.fabricBumpTex,
                bumpScale: 0.004,
                roughness: 0.90,
                side: THREE.DoubleSide
            });
            this.netTapeMesh = new THREE.Mesh(tapeGeo, tapeMat);
            this.netTapeMesh.position.z = 0.002;
            this.scene.add(this.netTapeMesh);
        },

        triggerNetRipple(hitX, hitY, impact = 1.0) {
            this.netRipple.active = true;
            this.netRipple.hitX = hitX;
            this.netRipple.hitY = hitY;
            this.netRipple.amp = Math.min(0.14, 0.065 * impact);
            this.netRipple.phase = 0;
        },

        updateNetRipple(dt) {
            if (!this.netRipple.active || !this.netMesh || !this.netTapeMesh) return;
            const r = this.netRipple;
            r.phase += dt * 28;
            r.amp *= Math.exp(-dt * 5.2);

            const applyToMesh = (mesh, baseArr, zOffset) => {
                const pos = mesh.geometry.attributes.position;
                for (let i = 0; i < pos.count; i++) {
                    const bx = baseArr[i * 3];
                    const by = baseArr[i * 3 + 1];
                    const edgeFactor = Math.max(0, 1 - Math.abs(bx / BWF.DOUBLES_HALF_W));
                    const d = Math.hypot(bx - r.hitX, (by - r.hitY) * 1.4);
                    const falloff = Math.exp(-d * 1.15) * Math.min(1, edgeFactor * 3.5);
                    const dz = Math.sin(r.phase - d * 4.5) * r.amp * falloff;
                    pos.setZ(i, zOffset + dz);
                }
                pos.needsUpdate = true;
            };

            if (r.amp < 0.0015) {
                r.active = false;
                r.amp = 0;
                applyToMesh(this.netMesh, this.netBasePos, 0);
                applyToMesh(this.netTapeMesh, this.netTapeBasePos, 0.002);
                return;
            }

            applyToMesh(this.netMesh, this.netBasePos, 0);
            applyToMesh(this.netTapeMesh, this.netTapeBasePos, 0.002);
        },

        _buildShuttleAndTrail() {
            this.shuttleGroup = new THREE.Group();

            const cork = new THREE.Mesh(
                new THREE.SphereGeometry(0.023, 18, 14),
                new THREE.MeshStandardMaterial({
                    color: 0xe6e1d7,
                    bumpMap: this.skinBumpTex,
                    bumpScale: 0.0015,
                    roughness: 0.54,
                    metalness: 0.01
                })
            );
            cork.position.z = 0.022;
            this.shuttleGroup.add(cork);

            const band = new THREE.Mesh(
                new THREE.CylinderGeometry(0.022, 0.023, 0.013, 16),
                new THREE.MeshStandardMaterial({ color: 0x168761, roughness: 0.44, metalness: 0.14 })
            );
            band.rotation.x = Math.PI / 2;
            band.position.z = 0.010;
            this.shuttleGroup.add(band);

            const goldTrim = new THREE.Mesh(
                new THREE.CylinderGeometry(0.0224, 0.0224, 0.003, 16),
                new THREE.MeshStandardMaterial({ color: 0xc9a54f, roughness: 0.40, metalness: 0.42 })
            );
            goldTrim.rotation.x = Math.PI / 2;
            goldTrim.position.z = 0.015;
            this.shuttleGroup.add(goldTrim);

            const skirt = new THREE.Mesh(
                new THREE.CylinderGeometry(0.020, 0.048, 0.074, 18, 1, true),
                new THREE.MeshStandardMaterial({
                    map: TextureModule.createFeatherSkirtTexture(),
                    color: 0xe8e7e0,
                    roughness: 0.72,
                    side: THREE.DoubleSide,
                    transparent: true,
                    alphaTest: 0.12
                })
            );
            skirt.rotation.x = Math.PI / 2;
            skirt.position.z = -0.029;
            this.shuttleGroup.add(skirt);

            const glow = new THREE.Mesh(
                new THREE.SphereGeometry(0.068, 12, 10),
                new THREE.MeshBasicMaterial({
                    color: 0xe3d8ab,
                    transparent: true,
                    opacity: 0.06,
                    depthWrite: false
                })
            );
            this.shuttleGroup.add(glow);

            this.scene.add(this.shuttleGroup);

            this.shuttleShadowMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(0.32, 0.32),
                new THREE.MeshBasicMaterial({
                    map: TextureModule.createShadowBlobTexture(),
                    transparent: true,
                    opacity: 0.68,
                    depthWrite: false
                })
            );
            this.shuttleShadowMesh.rotation.x = -Math.PI / 2;
            this.shuttleShadowMesh.position.y = 0.012;
            this.scene.add(this.shuttleShadowMesh);

            this.trailPositions = new Float32Array(this.trailMaxPts * 3);
            const trailGeo = new THREE.BufferGeometry();
            trailGeo.setAttribute('position', new THREE.BufferAttribute(this.trailPositions, 3));
            const trailMat = new THREE.LineBasicMaterial({
                color: 0xc8d3de,
                transparent: true,
                opacity: 0.34
            });
            this.trailLine = new THREE.Line(trailGeo, trailMat);
            this.trailLine.frustumCulled = false;
            this.trailLine.visible = false;
            this.scene.add(this.trailLine);
        },

        _buildFloorIndicators() {
            this.aimRingGroup = new THREE.Group();
            this.aimOuterMat = new THREE.MeshBasicMaterial({
                color: 0xd6b749,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.62,
                depthWrite: false
            });
            const aimRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 28), this.aimOuterMat);
            aimRing.rotation.x = -Math.PI / 2;
            this.aimRingGroup.add(aimRing);

            this.aimDotMat = new THREE.MeshBasicMaterial({
                color: 0xe3cc6d,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.66,
                depthWrite: false
            });
            const aimDot = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), this.aimDotMat);
            aimDot.rotation.x = -Math.PI / 2;
            this.aimRingGroup.add(aimDot);
            this.aimRingGroup.visible = false;
            this.scene.add(this.aimRingGroup);

            this.landingRingGroup = new THREE.Group();
            const landOuter = new THREE.Mesh(
                new THREE.RingGeometry(0.30, 0.36, 28),
                new THREE.MeshBasicMaterial({
                    color: 0x2ca87c,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.62,
                    depthWrite: false
                })
            );
            landOuter.rotation.x = -Math.PI / 2;
            this.landingRingGroup.add(landOuter);

            this.landingInnerMesh = new THREE.Mesh(
                new THREE.CircleGeometry(0.30, 24),
                new THREE.MeshBasicMaterial({
                    color: 0x2ca87c,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.16,
                    depthWrite: false
                })
            );
            this.landingInnerMesh.rotation.x = -Math.PI / 2;
            this.landingRingGroup.add(this.landingInnerMesh);
            this.landingRingGroup.visible = false;
            this.scene.add(this.landingRingGroup);

            const zoneGeo = new THREE.PlaneGeometry(BWF.SINGLES_HALF_W, BWF.HALF_LENGTH - BWF.SHORT_SERVICE);
            this.serviceOriginMesh = new THREE.Mesh(
                zoneGeo,
                new THREE.MeshBasicMaterial({
                    color: 0x35a5d6,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.11,
                    depthWrite: false
                })
            );
            this.serviceOriginMesh.rotation.x = -Math.PI / 2;
            this.serviceOriginMesh.position.y = 0.011;
            this.serviceOriginMesh.visible = false;
            this.scene.add(this.serviceOriginMesh);

            this.serviceTargetMesh = new THREE.Mesh(
                zoneGeo.clone(),
                new THREE.MeshBasicMaterial({
                    color: 0xe0ae31,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.12,
                    depthWrite: false
                })
            );
            this.serviceTargetMesh.rotation.x = -Math.PI / 2;
            this.serviceTargetMesh.position.y = 0.011;
            this.serviceTargetMesh.visible = false;
            this.scene.add(this.serviceTargetMesh);
        },

        _buildFPVViewModel(cosmetics) {
            this.fpvGroup = new THREE.Group();
            this.camera.add(this.fpvGroup);

            this.racketRig = new THREE.Group();
            this.racketRig.position.set(0.36, -0.34, -0.58);
            this.fpvGroup.add(this.racketRig);

            const rkPal = PALETTES.racket.find((p) => p.id === cosmetics.racket) || PALETTES.racket[0];
            const stPal = PALETTES.strings.find((p) => p.id === cosmetics.strings) || PALETTES.strings[0];
            const wbPal = PALETTES.wristband.find((p) => p.id === cosmetics.wristband) || PALETTES.wristband[0];

            this.playerSkinMat = new THREE.MeshStandardMaterial({
                color: cosmetics.playerGender === 'female' ? 0xe0ba9f : 0xd4a98b,
                roughness: 0.62,
                metalness: 0.01
            });
            const plShirtPal = findShirtPalette(cosmetics.playerShirt, true);
            this.playerSleeveMat = new THREE.MeshStandardMaterial({
                color: plShirtPal.hex,
                roughness: 0.84,
                metalness: 0.02
            });
            this.racketWristMat = new THREE.MeshStandardMaterial({
                color: wbPal.hex,
                roughness: 0.90,
                metalness: 0.02
            });
            this.racketFrameMat = new THREE.MeshStandardMaterial({
                color: rkPal.hex,
                roughness: 0.36,
                metalness: 0.36
            });

            const armGroup = new THREE.Group();
            armGroup.position.set(0.02, -0.18, 0.16);
            armGroup.rotation.set(0.45, -0.18, 0.12);
            this.racketRig.add(armGroup);

            this.forearmMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.035, 0.044, 0.34, 14),
                this.playerSkinMat
            );
            this.forearmMesh.position.set(0, -0.14, 0.04);
            armGroup.add(this.forearmMesh);

            this.sleeveMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.048, 0.052, 0.13, 14),
                this.playerSleeveMat
            );
            this.sleeveMesh.position.set(0, -0.28, 0.04);
            armGroup.add(this.sleeveMesh);

            this.wristbandMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.039, 0.040, 0.068, 16),
                this.racketWristMat
            );
            this.wristbandMesh.position.set(0, -0.01, 0.04);
            armGroup.add(this.wristbandMesh);

            this.fpvHandGroup = new THREE.Group();
            this.fpvHandGroup.position.set(0, 0.02, 0);
            this.racketRig.add(this.fpvHandGroup);

            const palm = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.088, 0.056), this.playerSkinMat);
            palm.position.set(0.008, -0.01, 0.005);
            this.fpvHandGroup.add(palm);

            for (let i = 0; i < 4; i++) {
                const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.058, 8), this.playerSkinMat);
                finger.rotation.z = Math.PI / 2;
                finger.position.set(-0.012, -0.036 + i * 0.022, -0.018);
                this.fpvHandGroup.add(finger);
            }
            const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.009, 0.056, 8), this.playerSkinMat);
            thumb.rotation.set(0.3, 0.2, -0.75);
            thumb.position.set(-0.018, 0.030, 0.014);
            this.fpvHandGroup.add(thumb);

            const racketObj = new THREE.Group();
            racketObj.position.set(0, 0.02, -0.01);
            racketObj.rotation.set(-0.18, 0.14, 0.06);
            this.racketRig.add(racketObj);

            const gripMat = new THREE.MeshStandardMaterial({ color: 0x18202c, roughness: 0.90, metalness: 0.02 });
            const capMat = new THREE.MeshStandardMaterial({ color: 0x101722, roughness: 0.56, metalness: 0.25 });
            const shaftMat = new THREE.MeshStandardMaterial({ color: 0x222c3a, roughness: 0.38, metalness: 0.44 });

            const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0155, 0.19, 14), gripMat);
            grip.position.y = 0.02;
            racketObj.add(grip);

            const buttCap = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.016, 0.018, 14), capMat);
            buttCap.position.y = -0.078;
            racketObj.add(buttCap);

            const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.0145, 0.045, 12), capMat);
            cone.position.y = 0.135;
            racketObj.add(cone);

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0044, 0.26, 10), shaftMat);
            shaft.position.y = 0.285;
            racketObj.add(shaft);

            const tJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.0055, 0.028, 10), this.racketFrameMat);
            tJoint.position.y = 0.422;
            racketObj.add(tJoint);

            const headGroup = new THREE.Group();
            headGroup.position.y = 0.562;
            racketObj.add(headGroup);

            const frameRim = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.0068, 12, 36), this.racketFrameMat);
            frameRim.scale.set(0.84, 1.15, 1.0);
            headGroup.add(frameRim);

            this.racketStringMat = new THREE.MeshBasicMaterial({
                map: TextureModule.createStringBedTexture(stPal.hex),
                transparent: true,
                opacity: 0.78,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            this.racketStringMesh = new THREE.Mesh(new THREE.CircleGeometry(0.115, 28), this.racketStringMat);
            this.racketStringMesh.scale.set(0.83, 1.14, 1.0);
            headGroup.add(this.racketStringMesh);

            this.smashTrailMesh = new THREE.Mesh(
                new THREE.RingGeometry(0.10, 0.22, 18, 1, -0.5, 1.4),
                new THREE.MeshBasicMaterial({
                    color: 0xd4a122,
                    transparent: true,
                    opacity: 0,
                    side: THREE.DoubleSide,
                    depthWrite: false
                })
            );
            this.smashTrailMesh.position.set(0, 0.56, -0.02);
            racketObj.add(this.smashTrailMesh);

            this.leftHandMesh = new THREE.Group();
            const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.036, 0.26, 12), this.playerSkinMat);
            lArm.rotation.set(0.95, 0.22, -0.26);
            lArm.position.set(-0.08, -0.10, 0.14);
            this.leftHandMesh.add(lArm);
            const lPalm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), this.playerSkinMat);
            lPalm.scale.set(1.0, 0.72, 1.15);
            this.leftHandMesh.add(lPalm);
            this.leftHandMesh.position.set(-0.26, -0.26, -0.62);
            this.leftHandMesh.visible = false;
            this.fpvGroup.add(this.leftHandMesh);
        },

        _getProtectedTextures(includeCustomTex = false) {
            const keep = new Set();
            [
                this.skinBumpTex,
                this.fabricBumpTex,
                this._extraShadowTex,
                this.envMapIndoor,
                this.envMapOutdoor
            ].forEach((t) => { if (t) keep.add(t); });
            if (!includeCustomTex) {
                if (this.aiCustomTexture) keep.add(this.aiCustomTexture);
                if (this._customSlotStore) {
                    ['ai', 'player'].forEach((k) => {
                        const st = this._customSlotStore[k];
                        if (st && st.aiCustomTexture) keep.add(st.aiCustomTexture);
                    });
                }
            }
            return keep;
        },

        _disposeMaterial(material, protectedTextures) {
            if (!material) return;
            const mats = Array.isArray(material) ? material : [material];
            const texKeys = [
                'map', 'alphaMap', 'aoMap', 'bumpMap', 'displacementMap',
                'emissiveMap', 'envMap', 'lightMap', 'metalnessMap',
                'normalMap', 'roughnessMap', 'specularMap'
            ];
            const keep = protectedTextures || this._getProtectedTextures(false);
            const disposedMats = new Set();
            const disposedTex = new Set();

            mats.forEach((mat) => {
                if (!mat || disposedMats.has(mat)) return;
                disposedMats.add(mat);
                texKeys.forEach((k) => {
                    const tex = mat[k];
                    if (tex && typeof tex.dispose === 'function' && !keep.has(tex) && !disposedTex.has(tex)) {
                        disposedTex.add(tex);
                        tex.dispose();
                    }
                });
                if (typeof mat.dispose === 'function') mat.dispose();
            });
        },

        _disposeObject3D(root, opts = {}) {
            if (!root) return;
            const keep = this._getProtectedTextures(!!opts.includeCustomTex);
            const geos = new Set();
            const mats = new Set();

            root.traverse((obj) => {
                if (!opts.keepGeometry && obj.geometry && !obj.isSprite && typeof obj.geometry.dispose === 'function') {
                    geos.add(obj.geometry);
                }
                if (obj.material) {
                    const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
                    arr.forEach((m) => { if (m) mats.add(m); });
                }
            });

            mats.forEach((m) => this._disposeMaterial(m, keep));
            geos.forEach((g) => g.dispose());
        },

        _disposeExtraActor(actor) {
            if (!actor) return;
            if (this.scene) {
                if (actor.group) this.scene.remove(actor.group);
                if (actor.shadow) this.scene.remove(actor.shadow);
                if (actor.ring) this.scene.remove(actor.ring);
            }
            if (actor.group) this._disposeObject3D(actor.group);
            if (actor.shadow) {
                if (actor.shadow.geometry) actor.shadow.geometry.dispose();
                this._disposeMaterial(actor.shadow.material);
            }
            if (actor.ring) {
                if (actor.ring.geometry) actor.ring.geometry.dispose();
                this._disposeMaterial(actor.ring.material);
            }
        },

        _rebuildAI(cosmetics) {
            if (!this.aiGroup) return;

            if (this.aiDefaultRig && this.aiDefaultRig.root) {
                this.aiGroup.remove(this.aiDefaultRig.root);
                this._disposeObject3D(this.aiDefaultRig.root);
                this.aiDefaultRig = null;
                this.aiShirtMat = null;
            }

            const isPlayerPreview = !this.activeOpponentOverride && this.lockerPreviewTarget === 'player';
            const gender = (this.activeOpponentOverride && this.activeOpponentOverride.gender)
                ? this.activeOpponentOverride.gender
                : (isPlayerPreview ? (cosmetics.playerGender || 'male') : (cosmetics.aiGender || 'male'));
            const shirtId = (this.activeOpponentOverride && this.activeOpponentOverride.shirt)
                ? this.activeOpponentOverride.shirt
                : (isPlayerPreview ? (cosmetics.playerShirt || 'sky') : (cosmetics.aiShirt || 'coral'));
            const isFemale = gender === 'female';

            const shirtPal = findShirtPalette(shirtId, isPlayerPreview);
            const rkPal = PALETTES.racket.find((p) => p.id === (isPlayerPreview ? cosmetics.racket : cosmetics.aiRacket)) || PALETTES.racket[0];
            const stPal = PALETTES.strings.find((p) => p.id === (isPlayerPreview ? cosmetics.strings : cosmetics.aiStrings)) || PALETTES.strings[0];
            const wbPal = PALETTES.wristband.find((p) => p.id === (isPlayerPreview ? cosmetics.wristband : cosmetics.aiWristband)) || PALETTES.wristband[0];
            const jerseyTex = TextureModule.createJerseyTexture(shirtPal.hex, isFemale);

            this.aiShirtMat = new THREE.MeshStandardMaterial({
                map: jerseyTex,
                roughness: 0.84,
                metalness: 0.02
            });

            const skinMat = new THREE.MeshStandardMaterial({
                color: isFemale ? 0xe0ba9f : 0xd4a98b,
                roughness: 0.62,
                metalness: 0.01
            });
            const shortsMat = new THREE.MeshStandardMaterial({
                color: isFemale ? 0x182436 : 0x192434,
                roughness: 0.86
            });
            const hairMat = new THREE.MeshStandardMaterial({
                color: isFemale ? 0x221b17 : 0x1a1f28,
                roughness: 0.84
            });
            const sockMat = new THREE.MeshStandardMaterial({ color: 0xccd4de, roughness: 0.88 });
            const shoeMat = new THREE.MeshStandardMaterial({ color: 0xc5ced8, roughness: 0.54, metalness: 0.06 });
            const shoeSoleMat = new THREE.MeshStandardMaterial({ color: shirtPal.hex, roughness: 0.64 });
            const headbandMat = new THREE.MeshStandardMaterial({ color: shirtPal.hex, roughness: 0.86 });
            const eyeMat = new THREE.MeshBasicMaterial({ color: 0x11161c });

            const root = new THREE.Group();
            const scaleH = isFemale ? 0.94 : 1.0;
            root.scale.set(isFemale ? 0.92 : 1.0, scaleH, isFemale ? 0.93 : 1.0);

            const hipGroup = new THREE.Group();
            hipGroup.position.y = 0.94;
            root.add(hipGroup);

            const torso = new THREE.Group();
            torso.position.y = 0.25;
            hipGroup.add(torso);

            const chestGeo = new THREE.CylinderGeometry(isFemale ? 0.165 : 0.195, isFemale ? 0.125 : 0.150, 0.49, 16);
            const chestMesh = new THREE.Mesh(chestGeo, this.aiShirtMat);
            chestMesh.scale.set(1.0, 1.0, 0.68);
            chestMesh.castShadow = true;
            torso.add(chestMesh);

            const head = new THREE.Group();
            head.position.set(0, 0.40, 0.01);
            torso.add(head);

            const skull = new THREE.Mesh(new THREE.SphereGeometry(0.138, 18, 16), skinMat);
            skull.scale.set(0.95, 1.08, 0.98);
            skull.castShadow = true;
            head.add(skull);

            const hairCap = new THREE.Mesh(
                new THREE.SphereGeometry(0.144, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
                hairMat
            );
            hairCap.position.y = 0.015;
            hairCap.rotation.x = -0.14;
            hairCap.castShadow = true;
            head.add(hairCap);

            if (isFemale) {
                const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.26, 10), hairMat);
                ponytail.position.set(0, -0.02, -0.18);
                ponytail.rotation.x = -2.35;
                ponytail.castShadow = true;
                head.add(ponytail);

                const scrunchie = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 14), headbandMat);
                scrunchie.position.set(0, 0.05, -0.14);
                scrunchie.rotation.x = 0.5;
                head.add(scrunchie);
            }

            const band = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.016, 8, 22), headbandMat);
            band.rotation.x = Math.PI / 2 - 0.12;
            band.position.set(0, 0.062, 0);
            band.scale.set(0.96, 1.02, 1.0);
            head.add(band);

            [-1, 1].forEach((side) => {
                const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), eyeMat);
                eye.position.set(side * 0.044, 0.018, 0.126);
                head.add(eye);
            });

            // Hông & quần thể thao / váy xếp ly cầu lông
            if (isFemale) {
                const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.235, 0.27, 16), shortsMat);
                skirt.position.y = -0.08;
                skirt.castShadow = true;
                hipGroup.add(skirt);
            } else {
                const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.158, 0.22, 14), shortsMat);
                pelvis.scale.set(1.0, 1.0, 0.72);
                pelvis.position.y = -0.04;
                pelvis.castShadow = true;
                hipGroup.add(pelvis);
            }

            const buildLeg = (side) => {
                const legPivot = new THREE.Group();
                legPivot.position.set(side * 0.095, -0.09, 0);
                hipGroup.add(legPivot);

                const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, isFemale ? 0.15 : 0.24, 12), shortsMat);
                shortLeg.position.y = -0.08;
                shortLeg.castShadow = true;
                legPivot.add(shortLeg);

                const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.050, 0.34, 12), skinMat);
                thigh.position.y = -0.24;
                thigh.castShadow = true;
                legPivot.add(thigh);

                const kneePivot = new THREE.Group();
                kneePivot.position.y = -0.41;
                legPivot.add(kneePivot);

                const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.29, 12), skinMat);
                calf.position.y = -0.14;
                calf.castShadow = true;
                kneePivot.add(calf);

                const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.036, 0.13, 12), sockMat);
                sock.position.y = -0.32;
                kneePivot.add(sock);

                const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.076, 0.24), shoeMat);
                shoe.position.set(0, -0.39, 0.055);
                shoe.castShadow = true;
                kneePivot.add(shoe);

                const sole = new THREE.Mesh(new THREE.BoxGeometry(0.109, 0.022, 0.246), shoeSoleMat);
                sole.position.set(0, -0.422, 0.055);
                kneePivot.add(sole);

                return { hip: legPivot, knee: kneePivot };
            };

            const leftLeg = buildLeg(-1);
            const rightLeg = buildLeg(1);

            const buildArm = (side, withRacket) => {
                const armPivot = new THREE.Group();
                armPivot.position.set(side * (isFemale ? 0.205 : 0.238), 0.175, 0);
                torso.add(armPivot);

                const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.050, 0.18, 12), this.aiShirtMat);
                sleeve.position.y = -0.06;
                sleeve.castShadow = true;
                armPivot.add(sleeve);

                const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.22, 10), skinMat);
                upperArm.position.y = -0.18;
                upperArm.castShadow = true;
                armPivot.add(upperArm);

                const elbow = new THREE.Group();
                elbow.position.y = -0.28;
                armPivot.add(elbow);

                const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.029, 0.26, 10), skinMat);
                forearm.position.y = -0.13;
                forearm.castShadow = true;
                elbow.add(forearm);

                const wristBandMat = (!this.activeOpponentOverride && withRacket)
                    ? new THREE.MeshStandardMaterial({ color: wbPal.hex, roughness: 0.90, metalness: 0.02 })
                    : headbandMat;
                const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.055, 10), wristBandMat);
                wristBand.position.y = -0.24;
                elbow.add(wristBand);

                const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), skinMat);
                hand.position.y = -0.29;
                elbow.add(hand);

                let racketPivot = null;
                if (withRacket) {
                    racketPivot = new THREE.Group();
                    racketPivot.position.set(0, -0.30, 0.02);
                    racketPivot.rotation.set(1.05, 0, -0.12);
                    elbow.add(racketPivot);

                    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.18, 8), shortsMat);
                    grip.position.y = 0.04;
                    racketPivot.add(grip);

                    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.28, 8), hairMat);
                    shaft.position.y = 0.26;
                    racketPivot.add(shaft);

                    const frameMat = new THREE.MeshStandardMaterial({
                        color: this.activeOpponentOverride ? shirtPal.hex : rkPal.hex,
                        roughness: 0.36,
                        metalness: isPlayerPreview ? 0.36 : 0.42
                    });
                    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.008, 10, 24), frameMat);
                    rim.scale.set(0.84, 1.15, 1.0);
                    rim.position.y = 0.52;
                    racketPivot.add(rim);

                    const strMesh = new THREE.Mesh(
                        new THREE.CircleGeometry(0.109, 20),
                        new THREE.MeshBasicMaterial({
                            map: TextureModule.createStringBedTexture(this.activeOpponentOverride ? 0xcbd5df : stPal.hex),
                            transparent: true,
                            opacity: 0.70,
                            side: THREE.DoubleSide,
                            depthWrite: false
                        })
                    );
                    strMesh.scale.set(0.83, 1.14, 1.0);
                    strMesh.position.y = 0.52;
                    racketPivot.add(strMesh);
                }

                return { shoulder: armPivot, elbow, racketPivot };
            };

            const leftArm = buildArm(-1, false);
            const rightArm = buildArm(1, true);

            this.aiDefaultRig = { root, hipGroup, torso, head, leftLeg, rightLeg, leftArm, rightArm };
            this.aiArmPivot = rightArm.shoulder;

            // Chỉ hiện rig mặc định khi không gắn mô hình tùy chỉnh (hoặc đang xem đối thủ Online)
            root.visible = !this.aiCustomRoot || !!this.activeOpponentOverride;
            this.aiGroup.add(root);
        },

        applyCosmetics(cosmetics) {
            if (!this.scene) return;
            const isOutdoor = cosmetics.venue === 'outdoor';
            if (this.indoorGroup) this.indoorGroup.visible = !isOutdoor;
            if (this.outdoorGroup) this.outdoorGroup.visible = isOutdoor;

            const courtPal = PALETTES.court.find((c) => c.id === cosmetics.court) || PALETTES.court[0];
            if (this.courtMesh && this.courtMesh.material) {
                const oldMap = this.courtMesh.material.map;
                this.courtMesh.material.map = TextureModule.createCourtTexture(courtPal);
                this.courtMesh.material.needsUpdate = true;
                if (oldMap) oldMap.dispose();
            }

            const rkPal = PALETTES.racket.find((p) => p.id === cosmetics.racket) || PALETTES.racket[0];
            const stPal = PALETTES.strings.find((p) => p.id === cosmetics.strings) || PALETTES.strings[0];
            const wbPal = PALETTES.wristband.find((p) => p.id === cosmetics.wristband) || PALETTES.wristband[0];

            if (this.racketFrameMat) this.racketFrameMat.color.setHex(rkPal.hex);
            if (this.racketWristMat) this.racketWristMat.color.setHex(wbPal.hex);
            if (this.racketStringMat) {
                const oldStr = this.racketStringMat.map;
                this.racketStringMat.map = TextureModule.createStringBedTexture(stPal.hex);
                this.racketStringMat.needsUpdate = true;
                if (oldStr) oldStr.dispose();
            }
            if (this.playerSkinMat) {
                this.playerSkinMat.color.setHex(cosmetics.playerGender === 'female' ? 0xe0ba9f : 0xd4a98b);
            }
            if (this.playerSleeveMat) {
                const plShirtPal = findShirtPalette(cosmetics.playerShirt, true);
                this.playerSleeveMat.color.setHex(plShirtPal.hex);
            }

            const isPlayerPreview = !this.activeOpponentOverride && this.lockerPreviewTarget === 'player';
            const desiredSlot = isPlayerPreview ? 'player' : 'ai';
            this._useCustomSlot(desiredSlot);

            this._rebuildAI(cosmetics);

            if (this.aiCustomRoot && !this.activeOpponentOverride) {
                this.updateCustomModelAppearance(desiredSlot, cosmetics);
                this.aiCustomRoot.visible = true;
            } else if (this.aiCustomRoot) {
                this.aiCustomRoot.visible = false;
            }
        },

        updateEnvironmentAmbient(dt) {
            const t = performance.now() * 0.001;
            if (this.outdoorGroup && this.outdoorGroup.visible) {
                this.outdoorTrees.forEach((tree) => {
                    if (tree.userData && tree.userData.crown) {
                        tree.userData.crown.rotation.z = Math.sin(t * 0.75 + tree.userData.phase) * 0.026;
                        tree.userData.crown.rotation.x = Math.cos(t * 0.55 + tree.userData.phase) * 0.014;
                    }
                });
                this.outdoorClouds.forEach((cloud) => {
                    cloud.position.x += dt * (cloud.userData.speed || 0.35);
                    if (cloud.position.x > 34) cloud.position.x = -34;
                });
            }
        },

        resetShuttleTrail() {
            this.trailHistory.length = 0;
            if (this.trailLine) this.trailLine.visible = false;
        },

        updateShuttleVisual(pos, vel, activeFlight) {
            if (!this.shuttleGroup) return;
            this.shuttleGroup.position.set(pos.x, pos.y, pos.z);

            const speed = Math.hypot(vel.x, vel.y, vel.z);
            if (activeFlight && speed > 0.25) {
                this._tmpV1.set(pos.x + vel.x, pos.y + vel.y, pos.z + vel.z);
                this.shuttleGroup.lookAt(this._tmpV1);
            } else {
                this.shuttleGroup.rotation.set(-0.35, 0.2, 0);
            }

            if (this.shuttleShadowMesh) {
                const h = Math.max(0, pos.y);
                this.shuttleShadowMesh.position.set(pos.x, 0.012, pos.z);
                const s = Math.max(0.45, 1.15 - h * 0.12);
                this.shuttleShadowMesh.scale.set(s, s, 1);
                this.shuttleShadowMesh.material.opacity = Math.max(0.14, 0.65 - h * 0.09);
            }

            if (activeFlight && this.trailLine) {
                this.trailHistory.push({ x: pos.x, y: pos.y, z: pos.z });
                if (this.trailHistory.length > this.trailMaxPts) {
                    this.trailHistory.shift();
                }
                const n = this.trailHistory.length;
                for (let i = 0; i < this.trailMaxPts; i++) {
                    const pt = this.trailHistory[Math.min(i, n - 1)];
                    this.trailPositions[i * 3] = pt.x;
                    this.trailPositions[i * 3 + 1] = pt.y;
                    this.trailPositions[i * 3 + 2] = pt.z;
                }
                this.trailLine.geometry.attributes.position.needsUpdate = true;
                this.trailLine.geometry.setDrawRange(0, n);
                this.trailLine.visible = n >= 2;
                this.trailLine.material.color.setHex(speed > 17 ? 0xd9b355 : 0xc8d3de);
                this.trailLine.material.opacity = speed > 17 ? 0.56 : 0.34;
            }
        },

        spawnImpactBurst(x, y, z, colorHex = 0xd4a122, isHeavy = false) {
            if (!this.scene) return;
            const count = isHeavy ? 14 : 7;
            const ringGeo = new THREE.RingGeometry(0.05, 0.11, 18);
            const ringMat = new THREE.MeshBasicMaterial({
                color: colorHex,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.78,
                depthWrite: false
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.position.set(x, y, z);
            if (this.camera) ring.lookAt(this.camera.position);
            this.scene.add(ring);

            const sparks = [];
            const sparkGeo = new THREE.SphereGeometry(isHeavy ? 0.022 : 0.014, 6, 6);
            const sparkMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 });
            for (let i = 0; i < count; i++) {
                const m = new THREE.Mesh(sparkGeo, sparkMat);
                m.position.set(x, y, z);
                const angle = Math.random() * Math.PI * 2;
                const spd = (isHeavy ? 2.6 : 1.5) * (0.45 + Math.random() * 0.7);
                this.scene.add(m);
                sparks.push({
                    mesh: m,
                    vx: Math.cos(angle) * spd,
                    vy: (Math.random() - 0.35) * spd,
                    vz: Math.sin(angle) * spd
                });
            }

            this.impactBursts.push({ ring, sparks, life: 0, maxLife: isHeavy ? 0.36 : 0.24 });
        },

        updateImpactBursts(dt) {
            if (!this.scene) return;
            for (let i = this.impactBursts.length - 1; i >= 0; i--) {
                const b = this.impactBursts[i];
                b.life += dt;
                const p = b.life / b.maxLife;
                if (p >= 1) {
                    this.scene.remove(b.ring);
                    b.ring.geometry.dispose();
                    b.ring.material.dispose();
                    b.sparks.forEach((s) => this.scene.remove(s.mesh));
                    if (b.sparks[0]) {
                        b.sparks[0].mesh.geometry.dispose();
                        b.sparks[0].mesh.material.dispose();
                    }
                    this.impactBursts.splice(i, 1);
                    continue;
                }
                const sc = 1 + p * 3.8;
                b.ring.scale.set(sc, sc, 1);
                b.ring.material.opacity = (1 - p) * 0.72;
                b.sparks.forEach((s) => {
                    s.mesh.position.x += s.vx * dt;
                    s.mesh.position.y += s.vy * dt;
                    s.mesh.position.z += s.vz * dt;
                    s.mesh.material.opacity = (1 - p) * 0.85;
                });
            }
        },

        updateFPVAnimation(dt, moveSpeed, swingTimer, swingKind, isServing, playerJumpY) {
            if (!this.racketRig) return;
            const t = performance.now() * 0.001;
            const bob = Math.sin(t * 9.5) * Math.min(1, moveSpeed / 4.5) * 0.016 + Math.sin(t * 2.1) * 0.006;

            if (this.leftHandMesh) {
                this.leftHandMesh.visible = !!isServing;
                if (isServing) {
                    this.leftHandMesh.position.y = -0.26 + Math.sin(t * 3.2) * 0.01;
                }
            }

            if (swingTimer > 0) {
                const dur = (swingKind === 'smash' || swingKind === 'jump_smash') ? 0.30 : 0.24;
                const progress = 1 - Math.max(0, Math.min(1, swingTimer / dur));
                let rotX = 0;
                let rotY = 0;
                let rotZ = 0;
                let offX = 0;
                let offY = 0;
                let offZ = 0;

                if (swingKind === 'smash' || swingKind === 'jump_smash' || swingKind === 'net_kill') {
                    // Vung tay đập dứt khoát từ trên cao xuống trước mặt
                    const s = Math.sin(progress * Math.PI);
                    rotX = -1.45 + progress * 2.55;
                    rotY = -0.18 + progress * 0.52;
                    rotZ = -0.35 + progress * 0.85;
                    offX = -0.18 * s;
                    offY = 0.24 * Math.sin((1 - progress) * Math.PI * 0.85);
                    offZ = -0.22 * s;
                    if (this.smashTrailMesh) {
                        this.smashTrailMesh.material.opacity = Math.max(0, Math.sin(progress * Math.PI) * 0.65);
                    }
                } else if (swingKind === 'drop' || swingKind === 'slice_drop' || swingKind === 'defend_block' || swingKind === 'serve_short') {
                    const s = Math.sin(progress * Math.PI);
                    rotX = 0.15 + s * 0.65;
                    rotY = s * 0.36;
                    rotZ = 0.18 + s * 0.22;
                    offX = -0.09 * s;
                    offY = 0.06 * s;
                    offZ = -0.14 * s;
                } else {
                    // Phông / Đỡ bung cao / Giao cầu cao
                    const s = Math.sin(progress * Math.PI);
                    rotX = 0.45 - progress * 1.45;
                    rotY = -0.12 + s * 0.38;
                    rotZ = -0.12 + s * 0.42;
                    offX = -0.12 * s;
                    offY = 0.14 * s;
                    offZ = -0.18 * s;
                }

                this.racketRig.position.set(0.36 + offX, -0.34 + offY + bob, -0.58 + offZ);
                this.racketRig.rotation.set(rotX, rotY, rotZ);
            } else {
                if (this.smashTrailMesh) {
                    this.smashTrailMesh.material.opacity = 0;
                }
                const targetX = isServing ? 0.28 : 0.36;
                const targetY = isServing ? -0.38 : -0.34 + bob - Math.min(0.06, playerJumpY * 0.05);
                const targetZ = isServing ? -0.54 : -0.58;
                this.racketRig.position.lerp(this._tmpV1.set(targetX, targetY, targetZ), Math.min(1, dt * 12));
                this.racketRig.rotation.x += ((isServing ? 0.22 : 0.05) - this.racketRig.rotation.x) * Math.min(1, dt * 12);
                this.racketRig.rotation.y += ((isServing ? -0.12 : 0.04) - this.racketRig.rotation.y) * Math.min(1, dt * 12);
                this.racketRig.rotation.z += ((isServing ? 0.18 : 0.06) - this.racketRig.rotation.z) * Math.min(1, dt * 12);
            }
        },

        updateAIAnimation(dt, aiState, isLockerPreview = false) {
            if (!this.aiGroup) return;
            const px = isLockerPreview ? 0 : aiState.x;
            const pz = isLockerPreview ? -0.8 : aiState.z;

            const activeSmash = isLockerPreview ? this.lockerPreviewSmashTimer : (aiState.swingTimer || 0);
            const activeDur = isLockerPreview
                ? Math.max(0.25, this.lockerPreviewSmashDur || 0.72)
                : Math.max(0.20, aiState.swingDur || (this._isSmashSwingKind(aiState.swingKind) ? 0.52 : 0.30));
            const activeKind = isLockerPreview
                ? (this.lockerPreviewSwingKind || 'smash')
                : (aiState.swingKind || (activeSmash > 0 ? 'clear' : 'ready'));
            const isSmashSwing = activeSmash > 0 && this._isSmashSwingKind(activeKind);

            let jumpY = aiState.jumpY || 0;
            if (isLockerPreview) {
                if (this.lockerPreviewSmashTimer > 0 && isSmashSwing) {
                    const p = 1 - Math.max(0, Math.min(1, this.lockerPreviewSmashTimer / activeDur));
                    // 0..0.16: lấy đà khuỵu gối; 0.16..0.82: bật nhảy trên không; 0.82..1.0: tiếp đất nhún gối
                    if (p > 0.16 && p < 0.82) {
                        const airP = (p - 0.16) / 0.66;
                        jumpY = Math.sin(airP * Math.PI) * 0.56;
                    } else {
                        jumpY = 0;
                    }
                } else {
                    jumpY = 0;
                }
            }

            this.aiGroup.position.set(px, jumpY, pz);
            if (!isLockerPreview) {
                this.aiGroup.rotation.y = aiState.facingY || 0;
            }
            if (this.aiShadowMesh) {
                this.aiShadowMesh.position.set(px, 0.009, pz);
                const s = Math.max(0.55, 1.08 - jumpY * 0.45);
                this.aiShadowMesh.scale.set(s, s, 1);
                this.aiShadowMesh.material.opacity = Math.max(0.28, 0.72 - jumpY * 0.40);
            }

            const speed = isLockerPreview
                ? (this.lockerPreviewRun ? 4.2 : 0)
                : Math.hypot(aiState.vx || 0, aiState.vz || 0);
            const t = performance.now() * 0.001;
            if (speed > 0.25) {
                this.aiStridePhase += dt * (4.5 + speed * 1.45);
            }

            if (isLockerPreview && this.lockerPreviewSmashTimer > 0) {
                this.lockerPreviewSmashTimer = Math.max(0, this.lockerPreviewSmashTimer - dt);
            }

            // Hoạt ảnh cho nhân vật mặc định 3D
            if (this.aiDefaultRig && this.aiDefaultRig.root.visible) {
                const { hipGroup, torso, leftLeg, rightLeg, leftArm, rightArm } = this.aiDefaultRig;
                const runAmp = Math.min(1, speed / 4.2);

                if (activeSmash > 0) {
                    const p = 1 - Math.max(0, Math.min(1, activeSmash / activeDur));
                    if (isSmashSwing) {
                        const dip = p < 0.16 ? Math.sin((p / 0.16) * Math.PI) * 0.12 : (p > 0.82 ? Math.sin(((p - 0.82) / 0.18) * Math.PI) * 0.10 : 0);
                        hipGroup.position.y = 0.92 - dip;
                        const whip = p < 0.48 ? 0 : Math.min(1, (p - 0.48) / 0.22);
                        torso.rotation.x = -0.28 + whip * 0.58;
                        torso.rotation.y = -0.44 + whip * 0.82;
                        rightArm.shoulder.rotation.x = -3.15 + whip * 2.85;
                        rightArm.shoulder.rotation.z = -0.38 + whip * 0.48;
                        rightArm.elbow.rotation.x = -0.78 + whip * 0.62;
                        leftArm.shoulder.rotation.x = -1.65 + whip * 1.35;
                        leftLeg.hip.rotation.x = p > 0.16 && p < 0.82 ? 0.42 : 0.22;
                        rightLeg.hip.rotation.x = p > 0.16 && p < 0.82 ? 0.34 : -0.18;
                        leftLeg.knee.rotation.x = p > 0.16 && p < 0.82 ? 0.82 : 0.32;
                        rightLeg.knee.rotation.x = p > 0.16 && p < 0.82 ? 0.68 : 0.22;
                    } else {
                        hipGroup.position.y = 0.92;
                        torso.rotation.x = -0.18 + p * 0.40;
                        torso.rotation.y = -0.32 + p * 0.58;
                        rightArm.shoulder.rotation.x = -2.45 + p * 2.15;
                        rightArm.shoulder.rotation.z = -0.32 + p * 0.26;
                        rightArm.elbow.rotation.x = -0.48 + p * 0.34;
                        leftArm.shoulder.rotation.x = -0.62 + p * 0.50;
                        leftLeg.hip.rotation.x = 0.24;
                        rightLeg.hip.rotation.x = -0.20;
                        leftLeg.knee.rotation.x = 0.32;
                        rightLeg.knee.rotation.x = 0.20;
                    }
                } else if (runAmp > 0.08) {
                    const s = Math.sin(this.aiStridePhase);
                    const c = Math.cos(this.aiStridePhase);
                    hipGroup.position.y = 0.94 + Math.abs(c) * 0.04 * runAmp;
                    torso.rotation.x = 0.14 * runAmp;
                    torso.rotation.y = s * 0.12 * runAmp;
                    leftLeg.hip.rotation.x = s * 0.65 * runAmp;
                    rightLeg.hip.rotation.x = -s * 0.65 * runAmp;
                    leftLeg.knee.rotation.x = Math.max(0, -s) * 0.72 * runAmp;
                    rightLeg.knee.rotation.x = Math.max(0, s) * 0.72 * runAmp;
                    leftArm.shoulder.rotation.x = -s * 0.55 * runAmp;
                    leftArm.elbow.rotation.x = -0.48;
                    rightArm.shoulder.rotation.x = -0.42 + s * 0.28 * runAmp;
                    rightArm.shoulder.rotation.z = -0.18;
                    rightArm.elbow.rotation.x = -0.58;
                } else {
                    const breathe = Math.sin(t * 2.6);
                    hipGroup.position.y = 0.92 + breathe * 0.012;
                    torso.rotation.x = 0.08;
                    torso.rotation.y = Math.sin(t * 1.1) * 0.04;
                    leftLeg.hip.rotation.x = -0.14;
                    rightLeg.hip.rotation.x = 0.10;
                    leftLeg.knee.rotation.x = 0.22;
                    rightLeg.knee.rotation.x = 0.20;
                    leftArm.shoulder.rotation.x = -0.30;
                    leftArm.elbow.rotation.x = -0.55;
                    rightArm.shoulder.rotation.x = -0.68 + breathe * 0.04;
                    rightArm.shoulder.rotation.z = -0.22;
                    rightArm.elbow.rotation.x = -0.65;
                }
            }

            // Hoạt ảnh cho mô hình tùy chỉnh (.FBX / .GLB / .GLTF)
            if (this.aiCustomRoot && this.aiCustomRoot.visible) {
                const desiredState = activeSmash > 0
                    ? (isSmashSwing ? 'smash' : 'swing')
                    : (speed > 0.35 ? 'run' : 'idle');
                const swingJustStarted = activeSmash > 0 && this.aiCustomLastSwingTimer <= 0.001;
                this.aiCustomLastSwingTimer = activeSmash;

                const useClip = this._selectCustomAIAction(desiredState, swingJustStarted, speed, activeDur);
                if (useClip && this.aiCustomMixer) {
                    const rate = desiredState === 'run'
                        ? Math.min(1.65, 0.72 + speed * 0.21)
                        : (desiredState === 'idle' ? 0.95 : 1.0);
                    this.aiCustomMixer.update(dt * rate);
                    this.aiHasPlayingClip = true;
                } else {
                    this.aiHasPlayingClip = false;
                    if (this.aiRig) {
                        this._animateCustomRigBones(dt, speed, activeSmash, activeDur, activeKind, jumpY);
                    }
                }
            }
        },

        _isSmashSwingKind(kind) {
            return kind === 'smash' || kind === 'jump_smash' || kind === 'net_kill';
        },

        _selectCustomAIAction(desiredState, swingJustStarted, speed, swingDur) {
            if (!this.aiCustomMixer || !this.aiCustomActions) return false;
            const actions = this.aiCustomActions;
            const hasRig = !!this.aiRig;

            // Chọn clip đúng trạng thái nếu model có; nếu model có xương và thiếu clip cho trạng thái đó -> dùng procedural
            let chosen = null;
            if (desiredState === 'smash') {
                chosen = actions.smash[0] || (!hasRig ? (actions.swing[0] || actions.other[0]) : null);
            } else if (desiredState === 'swing') {
                chosen = actions.swing[0] || (!hasRig ? actions.other[0] : null);
            } else if (desiredState === 'run') {
                chosen = actions.run[0] || (!hasRig ? actions.other[0] : null);
            } else {
                chosen = actions.idle[0] || (!hasRig ? actions.other[0] : null);
            }

            if (!chosen) {
                if (this.aiCustomActiveAction) {
                    this.aiCustomActiveAction.stop();
                    this.aiCustomActiveAction.enabled = false;
                    this.aiCustomActiveAction = null;
                }
                this.aiCustomActiveState = 'procedural_' + desiredState;
                return false;
            }

            const prev = this.aiCustomActiveAction;
            if (prev !== chosen || (swingJustStarted && (desiredState === 'smash' || desiredState === 'swing'))) {
                if (prev && prev !== chosen) {
                    prev.fadeOut(0.14);
                }
                chosen.enabled = true;
                chosen.setEffectiveWeight(1);
                if (desiredState === 'smash' || desiredState === 'swing') {
                    const clipDur = Math.max(0.05, chosen.getClip().duration || 0.5);
                    chosen.setLoop(THREE.LoopOnce, 1);
                    chosen.clampWhenFinished = true;
                    chosen.setEffectiveTimeScale(Math.max(0.45, Math.min(2.8, clipDur / Math.max(0.22, swingDur))));
                    chosen.reset();
                } else {
                    chosen.setLoop(THREE.LoopRepeat, Infinity);
                    chosen.clampWhenFinished = false;
                    chosen.setEffectiveTimeScale(1.0);
                    if (prev !== chosen) chosen.reset();
                }
                if (prev && prev !== chosen) {
                    chosen.crossFadeFrom(prev, 0.14, false);
                }
                chosen.play();
                this.aiCustomActiveAction = chosen;
            }
            this.aiCustomActiveState = desiredState;
            return true;
        },

        _ensureCustomPoseState() {
            if (!this.aiCustomPoseState) {
                this.aiCustomPoseState = {
                    hipY: 0, hipRx: 0, hipRy: 0, hipRz: 0,
                    spineRx: 0, spineRy: 0, spineRz: 0,
                    chestRx: 0, chestRy: 0, chestRz: 0,
                    neckRx: 0, neckRy: 0, neckRz: 0,
                    headRx: 0, headRy: 0, headRz: 0,
                    lShRx: 0, lShRy: 0, lShRz: 0,
                    rShRx: 0, rShRy: 0, rShRz: 0,
                    lArmRx: -0.22, lArmRy: 0, lArmRz: 0.14,
                    lForeRx: -0.45, lForeRy: 0, lForeRz: 0,
                    rArmRx: -0.35, rArmRy: 0, rArmRz: -0.16,
                    rForeRx: -0.60, rForeRy: 0, rForeRz: 0,
                    rHandRx: 0, rHandRy: 0, rHandRz: 0,
                    lHandRx: 0, lHandRy: 0, lHandRz: 0,
                    lThighRx: -0.10, lThighRy: 0, lThighRz: 0.04,
                    rThighRx: 0.08, rThighRy: 0, rThighRz: -0.04,
                    lKneeRx: 0.18, rKneeRx: 0.18,
                    lFootRx: -0.06, rFootRx: -0.06
                };
            }
            return this.aiCustomPoseState;
        },

        _refreshCustomRigAxes() {
            const rig = this.aiRig;
            if (!rig || !this.aiCustomRoot || !this.aiCustomLoadedObj) return;

            // Tạm đưa mọi xương về tư thế nghỉ ban đầu để đo hướng chuẩn trong hệ tọa độ nhân vật (aiCustomRoot)
            Object.values(rig).forEach((entry) => {
                if (!entry || !entry.bone) return;
                entry.bone.quaternion.copy(entry.restLocalQuat);
                if (entry.restLocalPos) entry.bone.position.copy(entry.restLocalPos);
            });
            this.aiCustomRoot.updateMatrixWorld(true);

            const rootWorldQuat = new THREE.Quaternion();
            this.aiCustomRoot.getWorldQuaternion(rootWorldQuat);
            const rootInvQuat = rootWorldQuat.clone().invert();
            const rootInvMat = new THREE.Matrix4().copy(this.aiCustomRoot.matrixWorld).invert();

            const getCharPos = (bone) => {
                const wp = new THREE.Vector3();
                bone.getWorldPosition(wp);
                return wp.applyMatrix4(rootInvMat);
            };
            const getParentCharQuat = (bone) => {
                const pq = new THREE.Quaternion();
                if (bone.parent) {
                    bone.parent.getWorldQuaternion(pq);
                    pq.premultiply(rootInvQuat);
                }
                return pq;
            };

            const down = new THREE.Vector3(0, -1, 0);
            const computeDropQuat = (fromBone, toBone, maxDeg) => {
                if (!fromBone || !toBone) return new THREE.Quaternion();
                const p0 = getCharPos(fromBone);
                const p1 = getCharPos(toBone);
                const dir = p1.sub(p0);
                if (dir.lengthSq() < 1e-6) return new THREE.Quaternion();
                dir.normalize();
                const dot = Math.max(-1, Math.min(1, dir.dot(down)));
                const angle = Math.acos(dot);
                if (angle < 0.02 || angle > THREE.MathUtils.degToRad(maxDeg)) {
                    return new THREE.Quaternion();
                }
                return new THREE.Quaternion().setFromUnitVectors(dir, down);
            };

            // Tự động đo độ hạ tay / chân từ tư thế nghỉ (hỗ trợ cả T-pose, A-pose và tay xuôi)
            const lArmEnd = (rig.leftForeArm && rig.leftForeArm.bone) || (rig.leftHand && rig.leftHand.bone) || null;
            const rArmEnd = (rig.rightForeArm && rig.rightForeArm.bone) || (rig.rightHand && rig.rightHand.bone) || null;
            const lLegEnd = (rig.leftLeg && rig.leftLeg.bone) || (rig.leftFoot && rig.leftFoot.bone) || null;
            const rLegEnd = (rig.rightLeg && rig.rightLeg.bone) || (rig.rightFoot && rig.rightFoot.bone) || null;

            const lArmDrop = computeDropQuat(rig.leftUpperArm && rig.leftUpperArm.bone, lArmEnd, 130);
            const rArmDrop = computeDropQuat(rig.rightUpperArm && rig.rightUpperArm.bone, rArmEnd, 130);
            const lLegDrop = computeDropQuat(rig.leftUpLeg && rig.leftUpLeg.bone, lLegEnd, 38);
            const rLegDrop = computeDropQuat(rig.rightUpLeg && rig.rightUpLeg.bone, rLegEnd, 38);

            Object.keys(rig).forEach((key) => {
                const entry = rig[key];
                if (!entry || !entry.bone) return;
                const pCharQuat = getParentCharQuat(entry.bone);
                entry.parentCharQuat = pCharQuat;
                entry.parentCharQuatInv = pCharQuat.clone().invert();
                entry.dropQuat = new THREE.Quaternion();
                entry.dropQuatInv = new THREE.Quaternion();
                entry.isLimbChild = false;

                if (key === 'leftUpperArm') {
                    entry.dropQuat.copy(lArmDrop);
                } else if (key === 'rightUpperArm') {
                    entry.dropQuat.copy(rArmDrop);
                } else if (key === 'leftForeArm' || key === 'leftHand') {
                    entry.dropQuat.copy(lArmDrop);
                    entry.dropQuatInv.copy(lArmDrop).invert();
                    entry.isLimbChild = true;
                } else if (key === 'rightForeArm' || key === 'rightHand') {
                    entry.dropQuat.copy(rArmDrop);
                    entry.dropQuatInv.copy(rArmDrop).invert();
                    entry.isLimbChild = true;
                } else if (key === 'leftUpLeg') {
                    entry.dropQuat.copy(lLegDrop);
                } else if (key === 'rightUpLeg') {
                    entry.dropQuat.copy(rLegDrop);
                } else if (key === 'leftLeg' || key === 'leftFoot') {
                    entry.dropQuat.copy(lLegDrop);
                    entry.dropQuatInv.copy(lLegDrop).invert();
                    entry.isLimbChild = true;
                } else if (key === 'rightLeg' || key === 'rightFoot') {
                    entry.dropQuat.copy(rLegDrop);
                    entry.dropQuatInv.copy(rLegDrop).invert();
                    entry.isLimbChild = true;
                }
            });

            // Tính vector dịch chuyển hông theo trục +Y của nhân vật sang tọa độ local của hips.parent
            if (rig.hips && rig.hips.bone) {
                const hipBone = rig.hips.bone;
                const parent = hipBone.parent;
                if (parent) {
                    const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(this.aiCustomRoot.matrixWorld);
                    const p1 = new THREE.Vector3(0, 1, 0).applyMatrix4(this.aiCustomRoot.matrixWorld);
                    parent.worldToLocal(p0);
                    parent.worldToLocal(p1);
                    rig.hips.upLocalVec = p1.sub(p0);
                } else {
                    rig.hips.upLocalVec = new THREE.Vector3(0, 1, 0);
                }
            }

            if (this.aiCustomRigInfo) {
                const lDeg = Math.round(THREE.MathUtils.radToDeg(2 * Math.acos(Math.min(1, Math.abs(lArmDrop.w)))));
                const rDeg = Math.round(THREE.MathUtils.radToDeg(2 * Math.acos(Math.min(1, Math.abs(rArmDrop.w)))));
                const avgDeg = Math.max(lDeg, rDeg);
                this.aiCustomRigInfo.armPose = avgDeg > 65 ? 'T-pose' : (avgDeg > 20 ? 'A-pose' : 'Xuôi tay');
            }
            this._aiCustomRArmDrop = rArmDrop.clone();
        },

        _animateCustomRigBones(dt, speed, swingTimer, swingDur, swingKind, jumpY) {
            const rig = this.aiRig;
            if (!rig) return;
            const P = this._ensureCustomPoseState();
            const isSmash = swingTimer > 0 && this._isSmashSwingKind(swingKind);
            const isLowStroke = swingKind === 'serve_short' || swingKind === 'serve_high' || swingKind === 'drop' || swingKind === 'slice_drop' || swingKind === 'defend_block';
            const runAmp = Math.min(1, speed / 4.0);
            const t = performance.now() * 0.001;

            // Mục tiêu góc quay theo không gian chuẩn nhân vật: +Y lên, +Z trước (về phía lưới), +X trái, -X phải
            // Quy ước tay/chân khi thả dọc (0,-1,0): rx < 0 đưa trước/giơ cao, rx > 0 đưa sau/gập gối,
            // rz < 0 dang tay phải, rz > 0 dang tay trái. Torso (0,+1,0): rx > 0 cúi trước, rx < 0 ưỡn ngực.
            const tg = {
                hipY: 0, hipRx: 0, hipRy: 0, hipRz: 0,
                spineRx: 0.05, spineRy: 0, spineRz: 0,
                chestRx: 0.03, chestRy: 0, chestRz: 0,
                neckRx: -0.02, neckRy: 0, neckRz: 0,
                headRx: -0.02, headRy: 0, headRz: 0,
                lShRx: 0, lShRy: 0, lShRz: 0,
                rShRx: 0, rShRy: 0, rShRz: 0,
                lArmRx: -0.22, lArmRy: 0, lArmRz: 0.16,
                lForeRx: -0.52, lForeRy: 0, lForeRz: 0,
                rArmRx: -0.38, rArmRy: 0, rArmRz: -0.18,
                rForeRx: -0.68, rForeRy: 0, rForeRz: 0,
                rHandRx: 0, rHandRy: 0, rHandRz: 0,
                lHandRx: 0, lHandRy: 0, lHandRz: 0,
                lThighRx: -0.10, lThighRy: 0, lThighRz: 0.05,
                rThighRx: 0.08, rThighRy: 0, rThighRz: -0.05,
                lKneeRx: 0.22, rKneeRx: 0.20,
                lFootRx: -0.06, rFootRx: -0.06
            };

            const lerp = (a, b, k) => a + (b - a) * k;
            const smooth = (x) => {
                const c = Math.max(0, Math.min(1, x));
                return c * c * (3 - 2 * c);
            };
            let blendSpeed = 14;

            if (swingTimer > 0) {
                const p = 1 - Math.max(0, Math.min(1, swingTimer / Math.max(0.20, swingDur)));
                blendSpeed = 24;

                if (isSmash) {
                    // 4 pha nhảy đập cầu: Lấy đà -> Bật nhảy ưỡn ngực/nâng vợt sau đầu -> Quật đập xuống -> Tiếp đất
                    if (p < 0.18) {
                        const k = smooth(p / 0.18);
                        tg.hipY = lerp(0, -0.16, k);
                        tg.hipRx = lerp(0.05, 0.20, k);
                        tg.spineRx = lerp(0.06, 0.20, k);
                        tg.spineRy = lerp(0, -0.22, k);
                        tg.chestRx = lerp(0.04, 0.10, k);
                        tg.chestRy = lerp(0, -0.18, k);
                        tg.lThighRx = lerp(-0.10, -0.68, k);
                        tg.rThighRx = lerp(0.08, -0.60, k);
                        tg.lKneeRx = lerp(0.22, 1.08, k);
                        tg.rKneeRx = lerp(0.20, 0.98, k);
                        tg.lFootRx = lerp(-0.06, -0.32, k);
                        tg.rFootRx = lerp(-0.06, -0.30, k);
                        tg.rArmRx = lerp(-0.40, 0.35, k);
                        tg.rArmRz = lerp(-0.18, -0.26, k);
                        tg.rForeRx = lerp(-0.65, -0.55, k);
                        tg.lArmRx = lerp(-0.22, 0.25, k);
                        tg.lArmRz = lerp(0.16, 0.22, k);
                        tg.lForeRx = lerp(-0.50, -0.40, k);
                    } else if (p < 0.50) {
                        // Bật nhảy lên đỉnh: ưỡn lưng, tay trái chỉ cao hướng cầu, tay phải gập cao sau đầu
                        const k = smooth((p - 0.18) / 0.32);
                        tg.hipY = lerp(-0.16, 0.03, k);
                        tg.hipRx = lerp(0.20, -0.10, k);
                        tg.spineRx = lerp(0.20, -0.24, k);
                        tg.spineRy = lerp(-0.22, -0.32, k);
                        tg.chestRx = lerp(0.10, -0.20, k);
                        tg.chestRy = lerp(-0.18, -0.32, k);
                        tg.chestRz = lerp(0, 0.18, k);
                        tg.headRx = lerp(0, -0.24, k);
                        tg.headRy = lerp(0, 0.32, k);
                        tg.rShRx = lerp(0, -0.22, k);
                        tg.rShRz = lerp(0, -0.18, k);
                        tg.rArmRx = lerp(0.35, -3.38, k);
                        tg.rArmRz = lerp(-0.26, -0.36, k);
                        tg.rForeRx = lerp(-0.55, -1.05, k);
                        tg.rHandRx = lerp(0, 0.35, k);
                        tg.lArmRx = lerp(0.25, -2.05, k);
                        tg.lArmRz = lerp(0.22, 0.24, k);
                        tg.lForeRx = lerp(-0.40, -0.26, k);
                        tg.lThighRx = lerp(-0.68, 0.28, k);
                        tg.rThighRx = lerp(-0.60, 0.42, k);
                        tg.lKneeRx = lerp(1.08, 1.15, k);
                        tg.rKneeRx = lerp(0.98, 1.25, k);
                        tg.lFootRx = lerp(-0.32, 0.48, k);
                        tg.rFootRx = lerp(-0.30, 0.52, k);
                    } else if (p < 0.72) {
                        // Pha quật smash siêu mạnh: gập bụng, xoay vai phải, duỗi khuỷu và gập cổ tay
                        const k = smooth((p - 0.50) / 0.22);
                        tg.hipY = lerp(0.03, 0.01, k);
                        tg.hipRx = lerp(-0.10, 0.16, k);
                        tg.spineRx = lerp(-0.24, 0.26, k);
                        tg.spineRy = lerp(-0.32, 0.24, k);
                        tg.chestRx = lerp(-0.20, 0.24, k);
                        tg.chestRy = lerp(-0.32, 0.36, k);
                        tg.chestRz = lerp(0.18, -0.14, k);
                        tg.headRx = lerp(-0.24, 0.05, k);
                        tg.headRy = lerp(0.32, -0.28, k);
                        tg.rShRx = lerp(-0.22, 0.18, k);
                        tg.rShRz = lerp(-0.18, 0.08, k);
                        tg.rArmRx = lerp(-3.38, -0.62, k);
                        tg.rArmRz = lerp(-0.36, 0.34, k);
                        tg.rForeRx = lerp(-1.05, -0.18, k);
                        tg.rHandRx = lerp(0.35, -0.58, k);
                        tg.lArmRx = lerp(-2.05, 0.32, k);
                        tg.lArmRz = lerp(0.24, 0.18, k);
                        tg.lForeRx = lerp(-0.26, -0.82, k);
                        tg.lThighRx = lerp(0.28, -0.35, k);
                        tg.rThighRx = lerp(0.42, -0.18, k);
                        tg.lKneeRx = lerp(1.15, 0.48, k);
                        tg.rKneeRx = lerp(1.25, 0.38, k);
                        tg.lFootRx = lerp(0.48, 0.28, k);
                        tg.rFootRx = lerp(0.52, 0.32, k);
                    } else {
                        // Hạ cánh & giảm chấn gối, thu vợt về trước ngực
                        const k = smooth((p - 0.72) / 0.28);
                        tg.hipY = lerp(0.01, -0.11, Math.sin(k * Math.PI));
                        tg.hipRx = lerp(0.16, 0.06, k);
                        tg.spineRx = lerp(0.26, 0.10, k);
                        tg.spineRy = lerp(0.24, 0.04, k);
                        tg.chestRx = lerp(0.24, 0.05, k);
                        tg.chestRy = lerp(0.36, 0.06, k);
                        tg.chestRz = lerp(-0.14, 0, k);
                        tg.rArmRx = lerp(-0.62, -0.38, k);
                        tg.rArmRz = lerp(0.34, -0.16, k);
                        tg.rForeRx = lerp(-0.18, -0.68, k);
                        tg.rHandRx = lerp(-0.58, 0, k);
                        tg.lArmRx = lerp(0.32, -0.22, k);
                        tg.lForeRx = lerp(-0.82, -0.52, k);
                        tg.lThighRx = lerp(-0.35, -0.18, k);
                        tg.rThighRx = lerp(-0.18, 0.08, k);
                        tg.lKneeRx = lerp(0.48, 0.52 * Math.sin(k * Math.PI) + 0.24, k);
                        tg.rKneeRx = lerp(0.38, 0.44 * Math.sin(k * Math.PI) + 0.22, k);
                        tg.lFootRx = lerp(0.28, -0.08, k);
                        tg.rFootRx = lerp(0.32, -0.06, k);
                    }
                } else if (isLowStroke) {
                    // Đánh cầu thấp / giao cầu / bỏ nhỏ: bước nhẹ chân phải, vung vợt từ thấp lên trước
                    if (p < 0.36) {
                        const k = smooth(p / 0.36);
                        tg.hipY = lerp(0, -0.07, k);
                        tg.spineRx = lerp(0.06, 0.22, k);
                        tg.spineRy = lerp(0, -0.18, k);
                        tg.chestRy = lerp(0, -0.20, k);
                        tg.rArmRx = lerp(-0.38, 0.42, k);
                        tg.rArmRz = lerp(-0.18, -0.26, k);
                        tg.rForeRx = lerp(-0.68, -0.34, k);
                        tg.lArmRx = lerp(-0.22, -0.78, k);
                        tg.lForeRx = lerp(-0.52, -0.38, k);
                        tg.rThighRx = lerp(0.08, -0.45, k);
                        tg.lThighRx = lerp(-0.10, 0.24, k);
                        tg.rKneeRx = lerp(0.20, 0.56, k);
                        tg.lKneeRx = lerp(0.22, 0.32, k);
                    } else {
                        const k = smooth((p - 0.36) / 0.64);
                        tg.hipY = lerp(-0.07, 0, k);
                        tg.spineRx = lerp(0.22, 0.08, k);
                        tg.spineRy = lerp(-0.18, 0.22, k);
                        tg.chestRy = lerp(-0.20, 0.24, k);
                        tg.rArmRx = lerp(0.42, -1.18, k);
                        tg.rArmRz = lerp(-0.26, 0.12, k);
                        tg.rForeRx = lerp(-0.34, -0.62, k);
                        tg.lArmRx = lerp(-0.78, 0.08, k);
                        tg.lForeRx = lerp(-0.38, -0.58, k);
                        tg.rThighRx = lerp(-0.45, -0.22, k);
                        tg.lThighRx = lerp(0.24, 0.14, k);
                        tg.rKneeRx = lerp(0.56, 0.34, k);
                        tg.lKneeRx = lerp(0.32, 0.26, k);
                    }
                } else {
                    // Phông cầu / vung trên đầu thường (clear / drive / miss)
                    if (p < 0.32) {
                        const k = smooth(p / 0.32);
                        tg.hipY = -0.04;
                        tg.spineRx = lerp(0.06, -0.10, k);
                        tg.spineRy = lerp(0, -0.22, k);
                        tg.chestRy = lerp(0, -0.28, k);
                        tg.rShRz = lerp(0, -0.14, k);
                        tg.rArmRx = lerp(-0.38, -2.75, k);
                        tg.rArmRz = lerp(-0.18, -0.34, k);
                        tg.rForeRx = lerp(-0.68, -0.82, k);
                        tg.lArmRx = lerp(-0.22, -1.05, k);
                        tg.lForeRx = lerp(-0.52, -0.42, k);
                        tg.lThighRx = 0.20;
                        tg.rThighRx = -0.24;
                        tg.lKneeRx = 0.32;
                        tg.rKneeRx = 0.26;
                    } else {
                        const k = smooth((p - 0.32) / 0.68);
                        tg.hipY = lerp(-0.04, -0.01, k);
                        tg.spineRx = lerp(-0.10, 0.18, k);
                        tg.spineRy = lerp(-0.22, 0.26, k);
                        tg.chestRy = lerp(-0.28, 0.30, k);
                        tg.rShRz = lerp(-0.14, 0.04, k);
                        tg.rArmRx = lerp(-2.75, -0.58, k);
                        tg.rArmRz = lerp(-0.34, 0.24, k);
                        tg.rForeRx = lerp(-0.82, -0.28, k);
                        tg.rHandRx = lerp(0.18, -0.30, k);
                        tg.lArmRx = lerp(-1.05, 0.16, k);
                        tg.lForeRx = lerp(-0.42, -0.68, k);
                        tg.lThighRx = lerp(0.20, -0.16, k);
                        tg.rThighRx = lerp(-0.24, 0.12, k);
                        tg.lKneeRx = 0.28;
                        tg.rKneeRx = 0.26;
                    }
                }
            } else if (runAmp > 0.08) {
                // Chạy di chuyển chân-tay chéo nhịp tự nhiên
                const s = Math.sin(this.aiStridePhase);
                const c = Math.cos(this.aiStridePhase);
                blendSpeed = 16;
                tg.hipY = -0.03 + Math.abs(c) * 0.055 * runAmp;
                tg.hipRy = -s * 0.12 * runAmp;
                tg.hipRz = s * 0.04 * runAmp;
                tg.spineRx = 0.12 * runAmp;
                tg.spineRy = s * 0.10 * runAmp;
                tg.chestRx = 0.06 * runAmp;
                tg.chestRy = s * 0.14 * runAmp;
                tg.headRx = -0.10 * runAmp;
                tg.headRy = -s * 0.14 * runAmp;

                tg.lThighRx = -s * 0.68 * runAmp;
                tg.rThighRx = s * 0.68 * runAmp;
                tg.lKneeRx = (0.14 + Math.max(0, s) * 0.92 + Math.max(0, -c) * 0.22) * runAmp;
                tg.rKneeRx = (0.14 + Math.max(0, -s) * 0.92 + Math.max(0, c) * 0.22) * runAmp;
                tg.lFootRx = Math.max(0, -s) * 0.34 * runAmp - Math.max(0, s) * 0.18 * runAmp;
                tg.rFootRx = Math.max(0, s) * 0.34 * runAmp - Math.max(0, -s) * 0.18 * runAmp;

                tg.lArmRx = s * 0.64 * runAmp - 0.12;
                tg.lArmRz = 0.16;
                tg.lForeRx = -0.82 - Math.max(0, -s) * 0.38 * runAmp;

                // Tay phải giữ vợt hơi cao phía trước khi chạy trên sân
                tg.rArmRx = -0.45 - s * 0.30 * runAmp;
                tg.rArmRz = -0.22;
                tg.rForeRx = -0.78 - Math.max(0, s) * 0.24 * runAmp;
            } else {
                // Đứng chờ sẵn sàng đón cầu (nhún gối nhẹ, thở tự nhiên)
                const br = Math.sin(t * 2.5);
                const sway = Math.sin(t * 1.15);
                blendSpeed = 10;
                tg.hipY = -0.04 + br * 0.014;
                tg.hipRy = sway * 0.03;
                tg.spineRx = 0.08 + br * 0.018;
                tg.chestRx = 0.04 + br * 0.016;
                tg.chestRy = -sway * 0.04;
                tg.headRx = -0.08;
                tg.lThighRx = -0.20;
                tg.rThighRx = -0.14;
                tg.lThighRz = 0.09;
                tg.rThighRz = -0.09;
                tg.lKneeRx = 0.38;
                tg.rKneeRx = 0.32;
                tg.lFootRx = -0.16;
                tg.rFootRx = -0.14;
                tg.lArmRx = -0.30 + br * 0.03;
                tg.lArmRz = 0.22;
                tg.lForeRx = -0.62;
                tg.rArmRx = -0.58 + br * 0.04;
                tg.rArmRz = -0.24;
                tg.rForeRx = -0.76;
            }

            // Nội suy góc trực tiếp để cánh tay không bị quay ngược đường tròn ngắn nhất khi giơ qua đầu
            const kBlend = Math.min(1, dt * blendSpeed);
            Object.keys(tg).forEach((k) => {
                P[k] += (tg[k] - P[k]) * kBlend;
            });

            // Áp góc quay từ không gian chuẩn nhân vật -> không gian cục bộ từng xương (hỗ trợ mọi hệ trục rig)
            const applyBone = (key, rx, ry, rz) => {
                const entry = rig[key];
                if (!entry || !entry.bone || !entry.parentCharQuat) return;
                this._tmpEuler.set(rx, ry, rz, 'XYZ');
                this._tmpQ1.setFromEuler(this._tmpEuler); // D_pose trong không gian tay/chân thẳng

                if (entry.isLimbChild && entry.dropQuat && entry.dropQuatInv) {
                    // D_c = D_drop^-1 * D_pose * D_drop
                    this._tmpQ2.copy(entry.dropQuatInv).multiply(this._tmpQ1).multiply(entry.dropQuat);
                } else if (entry.dropQuat) {
                    // D_c = D_pose * D_drop
                    this._tmpQ2.copy(this._tmpQ1).multiply(entry.dropQuat);
                } else {
                    this._tmpQ2.copy(this._tmpQ1);
                }

                // L_target = (P_c^-1 * D_c * P_c) * L_rest
                this._tmpQ3.copy(entry.parentCharQuatInv).multiply(this._tmpQ2).multiply(entry.parentCharQuat);
                entry.bone.quaternion.copy(this._tmpQ3).multiply(entry.restLocalQuat);
            };

            // Chỉ phân bổ độ xoay lên các xương có tồn tại (nếu không có chest thì dồn sang spine)
            const spineFactor = rig.chest ? 1.0 : 1.65;
            applyBone('hips', P.hipRx, P.hipRy, P.hipRz);
            if (rig.hips && rig.hips.bone && rig.hips.restLocalPos && rig.hips.upLocalVec) {
                const dy = Math.max(-0.24, Math.min(0.14, P.hipY));
                rig.hips.bone.position.copy(rig.hips.restLocalPos).addScaledVector(rig.hips.upLocalVec, dy);
            }
            applyBone('spine', P.spineRx * spineFactor, P.spineRy * spineFactor, P.spineRz * spineFactor);
            applyBone('chest', P.chestRx, P.chestRy, P.chestRz);
            applyBone('neck', P.neckRx, P.neckRy, P.neckRz);
            applyBone('head', P.headRx, P.headRy, P.headRz);
            applyBone('leftShoulder', P.lShRx, P.lShRy, P.lShRz);
            applyBone('rightShoulder', P.rShRx, P.rShRy, P.rShRz);
            applyBone('leftUpperArm', P.lArmRx, P.lArmRy, P.lArmRz);
            applyBone('leftForeArm', P.lForeRx, P.lForeRy, P.lForeRz);
            applyBone('leftHand', P.lHandRx, P.lHandRy, P.lHandRz);
            applyBone('rightUpperArm', P.rArmRx, P.rArmRy, P.rArmRz);
            applyBone('rightForeArm', P.rForeRx, P.rForeRy, P.rForeRz);
            applyBone('rightHand', P.rHandRx, P.rHandRy, P.rHandRz);
            applyBone('leftUpLeg', P.lThighRx, P.lThighRy, P.lThighRz);
            applyBone('leftLeg', P.lKneeRx, 0, 0);
            applyBone('leftFoot', P.lFootRx, 0, 0);
            applyBone('rightUpLeg', P.rThighRx, P.rThighRy, P.rThighRz);
            applyBone('rightLeg', P.rKneeRx, 0, 0);
            applyBone('rightFoot', P.rFootRx, 0, 0);
        },

        _detectCustomRigBones(parsedObj) {
            const candidateSet = new Set();
            let skeletonBoneCount = 0;

            // 1) Thu thập xương trực tiếp từ SkinnedMesh.skeleton.bones (đáng tin nhất cho FBX/GLB/VRM)
            parsedObj.traverse((node) => {
                if (node.isSkinnedMesh && node.skeleton && Array.isArray(node.skeleton.bones)) {
                    node.skeleton.bones.forEach((b) => {
                        if (b) {
                            candidateSet.add(b);
                            skeletonBoneCount++;
                        }
                    });
                }
            });

            // 2) Bổ sung node có isBone hoặc Object3D/Group đặt tên giống khớp xương (Blender/Maya/Unity)
            const jointHintRe = /(hips|pelvis|root|spine|chest|torso|neck|head|clavicle|shoulder|upperarm|lowerarm|forearm|hand|wrist|thigh|upleg|lowerleg|shin|calf|foot|ankle|arm|leg|bip\d|mixamo|j_bip|cc_base)/i;
            parsedObj.traverse((node) => {
                if (node.isBone) {
                    candidateSet.add(node);
                } else if (!node.isMesh && node.name && jointHintRe.test(node.name)) {
                    candidateSet.add(node);
                }
            });

            const candidates = Array.from(candidateSet);
            const source = skeletonBoneCount > 0 ? 'SkinnedMesh' : (candidates.some((n) => n.isBone) ? 'BoneTree' : (candidates.length > 0 ? 'NodeHierarchy' : 'None'));

            // Chuẩn hóa tên xương: bỏ prefix hệ thống, tách camelCase & dấu phân cách
            const normalizeName = (raw) => {
                let s = String(raw || '');
                s = s.replace(/^.*[:|/\\]/, ''); // bỏ mixamorig:, Armature|, path/
                s = s.replace(/^(mixamorig\d*_?|j_bip_|cc_base_|bip\d+[_\s-]*|character\d*_?|ue4_|rig_|valvebiped_)/i, '');
                s = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
                s = s.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
                s = s.replace(/[._\-\s]+/g, ' ').trim().toLowerCase();
                return s;
            };

            const junkRe = /\b(twist|roll|end|nub|ik|pole|target|helper|adj|corrective|ctrl|control|mch|widget|socket|prop|hair|skirt|cloth|cape|tail|wing|breast|boob|eye|iris|jaw|tongue|tooth|teeth|ear|nose|lid|eyelid|brow|eyebrow|lip|cheek|face|facial|finger|thumb|index|middle|ring|pinky|little|metacarpal|carpal|toe|toebase|ball)\b/;
            const entries = candidates.map((node) => {
                const rawLower = String(node.name || '').toLowerCase();
                const norm = normalizeName(node.name);
                const tokens = norm ? norm.split(' ') : [];
                let side = null;
                if (tokens.includes('left') || tokens.includes('l') || /(^|[^a-z])l([^a-z]|$)/.test(rawLower.replace(/^[a-z0-9]+:/, '').replace(/^j_bip_/, '')) && !/(^|[^a-z])r([^a-z]|$)/.test(rawLower)) {
                    side = 'L';
                }
                if (tokens.includes('right') || tokens.includes('r') || (/(^|[^a-z])r([^a-z]|$)/.test(rawLower.replace(/^[a-z0-9]+:/, '').replace(/^j_bip_/, '')) && side !== 'L')) {
                    side = 'R';
                }
                if (/(^|[._\-\s])(left|l)([._\-\s0-9]|$)/.test(norm) && !/(^|[._\-\s])(right|r)([._\-\s0-9]|$)/.test(norm)) side = 'L';
                if (/(^|[._\-\s])(right|r)([._\-\s0-9]|$)/.test(norm) && !/(^|[._\-\s])(left|l)([._\-\s0-9]|$)/.test(norm)) side = 'R';
                if (/\bj bip l\b|\bcc base l\b|\bbip01 l\b/.test(rawLower.replace(/[._-]/g, ' '))) side = 'L';
                if (/\bj bip r\b|\bcc base r\b|\bbip01 r\b/.test(rawLower.replace(/[._-]/g, ' '))) side = 'R';
                if (tokens.includes('c') && !side) side = 'C';

                let isJunk = junkRe.test(norm);
                // Riêng Rigify/Blender: ưu tiên DEF- hoặc tên trơn, hạn chế ORG- nếu có bản sạch hơn
                const prefixPenalty = /^(org|mch|wgt)[._\-]/.test(rawLower) ? -60 : (/^def[._\-]/.test(rawLower) ? 10 : 0);
                const boneBonus = node.isBone ? 25 : 0;
                const meshChildPenalty = node.isMesh ? -100 : 0;
                // Tránh ghép nhầm ForeArm vào UpperArm hoặc UpLeg vào Leg khi token quá chung
                return {
                    node, raw: rawLower, norm, tokens, compact: tokens.join(''),
                    side, isJunk, baseScore: prefixPenalty + boneBonus + meshChildPenalty
                };
            });

            const used = new Set();
            const pick = (reqSide, rules) => {
                let best = null;
                let bestScore = -1e9;
                for (let i = 0; i < entries.length; i++) {
                    const e = entries[i];
                    if (used.has(e.node) || e.isJunk) continue;
                    if (reqSide === 'L' && e.side !== 'L') continue;
                    if (reqSide === 'R' && e.side !== 'R') continue;
                    if (reqSide === 'C' && (e.side === 'L' || e.side === 'R')) continue;

                    let ruleScore = 0;
                    for (let r = 0; r < rules.length; r++) {
                        if (rules[r].test(e)) {
                            ruleScore = rules[r].score;
                            break;
                        }
                    }
                    if (ruleScore <= 0) continue;
                    const total = ruleScore + e.baseScore;
                    if (total > bestScore) {
                        bestScore = total;
                        best = e.node;
                    }
                }
                if (best) used.add(best);
                return best;
            };

            const hasTok = (e, ...ws) => ws.every((w) => e.tokens.includes(w));
            const anyTok = (e, ...ws) => ws.some((w) => e.tokens.includes(w));
            const reRule = (re, score) => ({ test: (e) => re.test(e.compact) || re.test(e.norm), score });

            const found = {
                hips: pick('C', [
                    { test: (e) => anyTok(e, 'hips', 'hip', 'pelvis'), score: 120 },
                    reRule(/\b(hips|pelvis|waist)\b/, 100),
                    reRule(/^(root|com)$/, 40)
                ]),
                chest: pick('C', [
                    reRule(/(upperchest|spine2|spine02|spine3|spine03|chest)/, 120),
                    { test: (e) => hasTok(e, 'spine', '2') || hasTok(e, 'spine', '02') || hasTok(e, 'spine', '002') || hasTok(e, 'spine', '003'), score: 115 },
                    { test: (e) => anyTok(e, 'chest', 'upperchest', 'ribcage', 'bust'), score: 110 }
                ]),
                spine: pick('C', [
                    reRule(/^(spine1|spine01|spine001|spine|torso|abdomen)$/, 120),
                    { test: (e) => anyTok(e, 'spine', 'torso', 'abdomen', 'belly'), score: 100 }
                ]),
                neck: pick('C', [
                    { test: (e) => anyTok(e, 'neck'), score: 120 },
                    reRule(/neck/, 90)
                ]),
                head: pick('C', [
                    { test: (e) => anyTok(e, 'head') && !anyTok(e, 'top', 'end'), score: 120 },
                    reRule(/\bhead\b/, 90)
                ]),
                leftShoulder: pick('L', [
                    { test: (e) => anyTok(e, 'shoulder', 'clavicle', 'collar') && !anyTok(e, 'upper'), score: 110 }
                ]),
                rightShoulder: pick('R', [
                    { test: (e) => anyTok(e, 'shoulder', 'clavicle', 'collar') && !anyTok(e, 'upper'), score: 110 }
                ]),
                leftUpperArm: pick('L', [
                    reRule(/(upperarm|uparm|upper_arm|shldr)/, 125),
                    { test: (e) => hasTok(e, 'upper', 'arm') || (anyTok(e, 'arm') && !anyTok(e, 'fore', 'lower', 'hand', 'wrist', 'shoulder', 'collar', 'clavicle')), score: 115 },
                    reRule(/\barm\b/, 90)
                ]),
                rightUpperArm: pick('R', [
                    reRule(/(upperarm|uparm|upper_arm|shldr)/, 125),
                    { test: (e) => hasTok(e, 'upper', 'arm') || (anyTok(e, 'arm') && !anyTok(e, 'fore', 'lower', 'hand', 'wrist', 'shoulder', 'collar', 'clavicle')), score: 115 },
                    reRule(/\barm\b/, 90)
                ]),
                leftForeArm: pick('L', [
                    reRule(/(forearm|lowerarm|elbow)/, 125),
                    { test: (e) => hasTok(e, 'fore', 'arm') || hasTok(e, 'lower', 'arm') || anyTok(e, 'forearm', 'elbow'), score: 115 }
                ]),
                rightForeArm: pick('R', [
                    reRule(/(forearm|lowerarm|elbow)/, 125),
                    { test: (e) => hasTok(e, 'fore', 'arm') || hasTok(e, 'lower', 'arm') || anyTok(e, 'forearm', 'elbow'), score: 115 }
                ]),
                leftHand: pick('L', [
                    { test: (e) => anyTok(e, 'hand', 'wrist', 'palm'), score: 115 }
                ]),
                rightHand: pick('R', [
                    { test: (e) => anyTok(e, 'hand', 'wrist', 'palm'), score: 115 }
                ]),
                leftUpLeg: pick('L', [
                    reRule(/(upleg|upperleg|thigh)/, 125),
                    { test: (e) => hasTok(e, 'up', 'leg') || hasTok(e, 'upper', 'leg') || anyTok(e, 'thigh'), score: 120 }
                ]),
                rightUpLeg: pick('R', [
                    reRule(/(upleg|upperleg|thigh)/, 125),
                    { test: (e) => hasTok(e, 'up', 'leg') || hasTok(e, 'upper', 'leg') || anyTok(e, 'thigh'), score: 120 }
                ]),
                leftLeg: pick('L', [
                    reRule(/(lowerleg|shin|calf|knee)/, 125),
                    { test: (e) => hasTok(e, 'lower', 'leg') || anyTok(e, 'shin', 'calf', 'knee') || (anyTok(e, 'leg') && !anyTok(e, 'up', 'upper', 'thigh', 'foot', 'ankle')), score: 115 }
                ]),
                rightLeg: pick('R', [
                    reRule(/(lowerleg|shin|calf|knee)/, 125),
                    { test: (e) => hasTok(e, 'lower', 'leg') || anyTok(e, 'shin', 'calf', 'knee') || (anyTok(e, 'leg') && !anyTok(e, 'up', 'upper', 'thigh', 'foot', 'ankle')), score: 115 }
                ]),
                leftFoot: pick('L', [
                    { test: (e) => anyTok(e, 'foot', 'ankle'), score: 115 }
                ]),
                rightFoot: pick('R', [
                    { test: (e) => anyTok(e, 'foot', 'ankle'), score: 115 }
                ])
            };

            // Nếu thiếu spine nhưng có chest thì chuyển chest thành spine để không bỏ trống xoay thân
            if (!found.spine && found.chest) {
                found.spine = found.chest;
                found.chest = null;
            }

            // Fallback nhận diện theo vị trí không gian nếu tên xương quá lạ (Bone.001, joint_12...)
            const mappedCountNow = Object.values(found).filter(Boolean).length;
            if (mappedCountNow < 4 && candidates.length >= 6) {
                parsedObj.updateMatrixWorld(true);
                const tmpBox = new THREE.Box3().setFromObject(parsedObj);
                const size = new THREE.Vector3();
                const center = new THREE.Vector3();
                tmpBox.getSize(size);
                tmpBox.getCenter(center);
                const h = Math.max(0.001, size.y);
                const w = Math.max(0.001, size.x);

                const boneInfo = candidates
                    .filter((b) => !used.has(b) && (b.isBone || skeletonBoneCount > 0))
                    .map((b) => {
                        const wp = new THREE.Vector3();
                        b.getWorldPosition(wp);
                        return {
                            node: b,
                            nx: (wp.x - center.x) / w,
                            ny: (wp.y - tmpBox.min.y) / h
                        };
                    });

                const pickSpatial = (key, testFn, scoreFn) => {
                    if (found[key]) return;
                    let best = null;
                    let bestScore = -1e9;
                    boneInfo.forEach((bi) => {
                        if (used.has(bi.node) || !testFn(bi)) return;
                        const sc = scoreFn(bi);
                        if (sc > bestScore) { bestScore = sc; best = bi.node; }
                    });
                    if (best) { used.add(best); found[key] = best; }
                };

                pickSpatial('hips', (b) => Math.abs(b.nx) < 0.12 && b.ny > 0.42 && b.ny < 0.62, (b) => -Math.abs(b.ny - 0.52) - Math.abs(b.nx));
                pickSpatial('spine', (b) => Math.abs(b.nx) < 0.12 && b.ny > 0.54 && b.ny < 0.78, (b) => -Math.abs(b.ny - 0.66) - Math.abs(b.nx));
                pickSpatial('head', (b) => Math.abs(b.nx) < 0.12 && b.ny > 0.82 && b.ny < 1.02, (b) => b.ny - Math.abs(b.nx));
                pickSpatial('leftUpperArm', (b) => b.nx > 0.10 && b.nx < 0.42 && b.ny > 0.66 && b.ny < 0.90, (b) => -Math.abs(b.nx - 0.22) - Math.abs(b.ny - 0.78));
                pickSpatial('rightUpperArm', (b) => b.nx < -0.10 && b.nx > -0.42 && b.ny > 0.66 && b.ny < 0.90, (b) => -Math.abs(b.nx + 0.22) - Math.abs(b.ny - 0.78));
                pickSpatial('leftForeArm', (b) => b.nx > 0.20 && b.ny > 0.46 && b.ny < 0.90, (b) => -Math.abs(b.ny - 0.70) + b.nx * 0.4);
                pickSpatial('rightForeArm', (b) => b.nx < -0.20 && b.ny > 0.46 && b.ny < 0.90, (b) => -Math.abs(b.ny - 0.70) - b.nx * 0.4);
                pickSpatial('leftHand', (b) => b.nx > 0.18 && b.ny > 0.35 && b.ny < 0.88, (b) => b.nx - Math.abs(b.ny - 0.52) * 0.5);
                pickSpatial('rightHand', (b) => b.nx < -0.18 && b.ny > 0.35 && b.ny < 0.88, (b) => -b.nx - Math.abs(b.ny - 0.52) * 0.5);
                pickSpatial('leftUpLeg', (b) => b.nx > 0.03 && b.nx < 0.28 && b.ny > 0.36 && b.ny < 0.58, (b) => -Math.abs(b.ny - 0.48) - Math.abs(b.nx - 0.12));
                pickSpatial('rightUpLeg', (b) => b.nx < -0.03 && b.nx > -0.28 && b.ny > 0.36 && b.ny < 0.58, (b) => -Math.abs(b.ny - 0.48) - Math.abs(b.nx + 0.12));
                pickSpatial('leftLeg', (b) => b.nx > 0.03 && b.nx < 0.30 && b.ny > 0.14 && b.ny < 0.40, (b) => -Math.abs(b.ny - 0.26));
                pickSpatial('rightLeg', (b) => b.nx < -0.03 && b.nx > -0.30 && b.ny > 0.14 && b.ny < 0.40, (b) => -Math.abs(b.ny - 0.26));
            }

            const rig = {};
            const mappedKeys = [];
            Object.keys(found).forEach((key) => {
                const bone = found[key];
                if (!bone) return;
                rig[key] = {
                    bone,
                    restLocalQuat: bone.quaternion.clone(),
                    restLocalPos: bone.position.clone()
                };
                mappedKeys.push(key);
            });

            return {
                rig: mappedKeys.length > 0 ? rig : null,
                info: {
                    boneCount: mappedKeys.length,
                    totalCandidates: candidates.length,
                    source,
                    mappedKeys,
                    armPose: 'Xuôi tay'
                }
            };
        },

        _classifyCustomClips(parsedObj, animations) {
            const buckets = { idle: [], run: [], swing: [], smash: [], other: [] };
            if (!this.aiCustomMixer || !Array.isArray(animations) || animations.length === 0) {
                return { actions: buckets, validCount: 0, classifiedCount: 0 };
            }

            const isDynamicClip = (clip) => {
                if (!clip || !Array.isArray(clip.tracks) || clip.tracks.length === 0) return false;
                if ((clip.duration || 0) < 0.05) return false;
                for (let i = 0; i < clip.tracks.length; i++) {
                    const tr = clip.tracks[i];
                    const vals = tr.values;
                    const stride = tr.getValueSize ? tr.getValueSize() : 3;
                    if (!vals || vals.length <= stride) continue;
                    for (let j = stride; j < vals.length; j += stride) {
                        for (let k = 0; k < stride; k++) {
                            if (Math.abs(vals[j + k] - vals[k]) > 1e-4) {
                                return true;
                            }
                        }
                    }
                }
                return false;
            };

            let validCount = 0;
            let classifiedCount = 0;
            animations.forEach((clip) => {
                if (!isDynamicClip(clip)) return;
                const action = this.aiCustomMixer.clipAction(clip);
                const nm = String(clip.name || '').toLowerCase();
                validCount++;
                if (/(smash|jump_?attack|spike|slam|overhead|power)/.test(nm)) {
                    buckets.smash.push(action); classifiedCount++;
                } else if (/(swing|hit|attack|stroke|forehand|backhand|clear|drop|serve|slash|strike)/.test(nm)) {
                    buckets.swing.push(action); classifiedCount++;
                } else if (/(run|jog|sprint|walk|move|locomotion|stride)/.test(nm)) {
                    buckets.run.push(action); classifiedCount++;
                } else if (/(idle|stand|breath|ready|wait|rest)/.test(nm)) {
                    buckets.idle.push(action); classifiedCount++;
                } else {
                    buckets.other.push(action);
                }
            });

            return { actions: buckets, validCount, classifiedCount };
        },

        _loadExternalScript(url) {
            if (this._loadedExternalScripts[url]) return this._loadedExternalScripts[url];
            const p = new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = url;
                s.async = true;
                s.onload = () => resolve(true);
                s.onerror = () => {
                    delete this._loadedExternalScripts[url];
                    s.remove();
                    reject(new Error('Không tải được script: ' + url));
                };
                document.head.appendChild(s);
            });
            this._loadedExternalScripts[url] = p;
            return p;
        },

        _getCustomSlotKeys() {
            return [
                'aiCustomRoot', 'aiCustomPivot', 'aiCustomYawGroup', 'aiCustomLoadedObj',
                'aiCustomMeta', 'aiCustomMeshes', 'aiCustomOrigMaterials', 'aiCustomBaseBox',
                'aiCustomTexture', 'aiCustomMixer', 'aiCustomActions', 'aiCustomActiveAction',
                'aiCustomActiveState', 'aiCustomRigInfo', 'aiCustomPoseState',
                'aiCustomLastSwingTimer', 'aiHasPlayingClip', 'aiRig',
                'aiCustomRacketPivot', 'aiCustomRacketFrameMat', 'aiCustomRacketStringMat',
                'aiCustomRacketAttachMode', '_aiCustomRArmDrop'
            ];
        },

        _createEmptyCustomSlot() {
            return {
                aiCustomRoot: null,
                aiCustomPivot: null,
                aiCustomYawGroup: null,
                aiCustomLoadedObj: null,
                aiCustomMeta: null,
                aiCustomMeshes: [],
                aiCustomOrigMaterials: null,
                aiCustomBaseBox: null,
                aiCustomTexture: null,
                aiCustomMixer: null,
                aiCustomActions: null,
                aiCustomActiveAction: null,
                aiCustomActiveState: 'idle',
                aiCustomRigInfo: null,
                aiCustomPoseState: null,
                aiCustomLastSwingTimer: 0,
                aiHasPlayingClip: false,
                aiRig: null,
                aiCustomRacketPivot: null,
                aiCustomRacketFrameMat: null,
                aiCustomRacketStringMat: null,
                aiCustomRacketAttachMode: 'none',
                _aiCustomRArmDrop: null
            };
        },

        _useCustomSlot(target) {
            const next = target === 'player' ? 'player' : 'ai';
            if (!this._customSlotStore) {
                this._customSlotStore = { ai: null, player: null };
            }
            if (this._activeCustomSlot === next) return;
            const keys = this._getCustomSlotKeys();
            const saved = {};
            keys.forEach((k) => { saved[k] = this[k]; });
            this._customSlotStore[this._activeCustomSlot] = saved;
            if (this.aiCustomRoot) {
                this.aiCustomRoot.visible = false;
            }
            const loaded = this._customSlotStore[next] || this._createEmptyCustomSlot();
            keys.forEach((k) => { this[k] = loaded[k]; });
            this._activeCustomSlot = next;
        },

        getCustomModelMeta(target) {
            const slot = target === 'player' ? 'player' : 'ai';
            if (this._activeCustomSlot === slot) return this.aiCustomMeta;
            const st = this._customSlotStore && this._customSlotStore[slot];
            return st ? st.aiCustomMeta : null;
        },

        setCustomModelTexture(target, tex, cosmetics) {
            const slot = target === 'player' ? 'player' : 'ai';
            const prevSlot = this._activeCustomSlot;
            this._useCustomSlot(slot);
            const oldCustomTex = this.aiCustomTexture;
            this.aiCustomTexture = tex;
            this.updateCustomModelAppearance(slot, cosmetics);
            if (oldCustomTex && oldCustomTex !== tex) {
                oldCustomTex.dispose();
            }
            if (prevSlot !== slot) {
                this._useCustomSlot(prevSlot);
            }
        },

        _buildCustomAIRacket(frameHex = 0xd0d9e3, stringHex = 0xb1c76b) {
            const racketPivot = new THREE.Group();
            racketPivot.name = 'CustomAIRacketPivot';

            const gripMat = new THREE.MeshStandardMaterial({ color: 0x1a2636, roughness: 0.78, metalness: 0.05 });
            const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.18, 8), gripMat);
            grip.position.y = 0.04;
            grip.castShadow = true;
            racketPivot.add(grip);

            const shaftMat = new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.35, metalness: 0.65 });
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.28, 8), shaftMat);
            shaft.position.y = 0.26;
            shaft.castShadow = true;
            racketPivot.add(shaft);

            const frameMat = new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.36, metalness: 0.42 });
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.008, 10, 24), frameMat);
            rim.scale.set(0.84, 1.15, 1.0);
            rim.position.y = 0.52;
            rim.castShadow = true;
            racketPivot.add(rim);

            const strMat = new THREE.MeshBasicMaterial({
                map: TextureModule.createStringBedTexture(stringHex),
                transparent: true,
                opacity: 0.70,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            strMat.userData = { stringHex };
            const strMesh = new THREE.Mesh(new THREE.CircleGeometry(0.109, 20), strMat);
            strMesh.scale.set(0.83, 1.14, 1.0);
            strMesh.position.y = 0.52;
            strMesh.userData._noShadow = true;
            racketPivot.add(strMesh);

            this.aiCustomRacketPivot = racketPivot;
            this.aiCustomRacketFrameMat = frameMat;
            this.aiCustomRacketStringMat = strMat;
            return racketPivot;
        },

        _disposeCustomAIRacket() {
            const pivot = this.aiCustomRacketPivot;
            if (pivot) {
                if (pivot.parent) pivot.parent.remove(pivot);
                const keep = this._getProtectedTextures(false);
                const geos = new Set();
                const mats = new Set();
                pivot.traverse((obj) => {
                    if (obj.geometry && typeof obj.geometry.dispose === 'function') geos.add(obj.geometry);
                    if (obj.material) {
                        const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
                        arr.forEach((m) => { if (m) mats.add(m); });
                    }
                });
                mats.forEach((m) => this._disposeMaterial(m, keep));
                geos.forEach((g) => g.dispose());
            }
            this.aiCustomRacketPivot = null;
            this.aiCustomRacketFrameMat = null;
            this.aiCustomRacketStringMat = null;
            this.aiCustomRacketAttachMode = 'none';
        },

        _syncCustomAIRacket(cosmetics, target) {
            if (!this.aiCustomRoot || !this.aiCustomLoadedObj || !this.aiCustomYawGroup) return;

            const isPlayer = (target || this._activeCustomSlot) === 'player';
            const cfg = (cosmetics && (isPlayer ? cosmetics.playerCustom : cosmetics.aiCustom)) || { rotY: 0, height: 1.72, colorMode: 'auto_kit' };
            const rkPal = PALETTES.racket.find((p) => p.id === (cosmetics && (isPlayer ? cosmetics.racket : cosmetics.aiRacket))) || PALETTES.racket[0];
            const stPal = PALETTES.strings.find((p) => p.id === (cosmetics && (isPlayer ? cosmetics.strings : cosmetics.aiStrings))) || PALETTES.strings[0];
            const hScale = Math.max(0.5, (cfg.height || 1.72) / 1.72);

            if (!this.aiCustomRacketPivot) {
                this._buildCustomAIRacket(rkPal.hex, stPal.hex);
            } else {
                if (this.aiCustomRacketFrameMat) {
                    this.aiCustomRacketFrameMat.color.setHex(rkPal.hex);
                }
                if (this.aiCustomRacketStringMat) {
                    const prevHex = this.aiCustomRacketStringMat.userData && this.aiCustomRacketStringMat.userData.stringHex;
                    if (prevHex !== stPal.hex) {
                        const oldStrMap = this.aiCustomRacketStringMat.map;
                        this.aiCustomRacketStringMat.map = TextureModule.createStringBedTexture(stPal.hex);
                        this.aiCustomRacketStringMat.needsUpdate = true;
                        this.aiCustomRacketStringMat.userData = { stringHex: stPal.hex };
                        if (oldStrMap) oldStrMap.dispose();
                    }
                }
            }

            const racketPivot = this.aiCustomRacketPivot;
            const rig = this.aiRig;

            // Chọn node gắn theo 3 cấp dự phòng: bàn tay phải -> cẳng tay phải -> aiCustomYawGroup (mesh tĩnh)
            let attachNode = this.aiCustomYawGroup;
            let attachMode = 'root';
            if (rig && rig.rightHand && rig.rightHand.bone) {
                attachNode = rig.rightHand.bone;
                attachMode = 'hand';
            } else if (rig && rig.rightForeArm && rig.rightForeArm.bone) {
                attachNode = rig.rightForeArm.bone;
                attachMode = 'forearm';
            }

            if (racketPivot.parent !== attachNode) {
                if (racketPivot.parent) racketPivot.parent.remove(racketPivot);
                attachNode.add(racketPivot);
            }
            this.aiCustomRacketAttachMode = attachMode;

            // Cập nhật ma trận trước khi đo hướng/tỷ lệ (nếu có rig thì các xương đang ở tư thế nghỉ sau _refreshCustomRigAxes)
            this.aiCustomRoot.updateMatrixWorld(true);

            if (attachMode === 'root') {
                // Hệ trục aiCustomYawGroup: +Y lên, +Z trước (phía lưới), -X phải
                racketPivot.scale.set(1, 1, 1);
                racketPivot.position.set(-0.28 * hScale, 0.90 * hScale, 0.24 * hScale);
                racketPivot.rotation.set(0.95, 0, -0.15);
                return;
            }

            // Bù tỷ lệ nghịch theo worldScale thực tế của xương gắn so với aiCustomRoot (an toàn cho cả FBX cm lẫn GLB m)
            const rootWs = new THREE.Vector3(1, 1, 1);
            const nodeWs = new THREE.Vector3(1, 1, 1);
            this.aiCustomRoot.getWorldScale(rootWs);
            attachNode.getWorldScale(nodeWs);
            const rAvg = (Math.abs(rootWs.x) + Math.abs(rootWs.y) + Math.abs(rootWs.z)) / 3;
            const nAvg = (Math.abs(nodeWs.x) + Math.abs(nodeWs.y) + Math.abs(nodeWs.z)) / 3;
            const compScale = rAvg / Math.max(1e-5, nAvg);
            racketPivot.scale.set(compScale, compScale, compScale);

            const rootInvMat = new THREE.Matrix4().copy(this.aiCustomRoot.matrixWorld).invert();
            const rootWorldQuat = new THREE.Quaternion();
            this.aiCustomRoot.getWorldQuaternion(rootWorldQuat);
            const rootInvQuat = rootWorldQuat.clone().invert();

            const getCharPos = (node) => {
                const wp = new THREE.Vector3();
                node.getWorldPosition(wp);
                return wp.applyMatrix4(rootInvMat);
            };

            const rArmDrop = this._aiCustomRArmDrop ? this._aiCustomRArmDrop.clone() : new THREE.Quaternion();
            const rArmDropInv = rArmDrop.clone().invert();

            // Tính vị trí tay cầm trong hệ tọa độ nhân vật rồi quy đổi sang local của attachNode
            const anchorChar = getCharPos(attachNode);
            const limbDir = new THREE.Vector3(0, -1, 0).applyQuaternion(rArmDropInv).normalize();
            let offsetDist = 0.06 * hScale;

            if (attachMode === 'hand') {
                // Ưu tiên hướng tới xương ngón giữa/trỏ hoặc trung bình các xương con (tránh lệch về ngón cái trên Mixamo)
                const childJoints = attachNode.children.filter((ch) => ch !== racketPivot && !ch.isMesh);
                const preferred = childJoints.filter((ch) => /(middle|index|ring)/i.test(ch.name || ''));
                const targetChildren = preferred.length > 0 ? preferred : childJoints;
                if (targetChildren.length > 0) {
                    const avgDir = new THREE.Vector3(0, 0, 0);
                    let valid = 0;
                    targetChildren.forEach((ch) => {
                        const d = getCharPos(ch).sub(anchorChar);
                        if (d.lengthSq() > 1e-6) {
                            avgDir.add(d.normalize());
                            valid++;
                        }
                    });
                    if (valid > 0 && avgDir.lengthSq() > 1e-6) {
                        limbDir.copy(avgDir.normalize());
                    }
                } else if (rig.rightForeArm && rig.rightForeArm.bone) {
                    const dir = anchorChar.clone().sub(getCharPos(rig.rightForeArm.bone));
                    if (dir.lengthSq() > 1e-6) limbDir.copy(dir.normalize());
                }
                offsetDist = 0.06 * hScale;
            } else {
                // Fallback cẳng tay phải: dời về đầu bàn tay tương tự AI mặc định (elbow -> y = -0.30)
                if (rig.rightUpperArm && rig.rightUpperArm.bone) {
                    const dir = anchorChar.clone().sub(getCharPos(rig.rightUpperArm.bone));
                    if (dir.lengthSq() > 1e-6) limbDir.copy(dir.normalize());
                }
                offsetDist = 0.29 * hScale;
            }

            const gripWorld = anchorChar.clone().addScaledVector(limbDir, offsetDist).applyMatrix4(this.aiCustomRoot.matrixWorld);
            attachNode.worldToLocal(gripWorld);
            racketPivot.position.copy(gripWorld);

            // Căn hướng vợt theo cùng góc mặc định Euler(1.05, 0, -0.12) sau khi hạ tay từ T-pose / A-pose về thẳng xuống
            const qRacketInDrop = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.05, 0, -0.12, 'XYZ'));
            const qRacketCharRest = rArmDropInv.clone().multiply(qRacketInDrop);
            const nodeWorldQuat = new THREE.Quaternion();
            attachNode.getWorldQuaternion(nodeWorldQuat);
            const nodeCharQuatInv = rootInvQuat.clone().multiply(nodeWorldQuat).invert();
            racketPivot.quaternion.copy(nodeCharQuatInv.multiply(qRacketCharRest));
        },

        _disposeCustomAIRootResources() {
            this._disposeCustomAIRacket();
            const keep = this._getProtectedTextures(false);
            const mats = new Set();
            const geos = new Set();
            if (this.aiCustomRoot) {
                this.aiCustomRoot.traverse((obj) => {
                    if (obj.geometry && typeof obj.geometry.dispose === 'function') geos.add(obj.geometry);
                    if (obj.material) {
                        const arr = Array.isArray(obj.material) ? obj.material : [obj.material];
                        arr.forEach((m) => { if (m) mats.add(m); });
                    }
                });
            }
            if (this.aiCustomOrigMaterials) {
                this.aiCustomOrigMaterials.forEach((mat) => {
                    const arr = Array.isArray(mat) ? mat : [mat];
                    arr.forEach((m) => { if (m) mats.add(m); });
                });
                this.aiCustomOrigMaterials.clear();
                this.aiCustomOrigMaterials = null;
            }
            mats.forEach((m) => this._disposeMaterial(m, keep));
            geos.forEach((g) => g.dispose());
        },

        async loadCustomAIModel(fileName, arrayBuffer, cosmetics, saveToCache = true) {
            return this.loadCustomModel('ai', fileName, arrayBuffer, cosmetics, saveToCache);
        },

        async loadCustomModel(target, fileName, arrayBuffer, cosmetics, saveToCache = true) {
            const slot = target === 'player' ? 'player' : 'ai';
            const displayTarget = (!this.activeOpponentOverride && this.lockerPreviewTarget === 'player') ? 'player' : 'ai';
            const ext = (fileName.split('.').pop() || '').toLowerCase();
            try {
                let parsedObj = null;
                let animations = [];
                if (ext === 'glb' || ext === 'gltf') {
                    if (!THREE.GLTFLoader) {
                        await this._loadExternalScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js');
                    }
                    const loader = new THREE.GLTFLoader();
                    const gltf = await new Promise((resolve, reject) => {
                        loader.parse(arrayBuffer, '', resolve, reject);
                    });
                    parsedObj = gltf.scene;
                    animations = gltf.animations || [];
                } else if (ext === 'fbx') {
                    if (typeof window.fflate === 'undefined') {
                        await this._loadExternalScript('https://cdn.jsdelivr.net/npm/fflate@0.6.10/umd/index.js');
                    }
                    if (!THREE.FBXLoader) {
                        await this._loadExternalScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js');
                    }
                    const loader = new THREE.FBXLoader();
                    parsedObj = loader.parse(arrayBuffer, '');
                    animations = parsedObj.animations || [];
                } else {
                    throw new Error('Định dạng chưa hỗ trợ. Hãy chọn file .FBX, .GLB hoặc .GLTF.');
                }

                this._useCustomSlot(slot);

                if (this.aiCustomMixer) {
                    this.aiCustomMixer.stopAllAction();
                    if (this.aiCustomLoadedObj) {
                        this.aiCustomMixer.uncacheRoot(this.aiCustomLoadedObj);
                    }
                    this.aiCustomMixer = null;
                }
                this.aiCustomActions = null;
                this.aiCustomActiveAction = null;
                this.aiCustomActiveState = 'idle';
                this.aiCustomPoseState = null;
                this.aiCustomLastSwingTimer = 0;

                if (this.aiCustomRoot) {
                    this._disposeCustomAIRacket();
                    this._aiCustomRArmDrop = null;
                    this.aiGroup.remove(this.aiCustomRoot);
                    this._disposeCustomAIRootResources();
                    this.aiCustomRoot = null;
                    this.aiCustomPivot = null;
                    this.aiCustomYawGroup = null;
                    this.aiCustomLoadedObj = null;
                    this.aiCustomBaseBox = null;
                }

                this.aiCustomRoot = new THREE.Group();
                this.aiCustomYawGroup = new THREE.Group();
                this.aiCustomPivot = new THREE.Group();
                this.aiCustomRoot.add(this.aiCustomYawGroup);
                this.aiCustomYawGroup.add(this.aiCustomPivot);
                this.aiCustomPivot.add(parsedObj);
                this.aiCustomLoadedObj = parsedObj;
                this.aiCustomMeshes = [];
                this.aiCustomOrigMaterials = new Map();

                parsedObj.traverse((node) => {
                    if (node.isMesh) {
                        node.castShadow = true;
                        node.receiveShadow = true;
                        if (node.isSkinnedMesh) {
                            node.frustumCulled = false;
                        }
                        this.aiCustomMeshes.push(node);
                        if (node.material) {
                            this.aiCustomOrigMaterials.set(node, Array.isArray(node.material) ? node.material.slice() : node.material);
                        }
                    }
                });

                // Lưu khung bao gốc ngay ở tư thế nghỉ (bind pose) để tránh lệch chân khi đổi màu/chiều cao lúc đang nhảy đập
                parsedObj.updateMatrixWorld(true);
                this.aiCustomBaseBox = new THREE.Box3().setFromObject(parsedObj);
                const rootInvForColor = new THREE.Matrix4().copy(parsedObj.matrixWorld).invert();
                this.aiCustomMeshes.forEach((mesh) => {
                    if (!mesh.userData) mesh.userData = {};
                    mesh.userData._restToRootMat = new THREE.Matrix4().multiplyMatrices(rootInvForColor, mesh.matrixWorld);
                });

                // Ẩn các tấm hiệu ứng (khói, vệt sáng...) đi kèm model rip từ game: trong three.js chúng hiện thành mảng lớn
                if (this.aiCustomMeshes.some((m) => m.isSkinnedMesh)) {
                    const fxName = /(^|[_ ])EF_|glow|smoke|daoguang/i;
                    this.aiCustomMeshes.forEach((m) => {
                        const names = [m.name, m.parent && m.parent.name, m.material && m.material.name].join(' ');
                        if (!m.isSkinnedMesh && fxName.test(names)) m.visible = false;
                    });
                }

                // Đo một lần ở tư thế nghỉ, dùng để cân bằng kích thước
                parsedObj.userData.fitBox = this._measureModelBox(parsedObj);

                // Nhận diện khung xương humanoid đa định dạng + fallback không gian
                const rigRes = this._detectCustomRigBones(parsedObj);
                this.aiRig = rigRes.rig;
                this.aiCustomRigInfo = rigRes.info;

                // Phân loại clip hoạt ảnh có chuyển động thật (bỏ qua clip tĩnh / T-pose)
                this.aiHasPlayingClip = false;
                if (animations.length > 0) {
                    this.aiCustomMixer = new THREE.AnimationMixer(parsedObj);
                    const clipRes = this._classifyCustomClips(parsedObj, animations);
                    this.aiCustomActions = clipRes.actions;
                    this.aiCustomMeta = {
                        fileName,
                        hasRig: !!this.aiRig,
                        boneCount: rigRes.info.boneCount,
                        totalCandidates: rigRes.info.totalCandidates,
                        rigSource: rigRes.info.source,
                        clipCount: clipRes.validCount,
                        rawClipCount: animations.length,
                        classifiedClips: clipRes.classifiedCount
                    };
                } else {
                    this.aiCustomMixer = null;
                    this.aiCustomMeta = {
                        fileName,
                        hasRig: !!this.aiRig,
                        boneCount: rigRes.info.boneCount,
                        totalCandidates: rigRes.info.totalCandidates,
                        rigSource: rigRes.info.source,
                        clipCount: 0,
                        rawClipCount: 0,
                        classifiedClips: 0
                    };
                }

                const curDisplayTarget = (!this.activeOpponentOverride && this.lockerPreviewTarget === 'player') ? 'player' : 'ai';
                const showCustomNow = !this.activeOpponentOverride && curDisplayTarget === slot;
                this.aiGroup.add(this.aiCustomRoot);
                if (this.aiDefaultRig && curDisplayTarget === slot) this.aiDefaultRig.root.visible = !showCustomNow;
                this.updateCustomModelAppearance(slot, cosmetics);
                this.aiCustomRoot.visible = showCustomNow;
                this.aiCustomMeta.armPose = this.aiCustomRigInfo ? this.aiCustomRigInfo.armPose : 'Xuôi tay';
                const metaOut = this.aiCustomMeta;

                if (this._activeCustomSlot !== curDisplayTarget) {
                    this._useCustomSlot(curDisplayTarget);
                    if (this.aiCustomRoot) this.aiCustomRoot.visible = !this.activeOpponentOverride;
                    if (this.aiDefaultRig) this.aiDefaultRig.root.visible = !this.aiCustomRoot || !!this.activeOpponentOverride;
                }

                if (saveToCache) {
                    await ModelCacheDB.set(slot === 'player' ? 'custom_player_model' : 'custom_ai_model', { fileName, arrayBuffer });
                }
                return { ok: true, meta: metaOut };
            } catch (err) {
                if (this._activeCustomSlot !== displayTarget) {
                    this._useCustomSlot(displayTarget);
                }
                return { ok: false, error: err && err.message ? err.message : 'Không đọc được mô hình 3D.' };
            }
        },

        // Đo khung bao THỰC TẾ của model (tính cả biến dạng do xương) để cân bằng kích thước
        _measureModelBox(obj, toLocal, ignore) {
            obj.updateMatrixWorld(true);
            const box = new THREE.Box3();
            const v = new THREE.Vector3();
            const xs = [], ys = [], zs = [];
            // Nếu thân model là lưới có xương thì chỉ đo thân, bỏ qua hiệu ứng/phụ kiện rời
            let skinnedCount = 0, totalCount = 0;
            obj.traverseVisible((node) => {
                if (!node.isMesh || !node.geometry.attributes.position) return;
                totalCount += node.geometry.attributes.position.count;
                if (node.isSkinnedMesh) skinnedCount += node.geometry.attributes.position.count;
            });
            const bodyOnly = skinnedCount > totalCount * 0.5;
            obj.traverseVisible((node) => {
                if (!node.isMesh || !node.geometry || !node.geometry.attributes.position) return;
                if (bodyOnly && !node.isSkinnedMesh) return;
                // Bỏ qua vợt gắn trên tay model
                for (let n = node; ignore && n; n = n.parent) if (n === ignore) return;
                const pos = node.geometry.attributes.position;
                const skinned = node.isSkinnedMesh && node.skeleton && node.geometry.attributes.skinIndex;
                if (skinned) node.skeleton.update();
                // Model nhiều đỉnh thì lấy mẫu để không bị khựng
                const step = Math.max(1, Math.floor(pos.count / 20000));
                for (let i = 0; i < pos.count; i += step) {
                    v.fromBufferAttribute(pos, i);
                    if (skinned) node.boneTransform(i, v);
                    v.applyMatrix4(node.matrixWorld);
                    if (toLocal) v.applyMatrix4(toLocal);
                    xs.push(v.x); ys.push(v.y); zs.push(v.z);
                }
            });
            if (!xs.length) return box.setFromObject(obj);
            // Bỏ 0.5% điểm xa nhất mỗi phía: điểm rác, mặt sàn thừa... không làm model bị thu nhỏ
            [xs, ys, zs].forEach((arr) => arr.sort((a, b) => a - b));
            const cut = Math.floor(xs.length * 0.005);
            const last = xs.length - 1 - cut;
            box.min.set(xs[cut], ys[cut], zs[cut]);
            box.max.set(xs[last], ys[last], zs[last]);
            return box;
        },

        // Tự động chỉnh cỡ: đo model đúng như đang hiển thị (kể cả khi animation đổi tỉ lệ)
        _autoFitTick() {
            const obj = this.aiCustomLoadedObj;
            if (!obj || !this.aiCustomRoot || !this.aiCustomRoot.visible || !this._fitCosmetics) return;
            const data = obj.userData;
            data.fitFrame = (data.fitFrame || 0) + 1;
            if (![10, 45, 90, 180].includes(data.fitFrame)) return;

            this.aiCustomRoot.updateMatrixWorld(true);
            const toRoot = new THREE.Matrix4().copy(this.aiCustomRoot.matrixWorld).invert();
            const size = this._measureModelBox(obj, toRoot, this.aiCustomRacketPivot).getSize(new THREE.Vector3());
            const slot = this._activeCustomSlot;
            const cfg = this._fitCosmetics[slot === 'player' ? 'playerCustom' : 'aiCustom'] || {};
            const targetH = cfg.height || 1.72;
            const factor = Math.min(
                targetH / Math.max(1e-6, size.y),
                targetH * 2.2 / Math.max(1e-6, size.x, size.z)
            );
            // Lệch ít (do tư thế) thì giữ nguyên để model không giật
            if (!isFinite(factor) || (factor > 0.85 && factor < 1.2)) return;
            data.fitFix = (data.fitFix || 1) * factor;
            this.updateCustomModelAppearance(slot, this._fitCosmetics);
        },

        updateCustomAIAppearance(cosmetics) {
            return this.updateCustomModelAppearance('ai', cosmetics);
        },

        updateCustomModelAppearance(target, cosmetics) {
            const slot = target === 'player' ? 'player' : 'ai';
            const prevSlot = this._activeCustomSlot;
            this._useCustomSlot(slot);
            if (!this.aiCustomRoot || !this.aiCustomLoadedObj) {
                if (prevSlot !== slot) this._useCustomSlot(prevSlot);
                return;
            }
            this._fitCosmetics = cosmetics;
            const isPlayer = slot === 'player';
            const cfg = (cosmetics && (isPlayer ? cosmetics.playerCustom : cosmetics.aiCustom)) || { rotY: 0, height: 1.72, colorMode: 'auto_kit' };
            const shirtPal = isPlayer
                ? findShirtPalette(cosmetics && cosmetics.playerShirt, true)
                : (PALETTES.aiShirt.find((s) => s.id === (cosmetics && cosmetics.aiShirt)) || PALETTES.aiShirt[0]);

            // Chuẩn hóa chiều cao và đưa đáy chân chạm sát mặt sân y = 0 theo khung bao gốc bind-pose
            const box = (this.aiCustomBaseBox && !this.aiCustomBaseBox.isEmpty())
                ? this.aiCustomBaseBox
                : new THREE.Box3().setFromObject(this.aiCustomLoadedObj);
            const fitBox = this.aiCustomLoadedObj.userData.fitBox || box;
            const size = new THREE.Vector3();
            fitBox.getSize(size);
            const targetH = cfg.height || 1.72;
            // Giới hạn cả chiều cao lẫn bề ngang/chiều dài (cho model 4 chân, có cánh, đuôi dài...)
            const maxSpread = targetH * 2.2;
            const scale = Math.min(
                targetH / Math.max(1e-6, size.y),
                maxSpread / Math.max(1e-6, size.x, size.z)
            ) * (this.aiCustomLoadedObj.userData.fitFix || 1);
            const center = fitBox.getCenter(new THREE.Vector3());
            this.aiCustomPivot.scale.set(scale, scale, scale);
            // Canh model vào giữa và cho chân chạm sân
            this.aiCustomPivot.position.set(-center.x * scale, -fitBox.min.y * scale, -center.z * scale);
            this.aiCustomYawGroup.rotation.y = THREE.MathUtils.degToRad(cfg.rotY || 0);

            // Đồng bộ lại trục quay xương sau mỗi lần thay đổi rotY / chiều cao
            this._refreshCustomRigAxes();
            this._syncCustomAIRacket(cosmetics, slot);

            const mode = cfg.colorMode || 'auto_kit';
            const jerseyCol = new THREE.Color(shirtPal.hex);
            const skinCol = new THREE.Color((isPlayer ? cosmetics.playerGender : cosmetics.aiGender) === 'female' ? 0xe0ba9f : 0xd4a98b);
            const shortsCol = new THREE.Color(0x1a2636);
            const shoeCol = new THREE.Color(0xc8d2dc);
            const hairCol = new THREE.Color(0x1f242d);

            const baseMinY = box.min.y;
            const baseSpanY = Math.max(0.001, box.max.y - baseMinY);

            const origMatsProtected = new Set();
            if (this.aiCustomOrigMaterials) {
                this.aiCustomOrigMaterials.forEach((mat) => {
                    const arr = Array.isArray(mat) ? mat : [mat];
                    arr.forEach((m) => { if (m) origMatsProtected.add(m); });
                });
            }

            const replacedMats = new Set();
            const tmpV = new THREE.Vector3();

            this.aiCustomMeshes.forEach((mesh) => {
                const prevMat = mesh.material;
                const isSkinned = !!mesh.isSkinnedMesh;
                const hasMorph = !!(mesh.geometry && mesh.geometry.morphAttributes && mesh.geometry.morphAttributes.position && mesh.geometry.morphAttributes.position.length > 0);

                if (mode === 'original') {
                    if (this.aiCustomTexture) {
                        // GLB/GLTF dùng gốc UV ngược so với FBX
                        const flipY = !/\.(glb|gltf)$/i.test((this.aiCustomMeta && this.aiCustomMeta.fileName) || '');
                        if (this.aiCustomTexture.flipY !== flipY) {
                            this.aiCustomTexture.flipY = flipY;
                            this.aiCustomTexture.needsUpdate = true;
                        }
                        mesh.material = new THREE.MeshStandardMaterial({
                            map: this.aiCustomTexture,
                            roughness: 0.72,
                            metalness: 0.04,
                            skinning: isSkinned,
                            morphTargets: hasMorph
                        });
                    } else if (this.aiCustomOrigMaterials && this.aiCustomOrigMaterials.has(mesh)) {
                        const origMat = this.aiCustomOrigMaterials.get(mesh);
                        mesh.material = origMat;
                        const arr = Array.isArray(origMat) ? origMat : [origMat];
                        arr.forEach((m) => {
                            if (m && isSkinned && !m.skinning) {
                                m.skinning = true;
                                m.needsUpdate = true;
                            }
                        });
                    }
                    if (prevMat && prevMat !== mesh.material) replacedMats.add(prevMat);
                    return;
                }

                if (mode === 'auto_kit' && mesh.geometry && mesh.geometry.attributes.position) {
                    const geo = mesh.geometry;
                    const posAttr = geo.attributes.position;
                    const colors = new Float32Array(posAttr.count * 3);
                    const restToRoot = (mesh.userData && mesh.userData._restToRootMat) || null;
                    for (let i = 0; i < posAttr.count; i++) {
                        tmpV.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
                        if (restToRoot) tmpV.applyMatrix4(restToRoot);
                        const ny = (tmpV.y - baseMinY) / baseSpanY;
                        let col = skinCol;
                        if (ny > 0.87) col = hairCol;
                        else if (ny > 0.56 && ny < 0.83) col = jerseyCol;
                        else if (ny >= 0.36 && ny <= 0.56) col = shortsCol;
                        else if (ny < 0.08) col = shoeCol;
                        colors[i * 3] = col.r;
                        colors[i * 3 + 1] = col.g;
                        colors[i * 3 + 2] = col.b;
                    }
                    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
                    mesh.material = new THREE.MeshStandardMaterial({
                        vertexColors: true,
                        roughness: 0.78,
                        metalness: 0.02,
                        skinning: isSkinned,
                        morphTargets: hasMorph
                    });
                    if (prevMat && prevMat !== mesh.material) replacedMats.add(prevMat);
                } else if (mode === 'tint') {
                    mesh.material = new THREE.MeshStandardMaterial({
                        color: shirtPal.hex,
                        roughness: 0.72,
                        metalness: 0.06,
                        skinning: isSkinned,
                        morphTargets: hasMorph
                    });
                    if (prevMat && prevMat !== mesh.material) replacedMats.add(prevMat);
                }
            });

            if (replacedMats.size > 0) {
                const stillUsed = new Set();
                this.aiCustomMeshes.forEach((mesh) => {
                    if (!mesh.material) return;
                    const arr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                    arr.forEach((m) => stillUsed.add(m));
                });
                const keep = this._getProtectedTextures(false);
                replacedMats.forEach((mat) => {
                    const arr = Array.isArray(mat) ? mat : [mat];
                    arr.forEach((m) => {
                        if (m && !stillUsed.has(m) && !origMatsProtected.has(m)) {
                            this._disposeMaterial(m, keep);
                        }
                    });
                });
            }
            if (prevSlot !== slot) {
                this._useCustomSlot(prevSlot);
            }
        },

        async resetCustomAIModel() {
            return this.resetCustomModel('ai');
        },

        async resetCustomModel(target) {
            const slot = target === 'player' ? 'player' : 'ai';
            const displayTarget = (!this.activeOpponentOverride && this.lockerPreviewTarget === 'player') ? 'player' : 'ai';
            this._useCustomSlot(slot);
            if (this.aiCustomMixer) {
                this.aiCustomMixer.stopAllAction();
                if (this.aiCustomLoadedObj) {
                    this.aiCustomMixer.uncacheRoot(this.aiCustomLoadedObj);
                }
                this.aiCustomMixer = null;
            }
            this.aiCustomActions = null;
            this.aiCustomActiveAction = null;
            this.aiCustomActiveState = 'idle';
            this.aiCustomPoseState = null;
            this.aiCustomLastSwingTimer = 0;
            this.aiHasPlayingClip = false;
            if (this.aiCustomRoot) {
                this._disposeCustomAIRacket();
                this._aiCustomRArmDrop = null;
                this.aiGroup.remove(this.aiCustomRoot);
                this._disposeCustomAIRootResources();
                this.aiCustomRoot = null;
                this.aiCustomPivot = null;
                this.aiCustomYawGroup = null;
                this.aiCustomLoadedObj = null;
                this.aiCustomBaseBox = null;
                this.aiCustomMeshes = [];
                this.aiCustomMeta = null;
                this.aiCustomRigInfo = null;
                this.aiRig = null;
            }
            if (this.aiCustomTexture) {
                this.aiCustomTexture.dispose();
                this.aiCustomTexture = null;
            }
            if (displayTarget === slot) {
                if (this.aiDefaultRig) this.aiDefaultRig.root.visible = true;
            } else {
                this._useCustomSlot(displayTarget);
            }
            await ModelCacheDB.remove(slot === 'player' ? 'custom_player_model' : 'custom_ai_model');
            await ModelCacheDB.remove(slot === 'player' ? 'custom_player_tex' : 'custom_ai_tex');
        },

        updateServiceZoneSize(isDoubles) {
            if (!this.serviceOriginMesh || !this.serviceTargetMesh) return;
            const scaleX = isDoubles ? (BWF.DOUBLES_HALF_W / BWF.SINGLES_HALF_W) : 1.0;
            const singleLen = BWF.HALF_LENGTH - BWF.SHORT_SERVICE;
            const doubleLen = BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET - BWF.SHORT_SERVICE;
            const scaleY = isDoubles ? (doubleLen / singleLen) : 1.0;
            this.serviceOriginMesh.scale.set(scaleX, scaleY, 1);
            this.serviceTargetMesh.scale.set(scaleX, scaleY, 1);
        },

        _createNameSprite(text, accentHex = '#2bb084') {
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = 64;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, c.width, c.height);

            const drawRoundRect = (x, y, w, h, r) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + w - r, y);
                ctx.quadraticCurveTo(x + w, y, x + w, y + r);
                ctx.lineTo(x + w, y + h - r);
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                ctx.lineTo(x + r, y + h);
                ctx.quadraticCurveTo(x, y + h, x, y + h - r);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.closePath();
            };

            drawRoundRect(8, 10, 240, 44, 22);
            ctx.fillStyle = 'rgba(10, 16, 24, 0.84)';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = accentHex;
            ctx.stroke();

            ctx.font = '800 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#e5edf5';
            const clean = String(text || '').slice(0, 15);
            ctx.fillText(clean, 128, 33);

            const tex = new THREE.CanvasTexture(c);
            tex.encoding = THREE.sRGBEncoding;
            const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
            const sprite = new THREE.Sprite(mat);
            sprite.scale.set(0.96, 0.24, 1);
            sprite.position.set(0, 2.08, 0);
            sprite.renderOrder = 10;
            return { sprite, canvas: c, ctx, tex };
        },

        _buildExtraRig(gender, shirtId) {
            const isFemale = gender === 'female';
            const shirtPal = findShirtPalette(shirtId, false);
            const jerseyTex = TextureModule.createJerseyTexture(shirtPal.hex, isFemale);
            const shirtMat = new THREE.MeshStandardMaterial({
                map: jerseyTex,
                bumpMap: this.fabricBumpTex || null,
                bumpScale: 0.007,
                roughness: 0.84,
                metalness: 0.02
            });
            const skinMat = new THREE.MeshStandardMaterial({
                color: isFemale ? 0xe0ba9f : 0xd4a98b,
                bumpMap: this.skinBumpTex || null,
                bumpScale: 0.0022,
                roughness: 0.62,
                metalness: 0.01
            });
            const shortsMat = new THREE.MeshStandardMaterial({
                color: isFemale ? 0x182436 : 0x192434,
                roughness: 0.86
            });
            const hairMat = new THREE.MeshStandardMaterial({
                color: isFemale ? 0x221b17 : 0x1a1f28,
                roughness: 0.84
            });
            const sockMat = new THREE.MeshStandardMaterial({ color: 0xccd4de, roughness: 0.88 });
            const shoeMat = new THREE.MeshStandardMaterial({ color: 0xc5ced8, roughness: 0.54, metalness: 0.06 });
            const headbandMat = new THREE.MeshStandardMaterial({ color: shirtPal.hex, roughness: 0.86 });
            const eyeMat = new THREE.MeshBasicMaterial({ color: 0x11161c });

            const root = new THREE.Group();
            const scaleH = isFemale ? 0.94 : 1.0;
            root.scale.set(isFemale ? 0.92 : 1.0, scaleH, isFemale ? 0.93 : 1.0);

            const hipGroup = new THREE.Group();
            hipGroup.position.y = 0.94;
            root.add(hipGroup);

            const torso = new THREE.Group();
            torso.position.y = 0.25;
            hipGroup.add(torso);

            const chestMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(isFemale ? 0.165 : 0.195, isFemale ? 0.125 : 0.150, 0.49, 14),
                shirtMat
            );
            chestMesh.scale.set(1.0, 1.0, 0.68);
            chestMesh.castShadow = true;
            torso.add(chestMesh);

            const collar = new THREE.Mesh(
                new THREE.TorusGeometry(0.088, 0.013, 8, 16),
                new THREE.MeshStandardMaterial({ color: 0xcad3de, roughness: 0.84 })
            );
            collar.rotation.x = Math.PI / 2;
            collar.position.y = 0.24;
            collar.scale.set(1.0, 0.85, 1.0);
            torso.add(collar);

            const head = new THREE.Group();
            head.position.set(0, 0.40, 0.01);
            torso.add(head);

            const skull = new THREE.Mesh(new THREE.SphereGeometry(0.138, 14, 12), skinMat);
            skull.scale.set(0.95, 1.08, 0.98);
            skull.castShadow = true;
            head.add(skull);

            const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.13, 10), skinMat);
            neck.position.set(0, -0.145, -0.004);
            head.add(neck);

            const hairCap = new THREE.Mesh(
                new THREE.SphereGeometry(0.144, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
                hairMat
            );
            hairCap.position.y = 0.015;
            hairCap.rotation.x = -0.14;
            head.add(hairCap);

            if (isFemale) {
                const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.26, 9), hairMat);
                ponytail.position.set(0, -0.02, -0.18);
                ponytail.rotation.x = -2.35;
                head.add(ponytail);
            }

            const band = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.016, 7, 18), headbandMat);
            band.rotation.x = Math.PI / 2 - 0.12;
            band.position.set(0, 0.062, 0);
            band.scale.set(0.96, 1.02, 1.0);
            head.add(band);

            [-1, 1].forEach((side) => {
                const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 7), eyeMat);
                eye.position.set(side * 0.044, 0.018, 0.126);
                head.add(eye);
            });

            if (isFemale) {
                const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.235, 0.27, 14), shortsMat);
                skirt.position.y = -0.08;
                skirt.castShadow = true;
                hipGroup.add(skirt);
            } else {
                const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.158, 0.22, 12), shortsMat);
                pelvis.scale.set(1.0, 1.0, 0.72);
                pelvis.position.y = -0.04;
                pelvis.castShadow = true;
                hipGroup.add(pelvis);
            }

            const buildLeg = (side) => {
                const legPivot = new THREE.Group();
                legPivot.position.set(side * 0.095, -0.09, 0);
                hipGroup.add(legPivot);

                const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, isFemale ? 0.15 : 0.24, 10), shortsMat);
                shortLeg.position.y = -0.08;
                legPivot.add(shortLeg);

                const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.050, 0.34, 10), skinMat);
                thigh.position.y = -0.24;
                thigh.castShadow = true;
                legPivot.add(thigh);

                const kneePivot = new THREE.Group();
                kneePivot.position.y = -0.41;
                legPivot.add(kneePivot);

                const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.29, 10), skinMat);
                calf.position.y = -0.14;
                kneePivot.add(calf);

                const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.036, 0.13, 10), sockMat);
                sock.position.y = -0.32;
                kneePivot.add(sock);

                const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.076, 0.24), shoeMat);
                shoe.position.set(0, -0.39, 0.055);
                shoe.castShadow = true;
                kneePivot.add(shoe);

                const sole = new THREE.Mesh(new THREE.BoxGeometry(0.109, 0.022, 0.246), headbandMat);
                sole.position.set(0, -0.422, 0.055);
                kneePivot.add(sole);

                return { hip: legPivot, knee: kneePivot };
            };

            const buildArm = (side, withRacket) => {
                const armPivot = new THREE.Group();
                armPivot.position.set(side * (isFemale ? 0.205 : 0.238), 0.175, 0);
                torso.add(armPivot);

                const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.050, 0.18, 10), shirtMat);
                sleeve.position.y = -0.06;
                armPivot.add(sleeve);

                const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.22, 8), skinMat);
                upperArm.position.y = -0.18;
                armPivot.add(upperArm);

                const elbow = new THREE.Group();
                elbow.position.y = -0.28;
                armPivot.add(elbow);

                const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.029, 0.26, 8), skinMat);
                forearm.position.y = -0.13;
                elbow.add(forearm);

                const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.055, 8), headbandMat);
                wristBand.position.y = -0.24;
                elbow.add(wristBand);

                const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 7), skinMat);
                hand.position.y = -0.29;
                elbow.add(hand);

                let racketPivot = null;
                if (withRacket) {
                    racketPivot = new THREE.Group();
                    racketPivot.position.set(0, -0.30, 0.02);
                    racketPivot.rotation.set(1.05, 0, -0.12);
                    elbow.add(racketPivot);

                    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.18, 8), shortsMat);
                    grip.position.y = 0.04;
                    racketPivot.add(grip);

                    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.28, 7), hairMat);
                    shaft.position.y = 0.26;
                    racketPivot.add(shaft);

                    const frameMat = new THREE.MeshStandardMaterial({ color: shirtPal.hex, roughness: 0.36, metalness: 0.42 });
                    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.008, 8, 20), frameMat);
                    rim.scale.set(0.84, 1.15, 1.0);
                    rim.position.y = 0.52;
                    racketPivot.add(rim);

                    const strMesh = new THREE.Mesh(
                        new THREE.CircleGeometry(0.109, 18),
                        new THREE.MeshBasicMaterial({
                            map: TextureModule.createStringBedTexture(0xcbd5df),
                            transparent: true,
                            opacity: 0.70,
                            side: THREE.DoubleSide,
                            depthWrite: false
                        })
                    );
                    strMesh.scale.set(0.83, 1.14, 1.0);
                    strMesh.position.y = 0.52;
                    racketPivot.add(strMesh);
                }

                return { shoulder: armPivot, elbow, racketPivot };
            };

            const leftLeg = buildLeg(-1);
            const rightLeg = buildLeg(1);
            const leftArm = buildArm(-1, false);
            const rightArm = buildArm(1, true);
            return { root, hipGroup, torso, head, leftLeg, rightLeg, leftArm, rightArm };
        },

        ensureExtraActors(defs) {
            if (!this.scene) return;
            if (!this._extraShadowTex) {
                this._extraShadowTex = TextureModule.createShadowBlobTexture();
            }

            const activeKeys = new Set(defs.map((d) => d.key));
            Object.keys(this.extraActors).forEach((k) => {
                if (!activeKeys.has(k)) {
                    this._disposeExtraActor(this.extraActors[k]);
                    delete this.extraActors[k];
                }
            });

            defs.forEach((def) => {
                const existing = this.extraActors[def.key];
                if (existing && existing.gender === def.gender && existing.shirt === def.shirt) {
                    if (existing.labelText !== def.label || existing.teamColor !== def.teamColor) {
                        existing.group.remove(existing.labelObj.sprite);
                        existing.labelObj.tex.dispose();
                        existing.labelObj.sprite.material.dispose();
                        existing.labelObj = this._createNameSprite(def.label, def.teamColor);
                        existing.group.add(existing.labelObj.sprite);
                        existing.labelText = def.label;
                        existing.teamColor = def.teamColor;
                        existing.ring.material.color.set(def.teamColor);
                    }
                    existing.group.visible = true;
                    existing.shadow.visible = true;
                    existing.ring.visible = true;
                    return;
                }

                if (existing) {
                    this._disposeExtraActor(existing);
                    delete this.extraActors[def.key];
                }

                const group = new THREE.Group();
                const rig = this._buildExtraRig(def.gender, def.shirt);
                group.add(rig.root);
                const labelObj = this._createNameSprite(def.label, def.teamColor);
                group.add(labelObj.sprite);
                this.scene.add(group);

                const shadow = new THREE.Mesh(
                    new THREE.PlaneGeometry(1.12, 1.12),
                    new THREE.MeshBasicMaterial({
                        map: this._extraShadowTex,
                        transparent: true,
                        opacity: 0.68,
                        depthWrite: false
                    })
                );
                shadow.rotation.x = -Math.PI / 2;
                shadow.position.y = 0.008;
                this.scene.add(shadow);

                const ring = new THREE.Mesh(
                    new THREE.RingGeometry(0.42, 0.50, 24),
                    new THREE.MeshBasicMaterial({
                        color: def.teamColor,
                        side: THREE.DoubleSide,
                        transparent: true,
                        opacity: 0.55,
                        depthWrite: false
                    })
                );
                ring.rotation.x = -Math.PI / 2;
                ring.position.y = 0.011;
                this.scene.add(ring);

                this.extraActors[def.key] = {
                    group, rig, shadow, ring, labelObj,
                    gender: def.gender,
                    shirt: def.shirt,
                    labelText: def.label,
                    teamColor: def.teamColor,
                    stridePhase: Math.random() * 6.28
                };
            });

            if (this.aiGroup) this.aiGroup.visible = defs.length === 0;
            if (this.aiShadowMesh) this.aiShadowMesh.visible = defs.length === 0;
        },

        clearExtraActors() {
            Object.keys(this.extraActors).forEach((k) => {
                this._disposeExtraActor(this.extraActors[k]);
                delete this.extraActors[k];
            });
            if (this.aiGroup) this.aiGroup.visible = true;
            if (this.aiShadowMesh) this.aiShadowMesh.visible = true;
        },

        updateExtraActorAnimation(key, dt, state) {
            const actor = this.extraActors[key];
            if (!actor || !actor.group.visible) return;
            const jumpY = state.jumpY || 0;
            actor.group.position.set(state.x, jumpY, state.z);
            actor.group.rotation.y = state.facingY || 0;
            actor.shadow.position.set(state.x, 0.009, state.z);
            const sc = Math.max(0.55, 1.06 - jumpY * 0.42);
            actor.shadow.scale.set(sc, sc, 1);
            actor.shadow.material.opacity = Math.max(0.28, 0.68 - jumpY * 0.36);
            actor.ring.position.set(state.x, 0.011, state.z);

            const speed = Math.hypot(state.vx || 0, state.vz || 0);
            if (speed > 0.25) actor.stridePhase += dt * (4.5 + speed * 1.45);
            const runAmp = Math.min(1, speed / 4.2);
            const activeSwing = state.swingTimer || 0;
            const t = performance.now() * 0.001;
            const { hipGroup, torso, leftLeg, rightLeg, leftArm, rightArm } = actor.rig;

            if (activeSwing > 0) {
                const p = 1 - Math.max(0, Math.min(1, activeSwing / 0.32));
                torso.rotation.x = -0.22 + p * 0.46;
                torso.rotation.y = -0.35 + p * 0.65;
                rightArm.shoulder.rotation.x = -2.85 + p * 2.55;
                rightArm.shoulder.rotation.z = -0.35 + p * 0.28;
                rightArm.elbow.rotation.x = -0.45 + p * 0.35;
                leftArm.shoulder.rotation.x = -0.65 + p * 0.55;
                leftLeg.hip.rotation.x = 0.28;
                rightLeg.hip.rotation.x = -0.22;
                leftLeg.knee.rotation.x = 0.35;
                rightLeg.knee.rotation.x = 0.22;
            } else if (runAmp > 0.08) {
                const s = Math.sin(actor.stridePhase);
                const c = Math.cos(actor.stridePhase);
                hipGroup.position.y = 0.94 + Math.abs(c) * 0.04 * runAmp;
                torso.rotation.x = 0.14 * runAmp;
                torso.rotation.y = s * 0.12 * runAmp;
                leftLeg.hip.rotation.x = s * 0.65 * runAmp;
                rightLeg.hip.rotation.x = -s * 0.65 * runAmp;
                leftLeg.knee.rotation.x = Math.max(0, -s) * 0.72 * runAmp;
                rightLeg.knee.rotation.x = Math.max(0, s) * 0.72 * runAmp;
                leftArm.shoulder.rotation.x = -s * 0.55 * runAmp;
                leftArm.elbow.rotation.x = -0.48;
                rightArm.shoulder.rotation.x = -0.42 + s * 0.28 * runAmp;
                rightArm.shoulder.rotation.z = -0.18;
                rightArm.elbow.rotation.x = -0.58;
            } else {
                const breathe = Math.sin(t * 2.6 + (key.charCodeAt(0) || 0));
                hipGroup.position.y = 0.92 + breathe * 0.012;
                torso.rotation.x = 0.08;
                torso.rotation.y = Math.sin(t * 1.1) * 0.04;
                leftLeg.hip.rotation.x = -0.14;
                rightLeg.hip.rotation.x = 0.10;
                leftLeg.knee.rotation.x = 0.22;
                rightLeg.knee.rotation.x = 0.20;
                leftArm.shoulder.rotation.x = -0.30;
                leftArm.elbow.rotation.x = -0.55;
                rightArm.shoulder.rotation.x = -0.68 + breathe * 0.04;
                rightArm.shoulder.rotation.z = -0.22;
                rightArm.elbow.rotation.x = -0.65;
            }
        }
    };

    /* =========================================================================
       5. AI MODULE — AI cân bằng tự nhiên (Dễ / Vừa / Khó rõ rệt và đánh thắng được)
       ========================================================================= */
    const AIModule = {
        PROFILES: {
            easy: {
                label: 'Dễ',
                reactionDelay: 0.48,
                hitRecovery: 0.42,
                maxSpeed: 2.40,
                accel: 6.5,
                reachRadius: 0.95,
                smashReachScale: 0.78,
                maxInterceptY: 2.45,
                recoveryBias: 0.40,
                smashChance: 0.09,
                dropChance: 0.18,
                driveChance: 0.22,
                aimErrorX: 0.88,
                aimErrorZ: 0.72,
                unforcedErrorRate: 0.20,
                smashMissChance: 0.46,
                smashForcedError: 0.28,
                maxConsecutiveSmashes: 1,
                smashSpeedScale: 0.66,
                predictionNoise: 0.78
            },
            medium: {
                label: 'Vừa',
                reactionDelay: 0.34,
                hitRecovery: 0.26,
                maxSpeed: 3.15,
                accel: 9.0,
                reachRadius: 1.10,
                smashReachScale: 0.85,
                maxInterceptY: 2.65,
                recoveryBias: 0.58,
                smashChance: 0.24,
                dropChance: 0.24,
                driveChance: 0.30,
                aimErrorX: 0.56,
                aimErrorZ: 0.48,
                unforcedErrorRate: 0.125,
                smashMissChance: 0.26,
                smashForcedError: 0.16,
                maxConsecutiveSmashes: 1,
                smashSpeedScale: 0.75,
                predictionNoise: 0.48
            },
            hard: {
                label: 'Khó',
                reactionDelay: 0.23,
                hitRecovery: 0.17,
                maxSpeed: 3.82,
                accel: 11.5,
                reachRadius: 1.24,
                smashReachScale: 0.90,
                maxInterceptY: 2.82,
                recoveryBias: 0.76,
                smashChance: 0.40,
                dropChance: 0.28,
                driveChance: 0.38,
                aimErrorX: 0.36,
                aimErrorZ: 0.34,
                unforcedErrorRate: 0.075,
                smashMissChance: 0.14,
                smashForcedError: 0.09,
                maxConsecutiveSmashes: 2,
                smashSpeedScale: 0.84,
                predictionNoise: 0.26
            }
        },

        getProfile(diff) {
            return this.PROFILES[diff] || this.PROFILES.medium;
        },

        decideShot(difficulty, aiState, shuttlePos, playerPos, playerScore, aiScore, isServe, incomingSmash = false, stretched = false, isDoubles = false) {
            const p = this.getProfile(difficulty);
            // Giảm nhẹ áp lực nếu AI đang dẫn xa để ván đấu giữ được sự giằng co vui vẻ
            const leadGap = aiScore - playerScore;
            const mercyFactor = leadGap >= 4 ? Math.min(0.32, (leadGap - 3) * 0.055) : 0;
            const sideHalfW = isDoubles ? BWF.DOUBLES_HALF_W : BWF.SINGLES_HALF_W;
            const serveBackZ = isDoubles ? (BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET) : BWF.HALF_LENGTH;

            if (isServe) {
                const serveRight = (aiScore % 2 === 0);
                // AI đứng ở z < 0 quay mặt về +z: ô phải của AI là x < 0, giao chéo phải sang x > 0
                const xMin = serveRight ? 0.35 : (-sideHalfW + 0.35);
                const xMax = serveRight ? (sideHalfW - 0.35) : -0.35;
                const tx = xMin + Math.random() * (xMax - xMin);
                const shortServe = Math.random() < (isDoubles ? 0.72 : (difficulty === 'easy' ? 0.30 : 0.52));
                const tz = shortServe
                    ? BWF.SHORT_SERVICE + 0.28 + Math.random() * 0.45
                    : serveBackZ - (isDoubles ? 0.65 : 1.35) + Math.random() * 0.42;
                return {
                    kind: shortServe ? 'serve_short' : 'serve_high',
                    targetX: tx,
                    targetZ: tz,
                    flightTime: shortServe ? 0.88 : 1.48,
                    netMargin: shortServe ? 0.16 : 0.62,
                    isError: false
                };
            }

            // Thể lực thấp, bị đập Smash hoặc phải rướn hết tầm sẽ làm tăng rõ tỷ lệ đánh lỗi
            const fatigue = aiState.stamina < 0.40 ? (0.40 - aiState.stamina) / 0.40 : 0;
            const effErr = p.unforcedErrorRate * (1 + fatigue * 0.75 + mercyFactor * 1.4)
                + (incomingSmash ? p.smashForcedError : 0)
                + (stretched ? 0.11 : 0);
            const willError = Math.random() < Math.min(0.65, effErr);

            const canSmash = !incomingSmash && !stretched && shuttlePos.y >= 2.08 && shuttlePos.z > -5.7 &&
                aiState.consecutiveSmashes < p.maxConsecutiveSmashes && fatigue < 0.62;
            const nearNet = shuttlePos.z > -2.35;

            let kind = 'clear';
            const r = Math.random();
            const effSmashChance = p.smashChance * (1 - mercyFactor * 0.85) * (1 - fatigue * 0.50);

            if (incomingSmash || stretched) {
                // Khi đang đỡ Smash hoặc bị kéo căng sân, AI ưu tiên bung cao phòng thủ (đôi khi hơi ngắn để người chơi tấn công tiếp)
                kind = (!incomingSmash && nearNet && Math.random() < 0.28) ? 'drop' : 'clear';
            } else if (canSmash && r < effSmashChance) {
                kind = 'smash';
            } else if (nearNet && shuttlePos.y > 1.55 && r < effSmashChance + (difficulty === 'easy' ? 0.16 : 0.30)) {
                kind = 'net_kill';
            } else if (r < effSmashChance + p.dropChance) {
                kind = 'drop';
            } else if (shuttlePos.y >= 1.25 && shuttlePos.y <= 2.30 && r < effSmashChance + p.dropChance + p.driveChance) {
                kind = 'drive';
            } else {
                kind = 'clear';
            }

            // Chọn góc đối diện vị trí người chơi nhưng tránh lặp lại cùng 1 góc liên tục
            const preferOppositeX = playerPos.x >= 0 ? -1 : 1;
            const useOpposite = Math.random() < (difficulty === 'hard' ? 0.62 : (difficulty === 'medium' ? 0.48 : 0.32));
            let baseX = useOpposite
                ? preferOppositeX * (0.85 + Math.random() * 1.05)
                : (Math.random() * 2 - 1) * 1.65;
            if (Math.abs(baseX - aiState.lastTargetX) < 0.6 && Math.random() < 0.55) {
                baseX = -baseX * 0.82;
            }

            const errScale = 1 + fatigue * 0.40 + mercyFactor * 0.55 + (incomingSmash ? 0.35 : 0) + (stretched ? 0.25 : 0);
            const tx = baseX + (Math.random() * 2 - 1) * p.aimErrorX * errScale;
            let tz = 3.2;
            let flightTime = 1.48;
            let netMargin = 0.45;

            if (kind === 'smash') {
                tz = 2.75 + Math.random() * 2.05;
                flightTime = (0.58 + (tz / 11.5) * 0.24) / p.smashSpeedScale;
                netMargin = 0.22;
            } else if (kind === 'net_kill') {
                tz = 2.15 + Math.random() * 1.35;
                flightTime = 0.64 / p.smashSpeedScale;
                netMargin = 0.16;
            } else if (kind === 'drop') {
                tz = 1.25 + Math.random() * 1.50;
                flightTime = 0.96 + Math.random() * 0.18;
                netMargin = 0.24;
            } else if (kind === 'drive') {
                tz = 3.30 + Math.random() * 1.90;
                flightTime = 0.84 + Math.random() * 0.16;
                netMargin = 0.26;
            } else if (incomingSmash || stretched) {
                // Quả đỡ bung phòng thủ rơi hơi ngắn giữa sân, tạo cơ hội cho người chơi đập bồi
                tz = 2.65 + Math.random() * 2.15;
                flightTime = 1.36 + Math.random() * 0.26;
                netMargin = 0.78;
            } else {
                // Phông cao sâu để hồi vị trí
                tz = 4.45 + Math.random() * 1.55;
                flightTime = 1.54 + Math.random() * 0.26;
                netMargin = 0.86;
            }

            let finalX = Math.max(-sideHalfW + 0.25, Math.min(sideHalfW - 0.25, tx));
            let finalZ = Math.max(0.85, Math.min(BWF.HALF_LENGTH - 0.22, tz + (Math.random() * 2 - 1) * p.aimErrorZ * 0.5));

            if (willError) {
                if (Math.random() < 0.52) {
                    // Đánh hơi thấp dễ chạm lưới
                    netMargin = -0.38;
                    flightTime = Math.max(0.55, flightTime * 0.80);
                } else {
                    // Đánh hơi dài ra ngoài biên
                    if (Math.random() < 0.5) finalX = (Math.random() < 0.5 ? -1 : 1) * (sideHalfW + 0.52);
                    else finalZ = BWF.HALF_LENGTH + 0.62;
                }
            }

            return { kind, targetX: finalX, targetZ: finalZ, flightTime, netMargin, isError: willError };
        }
    };

    /* =========================================================================
       6. MINI COURT RADAR — Vẽ bản đồ sân góc dưới phải rõ ràng, cập nhật 60 FPS
       ========================================================================= */
    const MiniCourtModule = {
        canvas: null,
        ctx: null,
        init(canvas) {
            this.canvas = canvas;
            this.ctx = canvas ? canvas.getContext('2d') : null;
        },
        draw(player, ai, shuttle, landing, aim, showAim, showLanding, options = null) {
            if (!this.ctx || !this.canvas) return;
            const ctx = this.ctx;
            const w = this.canvas.width;
            const h = this.canvas.height;
            const padX = 10;
            const padY = 10;
            const cw = w - padX * 2;
            const ch = h - padY * 2;
            const isDoubles = !!(options && options.isDoubles);
            const extras = (options && Array.isArray(options.extras)) ? options.extras : null;

            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = '#12382c';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#1c5743';
            ctx.fillRect(padX, padY, cw, ch);

            const toX = (wx) => padX + ((wx + BWF.DOUBLES_HALF_W) / BWF.DOUBLES_WIDTH) * cw;
            const toY = (wz) => padY + ((wz + BWF.HALF_LENGTH) / BWF.LENGTH) * ch;

            // Vạch sân BWF
            ctx.strokeStyle = isDoubles ? 'rgba(235, 245, 240, 0.90)' : 'rgba(216, 228, 224, 0.72)';
            ctx.lineWidth = isDoubles ? 1.8 : 1.4;
            ctx.strokeRect(padX, padY, cw, ch);

            ctx.strokeStyle = 'rgba(216, 228, 224, 0.55)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(toX(-BWF.SINGLES_HALF_W), padY);
            ctx.lineTo(toX(-BWF.SINGLES_HALF_W), padY + ch);
            ctx.moveTo(toX(BWF.SINGLES_HALF_W), padY);
            ctx.lineTo(toX(BWF.SINGLES_HALF_W), padY + ch);
            ctx.moveTo(padX, toY(-BWF.SHORT_SERVICE));
            ctx.lineTo(padX + cw, toY(-BWF.SHORT_SERVICE));
            ctx.moveTo(padX, toY(BWF.SHORT_SERVICE));
            ctx.lineTo(padX + cw, toY(BWF.SHORT_SERVICE));
            ctx.moveTo(toX(0), padY);
            ctx.lineTo(toX(0), toY(-BWF.SHORT_SERVICE));
            ctx.moveTo(toX(0), toY(BWF.SHORT_SERVICE));
            ctx.lineTo(toX(0), padY + ch);
            ctx.stroke();

            if (isDoubles) {
                ctx.strokeStyle = 'rgba(217, 188, 69, 0.70)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(padX, toY(-BWF.HALF_LENGTH + BWF.LONG_SERVICE_OFFSET));
                ctx.lineTo(padX + cw, toY(-BWF.HALF_LENGTH + BWF.LONG_SERVICE_OFFSET));
                ctx.moveTo(padX, toY(BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET));
                ctx.lineTo(padX + cw, toY(BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET));
                ctx.stroke();
            }

            // Lưới ở giữa
            ctx.strokeStyle = '#d2dde6';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(padX - 3, toY(0));
            ctx.lineTo(padX + cw + 3, toY(0));
            ctx.stroke();

            // Điểm rơi dự kiến
            if (showLanding && landing) {
                ctx.strokeStyle = '#24b37e';
                ctx.fillStyle = 'rgba(36, 179, 126, 0.28)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(toX(landing.x), toY(landing.z), 6.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }

            // Vòng ngắm người chơi
            if (showAim && aim) {
                ctx.strokeStyle = '#d9bc45';
                ctx.lineWidth = 1.7;
                ctx.beginPath();
                ctx.arc(toX(aim.x), toY(aim.z), 5.5, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Vẽ các VĐV còn lại (1v1 hoặc 2v2 / Online)
            if (extras && extras.length > 0) {
                extras.forEach((ex) => {
                    if (ex.isServer) {
                        ctx.strokeStyle = '#e6c24a';
                        ctx.lineWidth = 1.5;
                        ctx.beginPath();
                        ctx.arc(toX(ex.x), toY(ex.z), 7.8, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    ctx.fillStyle = ex.color || '#cf5a5a';
                    ctx.beginPath();
                    ctx.arc(toX(ex.x), toY(ex.z), 5.0, 0, Math.PI * 2);
                    ctx.fill();
                });
            } else {
                ctx.fillStyle = '#cf5a5a';
                ctx.beginPath();
                ctx.arc(toX(ai.x), toY(ai.z), 5.2, 0, Math.PI * 2);
                ctx.fill();
            }

            // Người chơi
            if (options && options.playerIsServer) {
                ctx.strokeStyle = '#e6c24a';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(toX(player.x), toY(player.z), 8.2, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.fillStyle = '#339ecc';
            ctx.beginPath();
            ctx.arc(toX(player.x), toY(player.z), 5.6, 0, Math.PI * 2);
            ctx.fill();

            // Quả cầu
            ctx.fillStyle = '#ebe6d6';
            ctx.strokeStyle = '#0f1722';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(toX(shuttle.x), toY(shuttle.z), 3.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    };

    /* =========================================================================
       7. GAME APP — Quản lý vòng lặp chính, Luật thi đấu BWF, Tủ đồ 3D & UI
       ========================================================================= */
    const App = {
        data: null,
        mode: 'menu', // 'menu' | 'locker' | 'playing' | 'paused' | 'matchover' | 'online'
        previousMode: 'menu',

        keys: {},
        rebindingAction: null,
        feedbackTimer: null,
        toastTimer: null,
        matchOverTimer: null,
        onlinePointResetTimer: null,
        _matchSessionId: 0,
        _pendingMatchOver: null,

        player: {
            x: 0.9, z: 3.8, vx: 0, vz: 0,
            jumpY: 0, jumpVy: 0,
            stamina: 1.0, focus: 1.0,
            dashCooldown: 0, swingTimer: 0, swingKind: 'clear',
            slowMoToggle: false, slowMoActive: false,
            aimX: 0.0, aimZ: -4.2
        },

        ai: {
            x: -0.9, z: -3.8, vx: 0, vz: 0,
            jumpY: 0, jumpVy: 0,
            stamina: 1.0, reactionTimer: 0,
            swingTimer: 0, swingDur: 0.30, swingKind: 'ready', facingY: 0,
            consecutiveSmashes: 0,
            lastTargetX: 0,
            targetX: 0, targetZ: -3.6,
            predictedForShotId: -1,
            missForShotId: -1
        },

        shuttle: {
            pos: { x: 0.9, y: 1.1, z: 3.3 },
            vel: { x: 0, y: 0, z: 0 },
            inFlight: false,
            isServeShot: false,
            lastHitter: null, // slotId hoặc 'player' | 'ai'
            lastHitterTeam: null, // 'A' | 'B'
            shotId: 0,
            incomingSmash: false,
            netClipped: false,
            hitCooldown: 0
        },

        match: {
            format: '1v1', // '1v1' | '2v2'
            playerScore: 0, // Điểm đội của bạn (Đội A nếu offline/Team A, Đội B nếu bạn ở Team B online)
            aiScore: 0,     // Điểm đội đối thủ
            server: 'player', // 'player' | 'ai' (tương thích 1v1)
            servingTeam: 'A', // 'A' | 'B'
            activeServerSlot: 'a1', // 'a1' | 'a2' | 'b1' | 'b2' | 'host' | 'guest'
            courtSides: { a1: 'right', a2: 'left', b1: 'right', b2: 'left' },
            phase: 'serving', // 'serving' | 'rally' | 'point_pause'
            rallyCount: 0,
            serveTimer: 8,
            serveWarnTick: 0,
            serveFaultTriggered: false,
            pointPauseTimer: 0,
            aiServeWait: 0,
            deuceAnnounced: false,
            timeScale: 1.0
        },

        actors: {}, // Các VĐV phụ (2v2 Offline + Online 1v1/2v2): { [slotId]: state }

        locker: {
            tab: 'player',
            focus: 'player',
            yaw: 0.48,
            pitch: 0.14,
            dist: 3.65,
            autoSpin: true,
            dragging: false,
            lastX: 0,
            lastY: 0
        },

        online: {
            active: false,
            ready: false,
            uid: '',
            roomId: '',
            roomCode: '',
            room: null,
            format: '1v1',
            mySlot: null, // 'host' | 'guest' | 'a1' | 'a2' | 'b1' | 'b2'
            myTeam: 'A',  // 'A' | 'B'
            isHost: false,
            targetPoints: 21,
            serveTimeLimit: 8,
            lastShotSeq: 0,
            lastPointSeq: 0,
            lastMatchNonce: 0,
            lastSendTs: 0,
            lastBotSendTs: 0,
            lastHeartbeatTs: 0,
            mySwingSeq: 0,
            guestRematchReady: false
        },

        fps: { frames: 0, lastTs: performance.now() },
        lastFrameTs: performance.now(),
        _cachedLanding: null,
        _dom: {},

        init() {
            this.data = StorageModule.load();
            AudioModule.init(this.data.volume, this.data.bgmVolume, this.data.bgmMode);
            this._cacheDOM();

            const threeCanvas = document.getElementById('three-canvas');
            if (typeof THREE !== 'undefined') {
                SceneModule.init(threeCanvas, this.data.cosmetics);
            }
            MiniCourtModule.init(document.getElementById('mini-court-canvas'));

            this._buildSwatches();
            this._renderKeybindList();
            this._syncSettingsUI();
            this._syncMenuStats();
            this._syncLockerPreviews();
            this._setupOnlineUI();
            this._bindEvents();
            this._loadCachedCustomModel();
            this._updateBGMButton();

            this.resetPoint('player', true);
            this.lastFrameTs = performance.now();
            requestAnimationFrame((ts) => this.loop(ts));
        },

        _cacheDOM() {
            const ids = [
                'game-container', 'slowmo-vignette', 'slowmo-badge', 'fps-badge', 'bgm-quick-btn',
                'hud-top', 'dot-player', 'score-player', 'score-ai', 'ai-name-label', 'dot-ai',
                'rally-info', 'hud-actions', 'btn-hud-restart', 'btn-hud-pause',
                'feedback-banner', 'feedback-main', 'feedback-sub',
                'shuttle-lock-hud', 'timing-ring-outer', 'reach-indicator', 'pill-lmb', 'pill-rmb',
                'hud-bottom', 'serve-hint', 'serve-hint-text', 'serve-timer-badge', 'serve-timer-fill',
                'stamina-wrap', 'stamina-label', 'stamina-fill', 'focus-fill', 'mini-court-wrap', 'mini-legend-mate',
                'menu-overlay', 'online-overlay', 'locker-overlay', 'settings-overlay', 'matchover-overlay',
                'stat-wins', 'stat-rally', 'stat-smashes',
                'settings-badge', 'settings-title', 'settings-online-note', 'settings-ingame-row',
                'over-badge', 'over-title', 'over-score-summary', 'over-rematch-status',
                'locker-change-toast', 'locker-toast-dot', 'locker-toast-main', 'locker-toast-sub',
                'locker-loadout-strip', 'custom-ai-status', 'custom-ai-controls', 'val-ai-height', 'range-ai-height',
                'custom-player-status', 'custom-player-controls', 'val-player-height', 'range-player-height'
            ];
            ids.forEach((id) => {
                this._dom[id] = document.getElementById(id);
            });
        },

        async _loadCachedCustomModel() {
            try {
                const cachedAi = await ModelCacheDB.get('custom_ai_model');
                if (cachedAi && cachedAi.arrayBuffer && cachedAi.fileName) {
                    const res = await SceneModule.loadCustomModel('ai', cachedAi.fileName, cachedAi.arrayBuffer, this.data.cosmetics, false);
                    if (res.ok) {
                        this._dom['custom-ai-status'].className = 'custom-model-status ok';
                        this._dom['custom-ai-status'].innerHTML = `Đã khôi phục <b>${this._escapeHtml(cachedAi.fileName)}</b> (${this._formatCustomMetaLabel(res.meta)}).`;
                        this._dom['custom-ai-controls'].style.display = 'flex';
                        this._syncLockerPreviews();
                        await this._restoreCustomTexture('ai');
                    }
                }
                const cachedPlayer = await ModelCacheDB.get('custom_player_model');
                if (cachedPlayer && cachedPlayer.arrayBuffer && cachedPlayer.fileName) {
                    const res = await SceneModule.loadCustomModel('player', cachedPlayer.fileName, cachedPlayer.arrayBuffer, this.data.cosmetics, false);
                    if (res.ok) {
                        this._dom['custom-player-status'].className = 'custom-model-status ok';
                        this._dom['custom-player-status'].innerHTML = `Đã khôi phục <b>${this._escapeHtml(cachedPlayer.fileName)}</b> (${this._formatCustomMetaLabel(res.meta)}).`;
                        this._dom['custom-player-controls'].style.display = 'flex';
                        this._syncLockerPreviews();
                        await this._restoreCustomTexture('player');
                    }
                }
            } catch (e) {
                // Không làm gián đoạn game nếu không đọc được bộ nhớ đệm
            }
        },

        async _restoreCustomTexture(slot) {
            const blob = await ModelCacheDB.get(`custom_${slot}_tex`);
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            new THREE.TextureLoader().load(
                url,
                (tex) => {
                    URL.revokeObjectURL(url);
                    tex.encoding = THREE.sRGBEncoding;
                    SceneModule.setCustomModelTexture(slot, tex, this.data.cosmetics);
                },
                undefined,
                () => URL.revokeObjectURL(url)
            );
        },

        _formatCustomMetaLabel(meta) {
            if (!meta) return 'Không rõ';
            const parts = [];
            if (meta.hasRig) {
                parts.push(`Rig ${meta.boneCount || 0} xương`);
                if (meta.rigSource && meta.rigSource !== 'None') parts.push(meta.rigSource);
                if (meta.armPose) parts.push(meta.armPose);
            } else {
                parts.push('Chưa nhận diện được xương');
            }
            if ((meta.clipCount || 0) > 0) {
                parts.push(`${meta.clipCount} clip`);
            }
            return parts.join(' • ');
        },

        _escapeHtml(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        },

        _copyTextSafe(text, onDone) {
            try {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                if (onDone) onDone(true);
            } catch (e) {
                if (onDone) onDone(false);
            }
        },

        _bindEvents() {
            // Unlock Web Audio ở thao tác đầu tiên của người chơi
            window.addEventListener('pointerdown', () => AudioModule.unlock(), { once: true });
            window.addEventListener('keydown', () => AudioModule.unlock(), { once: true });

            // Quick BGM button
            this._dom['bgm-quick-btn'].addEventListener('click', () => {
                AudioModule.unlock();
                this.data.bgmMode = this.data.bgmMode === 'off' ? 'all' : 'off';
                AudioModule.setBGMMode(this.data.bgmMode);
                StorageModule.save(this.data);
                this._syncSettingsUI();
                this._updateBGMButton();
            });

            // Menu buttons
            document.getElementById('btn-menu-play').addEventListener('click', () => this.startMatch());
            document.getElementById('btn-menu-online').addEventListener('click', () => this.openOnlineLobby());
            document.getElementById('btn-menu-locker').addEventListener('click', () => this.openLocker());
            document.getElementById('btn-menu-settings').addEventListener('click', () => this.openSettings(false));

            this._bindChoiceGroup('menu-choice-format', 'format', (val) => {
                this.data.matchFormat = val;
                this.online.format = val;
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('menu-choice-ai', 'diff', (val) => {
                this.data.aiDifficulty = val;
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('menu-choice-points', 'points', (val) => {
                this.data.targetPoints = Number(val);
                this.online.targetPoints = Number(val);
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });

            // HUD quick actions
            this._dom['btn-hud-restart'].addEventListener('click', () => {
                if (this.online.active) {
                    if (!this.online.isHost) return;
                    this._requestOnlineRematch();
                } else {
                    this.startMatch();
                }
            });
            this._dom['btn-hud-pause'].addEventListener('click', () => this.openSettings(true));

            // Match over buttons
            document.getElementById('btn-over-rematch').addEventListener('click', () => {
                if (this.online.active) this._requestOnlineRematch();
                else this.startMatch();
            });
            document.getElementById('btn-over-menu').addEventListener('click', () => {
                if (this.online.active) this._leaveOnlineRoom(true);
                else this.goToMenu();
            });

            // Settings tabs & controls
            document.querySelectorAll('#settings-tabs .tab-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#settings-tabs .tab-btn').forEach((b) => b.classList.remove('active'));
                    document.querySelectorAll('#settings-overlay .tab-pane').forEach((p) => p.classList.remove('active'));
                    btn.classList.add('active');
                    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
                });
            });

            document.getElementById('range-vol').addEventListener('input', (e) => {
                this.data.volume = Number(e.target.value) / 100;
                AudioModule.setVolume(this.data.volume);
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            document.getElementById('range-bgm-vol').addEventListener('input', (e) => {
                this.data.bgmVolume = Number(e.target.value) / 100;
                AudioModule.setBGMVolume(this.data.bgmVolume);
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('choice-bgm-mode', 'bgmmode', (val) => {
                this.data.bgmMode = val;
                AudioModule.setBGMMode(val);
                StorageModule.save(this.data);
                this._syncSettingsUI();
                this._updateBGMButton();
            });
            document.getElementById('range-sens').addEventListener('input', (e) => {
                this.data.mouseSensitivity = Number(e.target.value);
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            document.getElementById('range-track').addEventListener('input', (e) => {
                this.data.autoTrackStrength = Number(e.target.value) / 100;
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('choice-format', 'format', (val) => {
                this.data.matchFormat = val;
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('choice-ai-diff', 'diff', (val) => {
                this.data.aiDifficulty = val;
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('choice-points', 'points', (val) => {
                this.data.targetPoints = Number(val);
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });
            this._bindChoiceGroup('choice-serve-time', 'time', (val) => {
                this.data.serveTimeLimit = Number(val);
                StorageModule.save(this.data);
                this._syncSettingsUI();
            });

            document.getElementById('btn-reset-keys').addEventListener('click', () => {
                this.data.keybinds = { ...DEFAULT_KEYBINDS };
                StorageModule.save(this.data);
                this._renderKeybindList();
            });
            document.getElementById('btn-settings-resume').addEventListener('click', () => {
                this.rebindingAction = null;
                if (this.previousMode === 'playing') this.resumeMatch();
                else this.goToMenu();
            });
            document.getElementById('btn-settings-restart').addEventListener('click', () => {
                if (this.online.active) {
                    if (!this.online.isHost) return;
                    this._requestOnlineRematch();
                } else {
                    this.startMatch();
                }
            });
            document.getElementById('btn-settings-menu').addEventListener('click', () => {
                if (this.online.active) this._leaveOnlineRoom(true);
                else this.goToMenu();
            });

            // Locker tabs & actions
            document.querySelectorAll('#locker-tabs .locker-tab-btn').forEach((btn) => {
                btn.addEventListener('click', () => this._setLockerTab(btn.dataset.ltab));
            });
            document.querySelectorAll('#locker-toolbar [data-focus]').forEach((btn) => {
                btn.addEventListener('click', () => this._setLockerFocus(btn.dataset.focus));
            });
            document.getElementById('lk-pose-idle').addEventListener('click', () => {
                SceneModule.lockerPreviewRun = false;
                SceneModule.lockerPreviewSmashTimer = 0;
                this._syncLockerPoseBtns('idle');
            });
            document.getElementById('lk-pose-run').addEventListener('click', () => {
                SceneModule.lockerPreviewRun = !SceneModule.lockerPreviewRun;
                this._syncLockerPoseBtns(SceneModule.lockerPreviewRun ? 'run' : 'idle');
            });
            document.getElementById('lk-pose-smash').addEventListener('click', () => {
                SceneModule.lockerPreviewSmashDur = 0.72;
                SceneModule.lockerPreviewSwingKind = 'smash';
                SceneModule.lockerPreviewSmashTimer = 0.72;
                AudioModule.playHit('smash', true);
                this._syncLockerPoseBtns('smash');
            });
            document.getElementById('lk-btn-autospin').addEventListener('click', (e) => {
                this.locker.autoSpin = !this.locker.autoSpin;
                e.currentTarget.classList.toggle('active', this.locker.autoSpin);
            });
            document.getElementById('lk-btn-resetcam').addEventListener('click', () => {
                this.locker.yaw = this.locker.focus === 'racket' ? 0.62 : 0.48;
                this.locker.pitch = this.locker.focus === 'court' ? 0.44 : (this.locker.focus === 'racket' ? 0.16 : 0.14);
                this.locker.dist = this.locker.focus === 'court' ? 14.5 : (this.locker.focus === 'racket' ? 2.15 : 3.65);
            });

            this._bindChoiceGroup('choice-player-gender', 'pgender', (val) => {
                const oldLabel = this.data.cosmetics.playerGender === 'female' ? 'Nữ' : 'Nam';
                this.data.cosmetics.playerGender = val;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi nhân vật của bạn', `${oldLabel} → ${val === 'female' ? 'Nữ' : 'Nam'}`, '#2bb084');
            });
            this._bindChoiceGroup('choice-ai-gender', 'aigender', (val) => {
                const oldLabel = this.data.cosmetics.aiGender === 'female' ? 'AI Nữ' : 'AI Nam';
                this.data.cosmetics.aiGender = val;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi nhân vật đối thủ AI', `${oldLabel} → ${val === 'female' ? 'AI Nữ' : 'AI Nam'}`, '#d47b35');
            });
            this._bindChoiceGroup('choice-venue', 'venue', (val) => {
                const oldV = this.data.cosmetics.venue === 'outdoor' ? 'Ngoài trời' : 'Trong nhà';
                this.data.cosmetics.venue = val;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi không gian sân', `${oldV} → ${val === 'outdoor' ? 'Ngoài trời' : 'Trong nhà'}`, '#2e99c9');
            });

            // Custom AI model upload
            document.getElementById('btn-ai-upload').addEventListener('click', () => document.getElementById('input-ai-model').click());
            document.getElementById('btn-ai-tex').addEventListener('click', () => document.getElementById('input-ai-tex').click());
            document.getElementById('input-ai-model').addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                this._dom['custom-ai-status'].className = 'custom-model-status';
                this._dom['custom-ai-status'].textContent = 'Đang nạp mô hình 3D...';
                try {
                    const buf = await file.arrayBuffer();
                    const res = await SceneModule.loadCustomAIModel(file.name, buf, this.data.cosmetics, true);
                    if (res.ok) {
                        this._dom['custom-ai-status'].className = 'custom-model-status ok';
                        this._dom['custom-ai-status'].innerHTML = `Đã gắn <b>${this._escapeHtml(file.name)}</b> (${this._formatCustomMetaLabel(res.meta)}).`;
                        this._dom['custom-ai-controls'].style.display = 'flex';
                        this._syncLockerPreviews();
                        this._showLockerToast('Đã nhập mô hình AI 3D', file.name, '#2bb084');
                    } else {
                        this._dom['custom-ai-status'].className = 'custom-model-status err';
                        this._dom['custom-ai-status'].textContent = 'Lỗi: ' + res.error;
                    }
                } catch (err) {
                    this._dom['custom-ai-status'].className = 'custom-model-status err';
                    this._dom['custom-ai-status'].textContent = 'Không thể đọc tệp đã chọn.';
                }
                e.target.value = '';
            });
            document.getElementById('input-ai-tex').addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                new THREE.TextureLoader().load(
                    url,
                    (tex) => {
                        URL.revokeObjectURL(url);
                        tex.encoding = THREE.sRGBEncoding;
                        this.data.cosmetics.aiCustom.colorMode = 'original';
                        StorageModule.save(this.data);
                        SceneModule.setCustomModelTexture('ai', tex, this.data.cosmetics);
                        ModelCacheDB.set('custom_ai_tex', file);
                        this._syncLockerPreviews();
                        this._showLockerToast('Đã gắn Texture rời', file.name, '#2e99c9');
                    },
                    undefined,
                    () => {
                        URL.revokeObjectURL(url);
                        this._showLockerToast('Lỗi nạp Texture rời', file.name, '#d46060');
                    }
                );
                e.target.value = '';
            });
            document.getElementById('btn-ai-reset').addEventListener('click', async () => {
                await SceneModule.resetCustomAIModel();
                this._dom['custom-ai-status'].className = 'custom-model-status';
                this._dom['custom-ai-status'].innerHTML = 'Đang dùng nhân vật AI mặc định. Chọn <b>base_mesh.fbx</b> (hoặc .glb/.gltf) để tùy biến!';
                this._dom['custom-ai-controls'].style.display = 'none';
                this._syncLockerPreviews();
            });
            document.getElementById('range-ai-height').addEventListener('input', (e) => {
                this.data.cosmetics.aiCustom.height = Number(e.target.value);
                this._dom['val-ai-height'].textContent = Number(e.target.value).toFixed(2) + 'm';
                StorageModule.save(this.data);
                SceneModule.updateCustomAIAppearance(this.data.cosmetics);
            });
            this._bindChoiceGroup('choice-ai-rot', 'rot', (val) => {
                this.data.cosmetics.aiCustom.rotY = Number(val);
                StorageModule.save(this.data);
                SceneModule.updateCustomAIAppearance(this.data.cosmetics);
                this._syncLockerPreviews();
            });
            this._bindChoiceGroup('choice-ai-colormode', 'cmode', (val) => {
                this.data.cosmetics.aiCustom.colorMode = val;
                StorageModule.save(this.data);
                SceneModule.updateCustomAIAppearance(this.data.cosmetics);
                this._syncLockerPreviews();
            });
            document.getElementById('btn-ai-test-smash').addEventListener('click', () => {
                SceneModule.lockerPreviewSmashDur = 0.72;
                SceneModule.lockerPreviewSwingKind = 'smash';
                SceneModule.lockerPreviewSmashTimer = 0.72;
                AudioModule.playHit('smash', true);
            });
            document.getElementById('btn-ai-test-run').addEventListener('click', () => {
                SceneModule.lockerPreviewRun = !SceneModule.lockerPreviewRun;
                this._syncLockerPoseBtns(SceneModule.lockerPreviewRun ? 'run' : 'idle');
            });

            // Custom Player model upload
            document.getElementById('btn-player-upload').addEventListener('click', () => document.getElementById('input-player-model').click());
            document.getElementById('btn-player-tex').addEventListener('click', () => document.getElementById('input-player-tex').click());
            document.getElementById('input-player-model').addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                this._dom['custom-player-status'].className = 'custom-model-status';
                this._dom['custom-player-status'].textContent = 'Đang nạp mô hình 3D...';
                try {
                    const buf = await file.arrayBuffer();
                    const res = await SceneModule.loadCustomModel('player', file.name, buf, this.data.cosmetics, true);
                    if (res.ok) {
                        this._dom['custom-player-status'].className = 'custom-model-status ok';
                        this._dom['custom-player-status'].innerHTML = `Đã gắn <b>${this._escapeHtml(file.name)}</b> (${this._formatCustomMetaLabel(res.meta)}).`;
                        this._dom['custom-player-controls'].style.display = 'flex';
                        this._syncLockerPreviews();
                        this._showLockerToast('Đã nhập mô hình Người chơi 3D', file.name, '#2bb084');
                    } else {
                        this._dom['custom-player-status'].className = 'custom-model-status err';
                        this._dom['custom-player-status'].textContent = 'Lỗi: ' + res.error;
                    }
                } catch (err) {
                    this._dom['custom-player-status'].className = 'custom-model-status err';
                    this._dom['custom-player-status'].textContent = 'Không thể đọc tệp đã chọn.';
                }
                e.target.value = '';
            });
            document.getElementById('input-player-tex').addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                new THREE.TextureLoader().load(
                    url,
                    (tex) => {
                        URL.revokeObjectURL(url);
                        tex.encoding = THREE.sRGBEncoding;
                        this.data.cosmetics.playerCustom.colorMode = 'original';
                        StorageModule.save(this.data);
                        SceneModule.setCustomModelTexture('player', tex, this.data.cosmetics);
                        ModelCacheDB.set('custom_player_tex', file);
                        this._syncLockerPreviews();
                        this._showLockerToast('Đã gắn Texture rời', file.name, '#2e99c9');
                    },
                    undefined,
                    () => {
                        URL.revokeObjectURL(url);
                        this._showLockerToast('Lỗi nạp Texture rời', file.name, '#d46060');
                    }
                );
                e.target.value = '';
            });
            document.getElementById('btn-player-reset').addEventListener('click', async () => {
                await SceneModule.resetCustomModel('player');
                this._dom['custom-player-status'].className = 'custom-model-status';
                this._dom['custom-player-status'].innerHTML = 'Đang dùng nhân vật mặc định. Chọn <b>base_mesh.fbx</b> (hoặc .glb/.gltf) — game sẽ <b>tự phối đồ cầu lông</b> &amp; <b>tự điều khiển khung xương</b> đánh cầu!';
                this._dom['custom-player-controls'].style.display = 'none';
                this._syncLockerPreviews();
            });
            document.getElementById('range-player-height').addEventListener('input', (e) => {
                this.data.cosmetics.playerCustom.height = Number(e.target.value);
                this._dom['val-player-height'].textContent = Number(e.target.value).toFixed(2) + 'm';
                StorageModule.save(this.data);
                SceneModule.updateCustomModelAppearance('player', this.data.cosmetics);
            });
            this._bindChoiceGroup('choice-player-rot', 'rot', (val) => {
                this.data.cosmetics.playerCustom.rotY = Number(val);
                StorageModule.save(this.data);
                SceneModule.updateCustomModelAppearance('player', this.data.cosmetics);
                this._syncLockerPreviews();
            });
            this._bindChoiceGroup('choice-player-colormode', 'cmode', (val) => {
                this.data.cosmetics.playerCustom.colorMode = val;
                StorageModule.save(this.data);
                SceneModule.updateCustomModelAppearance('player', this.data.cosmetics);
                this._syncLockerPreviews();
            });
            document.getElementById('btn-player-test-smash').addEventListener('click', () => {
                SceneModule.lockerPreviewSmashDur = 0.72;
                SceneModule.lockerPreviewSwingKind = 'smash';
                SceneModule.lockerPreviewSmashTimer = 0.72;
                AudioModule.playHit('smash', true);
            });
            document.getElementById('btn-player-test-run').addEventListener('click', () => {
                SceneModule.lockerPreviewRun = !SceneModule.lockerPreviewRun;
                this._syncLockerPoseBtns(SceneModule.lockerPreviewRun ? 'run' : 'idle');
            });

            document.getElementById('btn-locker-back').addEventListener('click', () => this.goToMenu());
            document.getElementById('btn-locker-play').addEventListener('click', () => this.startMatch());

            // Kéo xoay camera 360° trong Tủ đồ (hỗ trợ cả chuột & cảm ứng)
            const lkOverlay = this._dom['locker-overlay'];
            lkOverlay.addEventListener('pointerdown', (e) => {
                if (e.target.closest('.locker-panel') || e.target.closest('.lk-toolbar') || e.target.closest('.lk-loadout-strip')) return;
                this.locker.dragging = true;
                this.locker.lastX = e.clientX;
                this.locker.lastY = e.clientY;
                lkOverlay.classList.add('dragging');
            });
            window.addEventListener('pointermove', (e) => {
                if (this.mode === 'locker' && this.locker.dragging) {
                    const dx = e.clientX - this.locker.lastX;
                    const dy = e.clientY - this.locker.lastY;
                    this.locker.lastX = e.clientX;
                    this.locker.lastY = e.clientY;
                    this.locker.yaw -= dx * 0.0085;
                    this.locker.pitch = Math.max(-0.18, Math.min(0.65, this.locker.pitch + dy * 0.005));
                    return;
                }
                if (this.mode === 'playing') {
                    this._updatePlayerAimFromMouse(e.clientX, e.clientY);
                }
            });
            window.addEventListener('pointerup', () => {
                this.locker.dragging = false;
                lkOverlay.classList.remove('dragging');
            });
            lkOverlay.addEventListener('wheel', (e) => {
                if (e.target.closest('.locker-panel')) return;
                this.locker.dist = Math.max(1.65, Math.min(18.0, this.locker.dist + e.deltaY * 0.004));
            }, { passive: true });

            // Ngăn menu chuột phải khi đánh cầu & xử lý LMB / RMB
            this._dom['game-container'].addEventListener('contextmenu', (e) => {
                if (this.mode === 'playing') e.preventDefault();
            });
            this._dom['game-container'].addEventListener('mousedown', (e) => {
                if (this.mode !== 'playing') return;
                if (e.target.closest('.hud-btn') || e.target.closest('#bgm-quick-btn')) return;
                if (e.button === 0) this.playerSwing('lmb');
                else if (e.button === 2) this.playerSwing('rmb');
            });

            // Keyboard
            window.addEventListener('keydown', (e) => this._handleKeyDown(e));
            window.addEventListener('keyup', (e) => {
                this.keys[e.code] = false;
                if (e.code === this.data.keybinds.slowMoHold || e.code === 'ShiftRight') {
                    if (!this.player.slowMoToggle) this._setSlowMo(false);
                }
            });
            window.addEventListener('blur', () => this._resetHeldInputs());
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) this._resetHeldInputs();
            });
        },

        _resetHeldInputs() {
            this.keys = {};
            if (this.player.slowMoActive && !this.player.slowMoToggle) {
                this._setSlowMo(false);
            }
        },

        _bindChoiceGroup(containerId, dataKey, callback) {
            const box = document.getElementById(containerId);
            if (!box) return;
            box.querySelectorAll('.choice-pill').forEach((btn) => {
                btn.addEventListener('click', () => callback(btn.dataset[dataKey]));
            });
        },

        _setChoiceActive(containerId, dataKey, value) {
            const box = document.getElementById(containerId);
            if (!box) return;
            box.querySelectorAll('.choice-pill').forEach((btn) => {
                btn.classList.toggle('active', String(btn.dataset[dataKey]) === String(value));
            });
        },

        _handleKeyDown(e) {
            // Bắt phím khi đang gán lại phím trong Cài đặt
            if (this.rebindingAction) {
                e.preventDefault();
                if (e.code === 'Escape') {
                    this.rebindingAction = null;
                    this._renderKeybindList();
                    return;
                }
                if (e.code === 'KeyM') return; // M dành riêng cho bật/tắt nhạc
                this.data.keybinds[this.rebindingAction] = e.code;
                this.rebindingAction = null;
                StorageModule.save(this.data);
                this._renderKeybindList();
                return;
            }

            // Không chặn phím tắt khi đang gõ tên / mã phòng
            const tag = document.activeElement && document.activeElement.tagName;
            if (tag === 'TEXTAREA' || (tag === 'INPUT' && document.activeElement.type !== 'range')) return;

            const kb = this.data.keybinds;
            this.keys[e.code] = true;

            if (e.code === 'KeyM') {
                this._dom['bgm-quick-btn'].click();
                return;
            }

            if (e.code === kb.pause || e.code === 'Escape') {
                if (this.mode === 'playing') {
                    e.preventDefault();
                    this.openSettings(true);
                } else if (this.mode === 'paused') {
                    e.preventDefault();
                    this.resumeMatch();
                } else if (this.mode === 'locker' || this.mode === 'online') {
                    this.goToMenu();
                }
                return;
            }

            if (this.mode !== 'playing') return;

            if (e.code === kb.restart) {
                if (!this.online.active) this.startMatch();
                return;
            }
            if (e.code === kb.dashJump) {
                e.preventDefault();
                this._triggerDashOrJump();
            } else if (e.code === kb.slowMoHold || e.code === 'ShiftRight') {
                if (this.online.active) {
                    this.showFeedback('ONLINE: TỐC ĐỘ THỰC', 'Slow-Mo tắt để giữ đồng bộ', '#6ab5d9');
                } else if (this.player.focus > 0.08) {
                    this._setSlowMo(true);
                }
            } else if (e.code === kb.slowMoToggle) {
                if (this.online.active) {
                    this.showFeedback('ONLINE: TỐC ĐỘ THỰC', 'Slow-Mo tắt để giữ đồng bộ', '#6ab5d9');
                } else {
                    this.player.slowMoToggle = !this.player.slowMoToggle;
                    this._setSlowMo(this.player.slowMoToggle && this.player.focus > 0.08);
                }
            }
        },

        _setSlowMo(active) {
            if (this.player.slowMoActive === active) return;
            this.player.slowMoActive = active;
            AudioModule.playSlowMo(active);
            AudioModule.setBGMSlowMo(active);
            this._dom['slowmo-vignette'].classList.toggle('active', active);
            this._dom['slowmo-badge'].classList.toggle('active', active);
        },

        _triggerDashOrJump() {
            const p = this.player;
            if (p.jumpY <= 0.01) {
                const moveX = this._getMoveAxisX();
                const moveZ = this._getMoveAxisZ();
                const shuttleHigh = this.shuttle.inFlight && this.shuttle.pos.y > 1.85 && this.shuttle.pos.z > 0.6;
                if (!shuttleHigh && (moveX !== 0 || moveZ !== 0) && p.dashCooldown <= 0 && p.stamina >= 0.14) {
                    const len = Math.hypot(moveX, moveZ);
                    p.vx += (moveX / len) * 6.4;
                    p.vz += (moveZ / len) * 6.4;
                    p.stamina = Math.max(0, p.stamina - 0.16);
                    p.dashCooldown = 0.55;
                    AudioModule.playDash();
                } else if (p.stamina >= 0.12) {
                    p.jumpVy = 4.25;
                    p.stamina = Math.max(0, p.stamina - 0.12);
                    AudioModule.playJump();
                }
            }
        },

        _getMoveAxisX() {
            const kb = this.data.keybinds;
            let x = 0;
            if (this.keys[kb.moveLeft] || this.keys.ArrowLeft) x -= 1;
            if (this.keys[kb.moveRight] || this.keys.ArrowRight) x += 1;
            return x;
        },

        _getMoveAxisZ() {
            const kb = this.data.keybinds;
            let z = 0;
            if (this.keys[kb.moveUp] || this.keys.ArrowUp) z -= 1;
            if (this.keys[kb.moveDown] || this.keys.ArrowDown) z += 1;
            return z;
        },

        _isDoubles() {
            return this.online.active ? this.online.format === '2v2' : this.match.format === '2v2';
        },

        _isTeamBLocal() {
            return this.online.active && this.online.myTeam === 'B';
        },

        _myTeam() {
            return this.online.active ? this.online.myTeam : 'A';
        },

        _mySlotId() {
            if (this.online.active) return this.online.mySlot;
            return this._isDoubles() ? 'a1' : 'player';
        },

        _toWorld(x, z) {
            return this._isTeamBLocal() ? { x: -x, z: -z } : { x, z };
        },

        _toLocal(x, z) {
            return this._isTeamBLocal() ? { x: -x, z: -z } : { x, z };
        },

        _toWorldVec(v) {
            return this._isTeamBLocal() ? { x: -v.x, y: v.y, z: -v.z } : { x: v.x, y: v.y, z: v.z };
        },

        _toLocalVec(v) {
            return this._isTeamBLocal() ? { x: -v.x, y: v.y, z: -v.z } : { x: v.x, y: v.y, z: v.z };
        },

        _isPlayerServingNow() {
            if (this.match.phase !== 'serving') return false;
            if (this.online.active) {
                return this.match.activeServerSlot === this.online.mySlot;
            }
            if (this._isDoubles()) {
                return this.match.activeServerSlot === 'a1';
            }
            return this.match.server === 'player';
        },

        _getLocalServeScore() {
            return this.match.playerScore;
        },

        _getServingTeamScoreCanonical() {
            const team = this.match.servingTeam;
            if (this.online.active && this.online.myTeam === 'B') {
                return team === 'A' ? this.match.aiScore : this.match.playerScore;
            }
            return team === 'A' ? this.match.playerScore : this.match.aiScore;
        },

        _updatePlayerAimFromMouse(clientX, clientY) {
            const sens = this.data.mouseSensitivity || 1.0;
            const nx = ((clientX / window.innerWidth) * 2 - 1) * sens;
            const ny = (clientY / window.innerHeight); // 0 đỉnh (xa) -> 1 đáy (gần lưới)
            const isDbl = this._isDoubles();
            const halfW = isDbl ? BWF.DOUBLES_HALF_W : BWF.SINGLES_HALF_W;

            let aimX = Math.max(-halfW + 0.18, Math.min(halfW - 0.18, nx * (isDbl ? 3.0 : 2.55)));
            let aimZ = -BWF.HALF_LENGTH + 0.35 + Math.max(0, Math.min(1, ny)) * (BWF.HALF_LENGTH - 0.90);

            if (this._isPlayerServingNow()) {
                const serveRight = (this.match.playerScore % 2 === 0);
                // Trong hệ tọa độ local của người giao, ô chéo bên phải luôn giao sang x < 0
                if (serveRight) {
                    aimX = Math.max(-halfW + 0.25, Math.min(-0.22, aimX));
                } else {
                    aimX = Math.max(0.22, Math.min(halfW - 0.25, aimX));
                }
                const backServeZ = isDbl ? (-BWF.HALF_LENGTH + BWF.LONG_SERVICE_OFFSET + 0.15) : (-BWF.HALF_LENGTH + 0.35);
                aimZ = Math.max(backServeZ, Math.min(-BWF.SHORT_SERVICE - 0.15, aimZ));
            }
            this.player.aimX = aimX;
            this.player.aimZ = aimZ;
        },

        openOverlay(name) {
            this.previousMode = this.mode;
            this.mode = name;
            ['menu-overlay', 'online-overlay', 'locker-overlay', 'settings-overlay', 'matchover-overlay'].forEach((id) => {
                this._dom[id].classList.remove('active');
            });
            const showHUD = name === 'playing' || name === 'paused';
            this._dom['hud-top'].classList.toggle('hud-hidden', !showHUD);
            this._dom['rally-info'].classList.toggle('hud-hidden', !showHUD);
            this._dom['hud-actions'].classList.toggle('hud-hidden', !showHUD);
            this._dom['hud-bottom'].classList.toggle('hud-hidden', !showHUD);
            this._dom['mini-court-wrap'].classList.toggle('hud-hidden', !showHUD);
            if (this._dom['btn-hud-restart']) {
                this._dom['btn-hud-restart'].style.display = (this.online.active && !this.online.isHost) ? 'none' : '';
            }

            if (name === 'menu') this._dom['menu-overlay'].classList.add('active');
            if (name === 'online') this._dom['online-overlay'].classList.add('active');
            if (name === 'locker') this._dom['locker-overlay'].classList.add('active');
            if (name === 'settings' || name === 'paused') this._dom['settings-overlay'].classList.add('active');
            if (name === 'matchover') this._dom['matchover-overlay'].classList.add('active');

            if (name !== 'playing') {
                this._dom['shuttle-lock-hud'].classList.remove('visible');
                this._setSlowMo(false);
                this.player.slowMoToggle = false;
                AudioModule.setBGMTrack('menu', name === 'paused');
            } else {
                AudioModule.setBGMTrack('match', false);
            }
        },

        _clearMatchTimers(bumpSession = false) {
            if (this.matchOverTimer !== null) {
                clearTimeout(this.matchOverTimer);
                this.matchOverTimer = null;
            }
            if (this.onlinePointResetTimer !== null) {
                clearTimeout(this.onlinePointResetTimer);
                this.onlinePointResetTimer = null;
            }
            this._pendingMatchOver = null;
            if (bumpSession) {
                this._matchSessionId++;
            }
        },

        _finalizeOfflineMatchOver(info) {
            if (!info || info.sessionId !== this._matchSessionId) return;
            this._pendingMatchOver = null;
            if (this.matchOverTimer !== null) {
                clearTimeout(this.matchOverTimer);
                this.matchOverTimer = null;
            }
            if (info.won) {
                this.data.stats.wins++;
                if (!this.data.stats.beatenDifficulties.includes(info.aiDifficulty)) {
                    this.data.stats.beatenDifficulties.push(info.aiDifficulty);
                }
            } else {
                this.data.stats.losses++;
            }
            StorageModule.save(this.data);
            this._dom['over-title'].textContent = info.won
                ? (info.isDbl ? 'ĐỘI BẠN CHIẾN THẮNG!' : 'BẠN CHIẾN THẮNG!')
                : (info.isDbl ? 'ĐỘI AI GIÀNH CHIẾN THẮNG' : 'AI GIÀNH CHIẾN THẮNG');
            this._dom['over-title'].style.color = info.won ? '#54bf98' : '#d68585';
            this._dom['over-score-summary'].textContent = `Tỉ số chung cuộc: ${info.pS} - ${info.aS} (${info.isDbl ? '2v2 • ' : ''}${AIModule.getProfile(info.aiDifficulty).label})`;
            this._dom['over-rematch-status'].style.display = 'none';
            this.openOverlay('matchover');
        },

        goToMenu() {
            this._clearMatchTimers(true);
            this.rebindingAction = null;
            if (window.OnlineBackend) window.OnlineBackend.unwatchOpenRooms();
            this.online.active = false;
            this.match.format = this.data.matchFormat || '1v1';
            if (SceneModule.lockerPreviewTarget !== null) {
                SceneModule.lockerPreviewTarget = null;
                SceneModule.applyCosmetics(this.data.cosmetics);
            }
            SceneModule.clearExtraActors();
            SceneModule.updateServiceZoneSize(false);
            this._syncMenuStats();
            this._syncSettingsUI();
            this.openOverlay('menu');
        },

        openLocker() {
            const tab = (this.locker.tab === 'ai' || this.locker.tab === 'court') ? this.locker.tab : 'player';
            SceneModule.activeOpponentOverride = null;
            SceneModule.lockerPreviewTarget = tab === 'ai' ? 'ai' : 'player';
            SceneModule.clearExtraActors();
            SceneModule.applyCosmetics(this.data.cosmetics);
            this._syncLockerPreviews();
            this.openOverlay('locker');
            this._setLockerTab(tab);
        },

        openSettings(inGame) {
            this._syncSettingsUI();
            this._dom['settings-badge'].textContent = inGame ? 'TẠM DỪNG' : 'CÀI ĐẶT';
            this._dom['settings-title'].textContent = inGame ? 'Tạm dừng trận đấu' : 'Cài đặt trận đấu';
            this._dom['settings-ingame-row'].style.display = inGame ? 'flex' : 'none';
            const showOnlineNote = !!(inGame && this.online.active);
            if (showOnlineNote) {
                const onlineModeLabel = this.online.format === '2v2' ? 'Online 2v2' : 'Online 1v1';
                this._dom['settings-online-note'].innerHTML = `🌐 Bạn đang trong trận <b>${onlineModeLabel}</b> — trận đấu vẫn chạy nền để giữ đồng bộ với đối thủ.`;
            }
            this._dom['settings-online-note'].classList.toggle('show', showOnlineNote);
            const restartBtn = document.getElementById('btn-settings-restart');
            if (restartBtn) restartBtn.style.display = (this.online.active && !this.online.isHost) ? 'none' : '';
            this.openOverlay(inGame ? 'paused' : 'settings');
            if (!inGame) this.previousMode = 'menu';
        },

        resumeMatch() {
            if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
            this.mode = 'playing';
            this._dom['settings-overlay'].classList.remove('active');
            AudioModule.setBGMTrack('match', false);
            if (!this.online.active && this._pendingMatchOver && this._pendingMatchOver.sessionId === this._matchSessionId && this._pendingMatchOver.ready) {
                this._finalizeOfflineMatchOver(this._pendingMatchOver);
            }
        },

        _makeActorState(slotId, team, isBot, x, z, label, gender, shirt) {
            return {
                slotId,
                team,
                isBot,
                label,
                gender,
                shirt,
                x, z, vx: 0, vz: 0,
                jumpY: 0, jumpVy: 0,
                stamina: 1.0,
                reactionTimer: 0,
                swingTimer: 0,
                swingKind: 'ready',
                facingY: team === 'A' ? Math.PI : 0,
                consecutiveSmashes: 0,
                lastTargetX: 0,
                targetX: x, targetZ: z,
                predictedForShotId: -1,
                missForShotId: -1,
                netX: x, netZ: z, netVx: 0, netVz: 0, netJumpY: 0, lastSwingSeq: 0
            };
        },

        _setupMatchActors() {
            this.actors = {};
            const c = this.data.cosmetics;
            const oppGender = c.aiGender || 'male';
            const altGender = oppGender === 'male' ? 'female' : 'male';
            const mateGender = c.playerGender === 'male' ? 'female' : 'male';

            if (!this.online.active) {
                if (this.match.format === '2v2') {
                    this.actors.a2 = this._makeActorState('a2', 'A', true, -1.25, 3.85, 'Đồng đội AI', mateGender, 'mint');
                    this.actors.b1 = this._makeActorState('b1', 'B', true, -1.25, -3.55, 'AI 1', oppGender, c.aiShirt || 'coral');
                    this.actors.b2 = this._makeActorState('b2', 'B', true, 1.25, -3.95, 'AI 2', altGender, c.aiShirt === 'violet' ? 'amber' : 'violet');
                    SceneModule.ensureExtraActors([
                        { key: 'a2', gender: this.actors.a2.gender, shirt: this.actors.a2.shirt, label: this.actors.a2.label, teamColor: '#2bb084' },
                        { key: 'b1', gender: this.actors.b1.gender, shirt: this.actors.b1.shirt, label: this.actors.b1.label, teamColor: '#d95b52' },
                        { key: 'b2', gender: this.actors.b2.gender, shirt: this.actors.b2.shirt, label: this.actors.b2.label, teamColor: '#d95b52' }
                    ]);
                } else {
                    SceneModule.clearExtraActors();
                }
                return;
            }

            // Online 1v1 / 2v2
            const room = this.online.room;
            if (!room) return;
            const defs = [];
            if (this.online.format === '1v1') {
                const otherSlot = this.online.mySlot === 'host' ? 'guest' : 'host';
                const oName = otherSlot === 'host' ? (room.hostName || 'Host') : (room.guestName || 'Guest');
                const oGender = otherSlot === 'host' ? (room.hostGender || 'male') : (room.guestGender || 'male');
                const oShirt = otherSlot === 'host' ? (room.hostShirt || 'cobalt') : (room.guestShirt || 'coral');
                this.actors[otherSlot] = this._makeActorState(otherSlot, this.online.myTeam === 'A' ? 'B' : 'A', false, -0.95, -3.45, oName, oGender, oShirt);
                defs.push({ key: otherSlot, gender: oGender, shirt: oShirt, label: oName, teamColor: '#d95b52' });
            } else {
                const slots = room.slots || {};
                const slotIds = ['a1', 'a2', 'b1', 'b2'];
                slotIds.forEach((sid, idx) => {
                    if (sid === this.online.mySlot) return;
                    const team = sid.startsWith('a') ? 'A' : 'B';
                    const sameTeam = team === this.online.myTeam;
                    const info = slots[sid];
                    const isBot = !info || !info.uid;
                    const label = isBot ? (sameTeam ? 'Bot Đồng đội' : `Bot AI ${idx % 2 + 1}`) : (info.name || sid.toUpperCase());
                    const gender = isBot ? (idx % 2 === 0 ? 'male' : 'female') : (info.gender || 'male');
                    const shirt = isBot ? (team === 'A' ? 'mint' : (sid === 'b1' ? 'coral' : 'amber')) : (info.shirt || (team === 'A' ? 'mint' : 'coral'));
                    const initZ = sameTeam ? 3.55 : -3.55;
                    const initX = (sid === 'a1' || sid === 'b2') ? 1.25 : -1.25;
                    const localInit = this._toLocal(initX, initZ);
                    this.actors[sid] = this._makeActorState(sid, team, isBot, localInit.x, localInit.z, label, gender, shirt);
                    defs.push({
                        key: sid,
                        gender,
                        shirt,
                        label,
                        teamColor: sameTeam ? '#2bb084' : '#d95b52'
                    });
                });
            }
            SceneModule.ensureExtraActors(defs);
        },

        _placeActorsForServe(resetScores = false) {
            const isDbl = this._isDoubles();
            if (resetScores) {
                this.match.courtSides = { a1: 'right', a2: 'left', b1: 'right', b2: 'left' };
            }
            SceneModule.updateServiceZoneSize(isDbl);

            if (!isDbl) {
                // 1v1 Offline hoặc Online
                const srvTeam = this.match.servingTeam || (this.match.server === 'player' ? 'A' : 'B');
                const srvScore = this._getServingTeamScoreCanonical();
                const serveRight = (srvScore % 2 === 0);
                const iAmServing = this._isPlayerServingNow();

                this.player.x = serveRight ? 0.95 : -0.95;
                this.player.z = iAmServing ? 3.25 : 4.25;
                this.player.vx = 0;
                this.player.vz = 0;
                this.player.jumpY = 0;
                this.player.jumpVy = 0;

                if (this.online.active) {
                    const otherSlot = this.online.mySlot === 'host' ? 'guest' : 'host';
                    const other = this.actors[otherSlot];
                    if (other) {
                        other.x = serveRight ? -0.95 : 0.95;
                        other.z = iAmServing ? -4.25 : -3.25;
                        other.netX = other.x; other.netZ = other.z;
                        other.vx = 0; other.vz = 0;
                        other.facingY = 0;
                    }
                    const serverWorld = iAmServing
                        ? this._toWorld(this.player.x - 0.16, this.player.z - 0.50)
                        : this._toWorld((other ? other.x : 0) + 0.16, (other ? other.z : -3.25) + 0.45);
                    const sLocal = this._toLocal(serverWorld.x, serverWorld.z);
                    this.shuttle.pos = { x: sLocal.x, y: 1.05, z: sLocal.z };
                } else {
                    this.ai.x = serveRight ? -0.95 : 0.95;
                    this.ai.z = this.match.server === 'ai' ? -3.25 : -4.25;
                    this.ai.vx = 0; this.ai.vz = 0;
                    this.ai.consecutiveSmashes = 0;
                    this.ai.predictedForShotId = -1;
                    this.ai.missForShotId = -1;
                    this.shuttle.pos = this.match.server === 'player'
                        ? { x: this.player.x - 0.16, y: 1.05, z: this.player.z - 0.50 }
                        : { x: this.ai.x + 0.16, y: 1.05, z: this.ai.z + 0.45 };
                }
                if (iAmServing) {
                    this.player.aimX = serveRight ? -1.15 : 1.15;
                    this.player.aimZ = -3.8;
                }
                return;
            }

            // 2v2: Đặt cả 4 VĐV đúng ô trái/phải theo luật BWF (tọa độ chuẩn Canonical World)
            const srvTeam = this.match.servingTeam;
            const srvSlot = this.match.activeServerSlot;
            const sides = this.match.courtSides;
            const srvSide = sides[srvSlot] || 'right';
            const placeCanonical = (slotId) => {
                const isTeamA = slotId.startsWith('a');
                const side = sides[slotId] || 'right';
                const isRight = side === 'right';
                const isServer = slotId === srvSlot;
                const isReceiverTeam = (isTeamA && srvTeam === 'B') || (!isTeamA && srvTeam === 'A');
                const isReceiver = isReceiverTeam && side === srvSide;

                // Với Đội A (z > 0): ô phải x > 0. Với Đội B (z < 0): ô phải x < 0.
                const xMag = isServer ? 0.95 : (isReceiver ? 1.35 : 1.65);
                const x = isTeamA ? (isRight ? xMag : -xMag) : (isRight ? -xMag : xMag);
                let zMag = 4.35;
                if (isServer) zMag = 2.95;
                else if (isReceiver) zMag = 3.55;
                else if (isTeamA === (srvTeam === 'A')) zMag = 4.75; // đồng đội giao đứng lùi sau
                else zMag = 4.65; // đồng đội nhận đứng bọc lót sau
                return { x, z: isTeamA ? zMag : -zMag };
            };

            const mySlot = this._mySlotId();
            ['a1', 'a2', 'b1', 'b2'].forEach((sid) => {
                const canon = placeCanonical(sid);
                const loc = this._toLocal(canon.x, canon.z);
                if (sid === mySlot) {
                    this.player.x = loc.x;
                    this.player.z = loc.z;
                    this.player.vx = 0; this.player.vz = 0;
                    this.player.jumpY = 0; this.player.jumpVy = 0;
                } else if (this.actors[sid]) {
                    const act = this.actors[sid];
                    act.x = loc.x; act.z = loc.z;
                    act.netX = loc.x; act.netZ = loc.z;
                    act.vx = 0; act.vz = 0;
                    act.jumpY = 0; act.jumpVy = 0;
                    act.consecutiveSmashes = 0;
                    act.predictedForShotId = -1;
                    act.missForShotId = -1;
                    act.facingY = (act.team === this._myTeam()) ? Math.PI : 0;
                }
            });

            const srvCanon = placeCanonical(srvSlot);
            const srvLoc = this._toLocal(srvCanon.x, srvCanon.z);
            const srvIsNear = srvSlot.startsWith('a') !== this._isTeamBLocal();
            this.shuttle.pos = {
                x: srvLoc.x + (srvIsNear ? -0.14 : 0.14),
                y: 1.05,
                z: srvLoc.z + (srvIsNear ? -0.45 : 0.45)
            };

            if (this._isPlayerServingNow()) {
                const localServeRight = (this._getLocalServeScore() % 2 === 0);
                this.player.aimX = localServeRight ? -1.45 : 1.45;
                this.player.aimZ = -3.2;
            }
        },

        _rotateDoublesCourtOnPoint(winnerTeam) {
            if (!this._isDoubles()) {
                this.match.servingTeam = winnerTeam;
                this.match.activeServerSlot = this.online.active
                    ? (winnerTeam === 'A' ? 'host' : 'guest')
                    : (winnerTeam === 'A' ? 'player' : 'ai');
                return;
            }
            const sides = this.match.courtSides;
            if (winnerTeam === this.match.servingTeam) {
                // Đội giao cầu thắng -> người giao giữ nguyên, đổi vị trí trái/phải với đồng đội!
                const pair = winnerTeam === 'A' ? ['a1', 'a2'] : ['b1', 'b2'];
                const tmp = sides[pair[0]];
                sides[pair[0]] = sides[pair[1]];
                sides[pair[1]] = tmp;
            } else {
                // Đổi quyền giao cầu -> không đổi chỗ, người đứng ở ô chẵn (right) / lẻ (left) giao
                this.match.servingTeam = winnerTeam;
                const newTeamScore = winnerTeam === 'A'
                    ? (this._isTeamBLocal() ? this.match.aiScore : this.match.playerScore)
                    : (this._isTeamBLocal() ? this.match.playerScore : this.match.aiScore);
                const reqSide = (newTeamScore % 2 === 0) ? 'right' : 'left';
                const pair = winnerTeam === 'A' ? ['a1', 'a2'] : ['b1', 'b2'];
                this.match.activeServerSlot = sides[pair[0]] === reqSide ? pair[0] : pair[1];
            }
        },

        _slotDisplayLabel(slotId) {
            if (slotId === this._mySlotId()) return 'Bạn';
            if (this.actors[slotId]) return this.actors[slotId].label;
            return slotId === 'player' ? 'Bạn' : 'AI';
        },

        startMatch() {
            this._clearMatchTimers(true);
            this.online.active = false;
            if (SceneModule.lockerPreviewTarget !== null) {
                SceneModule.lockerPreviewTarget = null;
                SceneModule.applyCosmetics(this.data.cosmetics);
            }
            this.match.format = this.data.matchFormat || '1v1';
            this.match.playerScore = 0;
            this.match.aiScore = 0;
            this.match.server = 'player';
            this.match.servingTeam = 'A';
            this.match.activeServerSlot = this.match.format === '2v2' ? 'a1' : 'player';
            this.match.courtSides = { a1: 'right', a2: 'left', b1: 'right', b2: 'left' };
            this.match.deuceAnnounced = false;
            this.player.stamina = 1.0;
            this.player.focus = 1.0;
            this.ai.stamina = 1.0;
            this._setupMatchActors();
            this.resetPoint('player', false, true);
            this.openOverlay('playing');
            this._updateScoreHUD();
            const isDbl = this.match.format === '2v2';
            this.showFeedback(
                isDbl ? 'BẮT ĐẦU 2V2!' : 'BẮT ĐẦU!',
                isDbl ? 'Bạn + Đồng đội AI • Biên đôi 3.05m' : 'Di chuyển WASD • Chuột chọn điểm rơi',
                '#2bb084'
            );
        },

        resetPoint(server, silent = false, isMatchStart = false) {
            this.match.server = server;
            if (!this._isDoubles()) {
                if (this.online.active) {
                    this.match.servingTeam = server === 'host' ? 'A' : 'B';
                    this.match.activeServerSlot = server;
                } else {
                    this.match.servingTeam = server === 'player' ? 'A' : 'B';
                    this.match.activeServerSlot = server;
                }
            }
            this.match.phase = 'serving';
            this.match.rallyCount = 0;
            this.match.serveTimer = (this.online.active ? this.online.serveTimeLimit : this.data.serveTimeLimit) || 8;
            this.match.serveWarnTick = 0;
            this.match.serveFaultTriggered = false;
            this.match.aiServeWait = 1.25;

            this.player.stamina = Math.min(1.0, this.player.stamina + 0.30);
            this.player.focus = Math.min(1.0, this.player.focus + 0.25);
            this.ai.stamina = Math.min(1.0, this.ai.stamina + 0.20);
            Object.values(this.actors).forEach((act) => {
                act.stamina = Math.min(1.0, act.stamina + 0.22);
            });

            this.shuttle.inFlight = false;
            this.shuttle.isServeShot = false;
            this.shuttle.incomingSmash = false;
            this.shuttle.netClipped = false;
            this.shuttle.hitCooldown = 0;
            this.shuttle.lastHitter = null;
            this.shuttle.lastHitterTeam = null;
            this.shuttle.vel = { x: 0, y: 0, z: 0 };
            this._cachedLanding = null;
            SceneModule.resetShuttleTrail();

            this._placeActorsForServe(isMatchStart);
            if (!silent) this._updateScoreHUD();
        },

        showFeedback(main, sub = '', color = '#2bb084') {
            clearTimeout(this.feedbackTimer);
            const banner = this._dom['feedback-banner'];
            this._dom['feedback-main'].textContent = main;
            this._dom['feedback-main'].style.color = color;
            this._dom['feedback-sub'].textContent = sub;
            banner.classList.add('show');
            this.feedbackTimer = setTimeout(() => banner.classList.remove('show'), 1250);
        },

        // Đánh đôi: chỉ người đứng ô chéo với người giao mới được đỡ giao cầu
        _serveReceiverSlot() {
            const srv = this.match.activeServerSlot;
            const pair = this.match.servingTeam === 'A' ? ['b1', 'b2'] : ['a1', 'a2'];
            const sides = this.match.courtSides;
            return pair.find((id) => sides[id] === sides[srv]) || pair[0];
        },

        _mayReturnShuttle(slotId) {
            return !(this._isDoubles() && this.shuttle.isServeShot) || slotId === this._serveReceiverSlot();
        },

        _evaluateReachAndTiming() {
            const p = this.player;
            const s = this.shuttle;
            const myTeam = this._myTeam();
            if (!s.inFlight || s.lastHitterTeam === myTeam || s.hitCooldown > 0 || !this._mayReturnShuttle(this._mySlotId())) {
                return { canHit: false, state: 'wait' };
            }
            const dx = s.pos.x - p.x;
            const dz = s.pos.z - p.z;
            const forwardDist = -dz; // > 0 là phía trước mặt người chơi
            const lateralDist = Math.abs(dx);
            const horizDist = Math.hypot(dx, dz);
            const maxForward = s.pos.y < 1.15 ? 3.25 : 2.85;
            const reachOk = forwardDist >= -0.95 && forwardDist <= maxForward && lateralDist <= 2.35 && horizDist <= 3.30;
            const heightOk = s.pos.y >= 0.08 && s.pos.y <= 3.65 + p.jumpY;

            const isNearNet = p.z <= 2.65 && s.pos.z <= 2.25;
            const isSweetOverhead = s.pos.y >= 1.85 && s.pos.y <= 3.15 && forwardDist >= 0.15 && forwardDist <= 2.15;
            const isJumpWindow = s.pos.y > 2.30 && s.pos.y <= 3.65 && p.jumpY > 0.15;

            let state = 'good';
            let lmbLabel = 'LMB: Phông cao';
            let rmbLabel = 'RMB: Đánh ngang';
            if (s.incomingSmash && s.pos.z > 0.8) {
                state = 'defense';
                lmbLabel = 'LMB: Đỡ bung cao';
                rmbLabel = 'RMB: Chặn / Phản tạt';
            } else if (isJumpWindow) {
                state = 'jump';
                lmbLabel = 'LMB: JUMP SMASH!';
                rmbLabel = 'RMB: Cắt lưới';
            } else if (isSweetOverhead) {
                state = 'sweet';
                lmbLabel = 'LMB: Đập SMASH!';
                rmbLabel = 'RMB: Cắt sát lưới';
            } else if (isNearNet && s.pos.y >= 1.48) {
                state = 'sweet';
                lmbLabel = 'LMB: Vồ lưới (Kill)';
                rmbLabel = 'RMB: Gài sát lưới';
            } else if (isNearNet && s.pos.y < 1.48) {
                state = 'rescue';
                lmbLabel = 'LMB: Hất bung sâu';
                rmbLabel = 'RMB: Đẩy / Gài lưới';
            } else if (s.pos.y > 3.15) {
                state = 'too-high';
                lmbLabel = 'LMB: Phông / Đợi hạ';
                rmbLabel = 'RMB: Cắt nhẹ';
            } else if (s.pos.y < 0.72) {
                state = 'late';
                lmbLabel = 'LMB: Cứu bung cao';
                rmbLabel = 'RMB: Bỏ nhỏ sát lưới';
            }

            return {
                canHit: reachOk && heightOk && s.pos.z >= 0, // không với vợt qua lưới
                state,
                horizDist,
                isNearNet,
                isSweetOverhead,
                isJumpWindow,
                lmbLabel,
                rmbLabel
            };
        },

        playerSwing(button) {
            const p = this.player;
            const s = this.shuttle;

            // Giao cầu
            if (this._isPlayerServingNow()) {
                if (this.match.serveFaultTriggered) return;
                const isShort = button === 'rmb';
                const isDbl = this._isDoubles();
                const tx = p.aimX;
                const backServeZ = isDbl ? (-BWF.HALF_LENGTH + BWF.LONG_SERVICE_OFFSET + 0.25) : (-BWF.HALF_LENGTH + 0.35);
                const tz = isShort
                    ? Math.max(-BWF.SHORT_SERVICE - 0.85, Math.min(-BWF.SHORT_SERVICE - 0.12, p.aimZ))
                    : Math.max(backServeZ, Math.min(isDbl ? -4.45 : -4.65, p.aimZ));
                const startPos = { x: p.x - 0.14, y: 1.08, z: p.z - 0.45 };
                s.pos = startPos;
                s.vel = PhysicsModule.solveShotVelocity(startPos, tx, tz, isShort ? 0.88 : (isDbl ? 1.44 : 1.54), isShort ? 0.18 : 0.68);
                s.inFlight = true;
                s.isServeShot = true;
                s.lastHitter = this._mySlotId();
                s.lastHitterTeam = this._myTeam();
                s.shotId++;
                s.incomingSmash = false;
                s.netClipped = false;
                s.hitCooldown = 0.25;
                this.match.phase = 'rally';
                p.swingTimer = 0.24;
                p.swingKind = isShort ? 'serve_short' : 'clear';
                this.online.mySwingSeq++;
                AudioModule.playHit(p.swingKind, false);
                SceneModule.spawnImpactBurst(startPos.x, startPos.y, startPos.z, 0x2bb084, false);
                this._cachedLanding = PhysicsModule.predictLanding(s.pos, s.vel);
                this.showFeedback(isShort ? 'GIAO NGẮN' : 'GIAO CAO', 'Nhắm vòng vàng chọn góc', '#54bf98');
                if (this.online.active) {
                    this._publishOnlineShot(this.online.mySlot, startPos, s.vel, p.swingKind, false, true);
                    this._broadcastLocalState(true);
                }
                return;
            }

            if (this.match.phase !== 'rally') return;
            const info = this._evaluateReachAndTiming();
            if (!info.canHit) {
                p.swingTimer = 0.20;
                p.swingKind = button === 'rmb' ? 'drop' : 'clear';
                return;
            }

            let kind = 'clear';
            let targetX = p.aimX;
            let targetZ = p.aimZ;
            let flightTime = 1.44;
            let netMargin = 0.42;
            let isHeavy = false;
            let banner = 'PHÔNG CAO';
            let bannerCol = '#2bb084';

            if (button === 'lmb') {
                if (info.isJumpWindow) {
                    kind = 'jump_smash';
                    flightTime = 0.50;
                    netMargin = 0.18;
                    isHeavy = true;
                    banner = 'JUMP SMASH!';
                    bannerCol = '#e6b83c';
                    this.data.stats.totalSmashes++;
                    StorageModule.save(this.data);
                } else if (info.state === 'defense') {
                    kind = 'clear';
                    targetZ = Math.min(-4.7, targetZ);
                    flightTime = 1.48;
                    netMargin = 0.72;
                    banner = 'ĐỠ BUNG CAO';
                    bannerCol = '#58b7e0';
                } else if (info.isSweetOverhead) {
                    kind = 'smash';
                    flightTime = 0.54;
                    netMargin = 0.20;
                    isHeavy = true;
                    banner = 'SMASH!';
                    bannerCol = '#d9a429';
                    this.data.stats.totalSmashes++;
                    StorageModule.save(this.data);
                } else if (info.isNearNet && s.pos.y >= 1.48) {
                    kind = 'net_kill';
                    targetZ = Math.max(-3.6, Math.min(-1.8, targetZ));
                    flightTime = 0.52;
                    netMargin = 0.14;
                    isHeavy = true;
                    banner = 'VỒ LƯỚI!';
                    bannerCol = '#e08b3e';
                } else {
                    kind = 'clear';
                    targetZ = Math.min(-4.4, targetZ);
                    flightTime = 1.45;
                    netMargin = 0.78;
                    banner = info.state === 'rescue' ? 'HẤT BUNG SÂU' : 'PHÔNG CAO';
                }
            } else {
                if (info.state === 'defense') {
                    kind = 'defend_block';
                    targetZ = -1.65 - Math.random() * 0.7;
                    flightTime = 0.85;
                    netMargin = 0.20;
                    banner = 'CHẶN LƯỚI!';
                    bannerCol = '#58b7e0';
                } else if (info.isSweetOverhead || info.isJumpWindow) {
                    kind = 'slice_drop';
                    targetZ = Math.max(-2.35, Math.min(-1.25, targetZ));
                    flightTime = 0.86;
                    netMargin = 0.22;
                    banner = 'CẮT SÁT LƯỚI';
                    bannerCol = '#54bf98';
                } else if (info.isNearNet) {
                    kind = 'drop';
                    targetZ = -1.15 - Math.random() * 0.65;
                    flightTime = 0.82;
                    netMargin = 0.18;
                    banner = 'GÀI LƯỚI';
                    bannerCol = '#54bf98';
                } else {
                    kind = 'drive';
                    targetZ = Math.max(-5.2, Math.min(-2.8, targetZ));
                    flightTime = 0.76;
                    netMargin = 0.24;
                    banner = 'ĐÁNH NGANG';
                    bannerCol = '#6ab5d9';
                }
            }

            s.vel = PhysicsModule.solveShotVelocity(s.pos, targetX, targetZ, flightTime, netMargin);
            s.isServeShot = false;
            s.lastHitter = this._mySlotId();
            s.lastHitterTeam = this._myTeam();
            s.shotId++;
            s.incomingSmash = isHeavy;
            s.netClipped = false;
            s.hitCooldown = 0.24;
            this.match.rallyCount++;
            if (this.match.rallyCount > this.data.stats.bestRally) {
                this.data.stats.bestRally = this.match.rallyCount;
                StorageModule.save(this.data);
            }

            // Thưởng lại một chút Phản xạ (Focus) khi đánh chuẩn Điểm Ngọt
            if (!this.online.active && (info.state === 'sweet' || info.state === 'jump')) {
                p.focus = Math.min(1.0, p.focus + 0.12);
            }
            p.stamina = Math.max(0.05, p.stamina - (isHeavy ? 0.08 : 0.03));
            p.swingTimer = isHeavy ? 0.30 : 0.24;
            p.swingKind = kind;
            this.online.mySwingSeq++;
            this.ai.predictedForShotId = -1;
            Object.values(this.actors).forEach((act) => { act.predictedForShotId = -1; });
            this._cachedLanding = PhysicsModule.predictLanding(s.pos, s.vel);

            AudioModule.playHit(kind, isHeavy);
            SceneModule.spawnImpactBurst(s.pos.x, s.pos.y, s.pos.z, isHeavy ? 0xd4a122 : 0x2bb084, isHeavy);
            this._updateScoreHUD();
            this.showFeedback(banner, `Chuỗi cầu: ${this.match.rallyCount}`, bannerCol);
            if (this.online.active) {
                this._publishOnlineShot(this.online.mySlot, s.pos, s.vel, kind, isHeavy, false);
                this._broadcastLocalState(true);
            }
        },

        _awardPoint(winnerSide, reasonText) {
            // Ở chế độ Online, chỉ Host mới quyết định điểm số & luân phiên giao cầu để tránh cộng điểm kép
            if (this.online.active && !this.online.isHost) {
                this.shuttle.inFlight = false;
                return;
            }
            const winnerTeam = (winnerSide === 'player' || winnerSide === 'A') ? 'A' : 'B';
            if (this.online.active) {
                this._publishOnlinePoint(winnerTeam, reasonText);
                return;
            }

            if (this.match.phase === 'point_pause') return;
            this.match.phase = 'point_pause';
            this.match.pointPauseTimer = 1.45;
            this.shuttle.inFlight = false;
            this._setSlowMo(false);
            this.player.slowMoToggle = false;

            const playerWon = winnerTeam === 'A';
            if (playerWon) this.match.playerScore++;
            else this.match.aiScore++;

            const pS = this.match.playerScore;
            const aS = this.match.aiScore;
            const target = this.data.targetPoints || 21;
            const cap = target === 21 ? 30 : 15;
            const won = (pS >= target && pS - aS >= 2) || pS >= cap;
            const lost = (aS >= target && aS - pS >= 2) || aS >= cap;

            if (!this.match.deuceAnnounced && pS >= target - 1 && aS >= target - 1 && pS === aS) {
                this.match.deuceAnnounced = true;
                AudioModule.playDeuceChime();
            } else {
                AudioModule.playScore(playerWon);
            }

            this._rotateDoublesCourtOnPoint(winnerTeam);
            this.match.server = playerWon ? 'player' : 'ai';
            this._updateScoreHUD();
            const isDbl = this._isDoubles();
            this.showFeedback(
                playerWon ? (isDbl ? '+1 ĐIỂM ĐỘI BẠN' : '+1 ĐIỂM CHO BẠN') : (isDbl ? 'ĐỘI AI GHI ĐIỂM' : 'AI GHI ĐIỂM'),
                reasonText,
                playerWon ? '#2bb084' : '#d46060'
            );

            if (won || lost) {
                const sessionId = this._matchSessionId;
                const pendingInfo = {
                    sessionId,
                    won,
                    pS,
                    aS,
                    isDbl,
                    aiDifficulty: this.data.aiDifficulty,
                    ready: false
                };
                this._pendingMatchOver = pendingInfo;
                if (this.matchOverTimer !== null) {
                    clearTimeout(this.matchOverTimer);
                    this.matchOverTimer = null;
                }
                this.matchOverTimer = setTimeout(() => {
                    this.matchOverTimer = null;
                    if (this._matchSessionId !== sessionId || this._pendingMatchOver !== pendingInfo) return;
                    if (this.mode === 'playing') {
                        this._finalizeOfflineMatchOver(pendingInfo);
                    } else if (this.mode === 'paused') {
                        pendingInfo.ready = true;
                    }
                }, 1150);
            }
        },

        _updatePlaying(dtRaw) {
            const p = this.player;
            const a = this.ai;
            const s = this.shuttle;
            const isDbl = this._isDoubles();
            const isOnline = this.online.active;

            // Xử lý Làm chậm thời gian (tắt khi chơi Online để đồng bộ thời gian thực)
            if (isOnline && p.slowMoActive) {
                p.slowMoToggle = false;
                this._setSlowMo(false);
            }
            if (p.slowMoActive) {
                p.focus = Math.max(0, p.focus - dtRaw * 0.34);
                if (p.focus <= 0.01) {
                    p.slowMoToggle = false;
                    this._setSlowMo(false);
                }
            } else {
                p.focus = Math.min(1.0, p.focus + dtRaw * 0.14);
            }
            const targetScale = (!isOnline && p.slowMoActive) ? 0.28 : 1.0;
            this.match.timeScale += (targetScale - this.match.timeScale) * Math.min(1, dtRaw * 12);
            const dt = dtRaw * this.match.timeScale;

            // Đồng hồ giao cầu
            if (this.match.phase === 'serving') {
                const iAmServing = this._isPlayerServingNow();
                if (iAmServing) {
                    if (!this.match.serveFaultTriggered) {
                        this.match.serveTimer = Math.max(0, this.match.serveTimer - dtRaw);
                        if (this.match.serveTimer <= 3 && Math.ceil(this.match.serveTimer) !== this.match.serveWarnTick) {
                            this.match.serveWarnTick = Math.ceil(this.match.serveTimer);
                            if (this.match.serveWarnTick > 0) AudioModule.playServeTick(this.match.serveWarnTick <= 1);
                        }
                        if (this.match.serveTimer <= 0) {
                            this.match.serveFaultTriggered = true;
                            AudioModule.playFaultWhistle();
                            const loserTeam = this._myTeam();
                            const winTeam = loserTeam === 'A' ? 'B' : 'A';
                            if (!isOnline || this.online.isHost) {
                                this._awardPoint(winTeam, 'Lỗi quá giờ giao cầu!');
                            } else {
                                this.showFeedback('HẾT GIỜ GIAO CẦU!', 'Đang chờ chủ phòng xác nhận điểm...', '#d46060');
                            }
                        }
                    }
                } else if (!isOnline && !isDbl) {
                    this.match.aiServeWait -= dtRaw;
                    if (this.match.aiServeWait <= 0) {
                        const dec = AIModule.decideShot(this.data.aiDifficulty, a, s.pos, p, this.match.playerScore, this.match.aiScore, true, false, false, false);
                        s.pos = { x: a.x + 0.16, y: 1.12, z: a.z + 0.45 };
                        s.vel = PhysicsModule.solveShotVelocity(s.pos, dec.targetX, dec.targetZ, dec.flightTime, dec.netMargin);
                        s.inFlight = true;
                        s.isServeShot = true;
                        s.lastHitter = 'ai';
                        s.lastHitterTeam = 'B';
                        s.shotId++;
                        s.incomingSmash = false;
                        s.netClipped = false;
                        s.hitCooldown = 0.24;
                        a.swingKind = dec.kind || 'serve_short';
                        a.swingDur = 0.30;
                        a.swingTimer = 0.30;
                        a.lastTargetX = dec.targetX;
                        this.match.phase = 'rally';
                        this._cachedLanding = PhysicsModule.predictLanding(s.pos, s.vel);
                        AudioModule.playHit(dec.kind, false);
                    }
                } else if (!isOnline && isDbl) {
                    // Trong 2v2 Offline: nếu người giao là Bot AI thì tự giao cầu
                    const srvSlot = this.match.activeServerSlot;
                    const srvActor = this.actors[srvSlot];
                    if (srvActor && srvActor.isBot) {
                        this.match.aiServeWait -= dtRaw;
                        if (this.match.aiServeWait <= 0) {
                            this._executeBotServe(srvActor);
                        }
                    }
                } else if (isOnline && this.online.isHost) {
                    // Trong Online 1v1/2v2: Host điều khiển Bot AI tự giao cầu, đồng thời giám sát quá giờ của người chơi từ xa
                    const srvSlot = this.match.activeServerSlot;
                    const srvActor = isDbl ? this.actors[srvSlot] : null;
                    if (srvActor && srvActor.isBot) {
                        this.match.aiServeWait -= dtRaw;
                        if (this.match.aiServeWait <= 0) {
                            this._executeBotServe(srvActor);
                        }
                    } else if (!this.match.serveFaultTriggered) {
                        this.match.serveTimer -= dtRaw;
                        if (this.match.serveTimer <= -0.35) {
                            this.match.serveFaultTriggered = true;
                            this.match.serveTimer = 0;
                            AudioModule.playFaultWhistle();
                            const winTeam = this.match.servingTeam === 'A' ? 'B' : 'A';
                            this._awardPoint(winTeam, 'Lỗi quá giờ giao cầu!');
                        }
                    }
                }
            } else if (this.match.phase === 'point_pause' && !isOnline) {
                if (!this._pendingMatchOver) {
                    this.match.pointPauseTimer -= dtRaw;
                    if (this.match.pointPauseTimer <= 0 && this.mode === 'playing') {
                        this.resetPoint(this.match.server, false);
                    }
                }
            }

            // Di chuyển người chơi (khóa input bàn phím khi mở menu Cài đặt lúc Online)
            const acceptInput = this.mode === 'playing';
            const moveDt = (!isOnline && p.slowMoActive) ? dtRaw * 0.58 : dtRaw;
            const ax = acceptInput ? this._getMoveAxisX() : 0;
            const az = acceptInput ? this._getMoveAxisZ() : 0;
            const tiredMul = p.stamina < 0.22 ? 0.72 : (p.stamina < 0.42 ? 0.88 : 1.0);
            const maxSpd = 4.95 * tiredMul;
            if (ax !== 0 || az !== 0) {
                const len = Math.hypot(ax, az);
                p.vx += ((ax / len) * maxSpd - p.vx) * Math.min(1, moveDt * 13);
                p.vz += ((az / len) * maxSpd - p.vz) * Math.min(1, moveDt * 13);
                p.stamina = Math.max(0, p.stamina - moveDt * 0.065);
            } else {
                p.vx *= Math.exp(-moveDt * 11);
                p.vz *= Math.exp(-moveDt * 11);
                p.stamina = Math.min(1.0, p.stamina + moveDt * 0.22);
            }
            p.x = Math.max(-BWF.DOUBLES_HALF_W - 0.5, Math.min(BWF.DOUBLES_HALF_W + 0.5, p.x + p.vx * moveDt));
            p.z = Math.max(0.55, Math.min(BWF.HALF_LENGTH + 0.9, p.z + p.vz * moveDt));

            if (p.dashCooldown > 0) p.dashCooldown -= dtRaw;
            if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dtRaw);
            if (p.jumpY > 0 || p.jumpVy > 0) {
                p.jumpVy -= 11.8 * moveDt;
                p.jumpY += p.jumpVy * moveDt;
                if (p.jumpY <= 0) {
                    p.jumpY = 0;
                    p.jumpVy = 0;
                }
            }

            if (this._isPlayerServingNow()) {
                this.shuttle.pos = { x: p.x - 0.16, y: 1.05, z: p.z - 0.50 };
            }

            // Đồng bộ vị trí bản thân & cập nhật các VĐV phụ (2v2 Offline / Online)
            const prof = AIModule.getProfile(this.data.aiDifficulty);
            if (!isOnline && !isDbl) {
                // 1v1 Offline nguyên bản
                if (this.match.phase === 'rally') {
                    if (s.inFlight && s.lastHitter === 'player' && s.vel.z < 0) {
                        if (a.predictedForShotId !== s.shotId) {
                            a.predictedForShotId = s.shotId;
                            a.reactionTimer = Math.max(a.reactionTimer, prof.reactionDelay + (Math.random() * 0.08));
                            const pred = PhysicsModule.predictLanding(s.pos, s.vel);
                            const noiseX = (Math.random() * 2 - 1) * prof.predictionNoise;
                            const noiseZ = (Math.random() * 2 - 1) * prof.predictionNoise;
                            a.targetX = Math.max(-BWF.DOUBLES_HALF_W, Math.min(BWF.DOUBLES_HALF_W, pred.x + noiseX));
                            a.targetZ = Math.max(-BWF.HALF_LENGTH + 0.25, Math.min(-0.65, pred.z + noiseZ));
                        }
                    } else {
                        a.targetX = a.x * (1 - prof.recoveryBias);
                        a.targetZ = -3.75;
                    }

                    if (a.reactionTimer > 0) {
                        a.reactionTimer = Math.max(0, a.reactionTimer - dt);
                        a.vx *= Math.exp(-dt * 9);
                        a.vz *= Math.exp(-dt * 9);
                    } else {
                        const dx = a.targetX - a.x;
                        const dz = a.targetZ - a.z;
                        const d = Math.hypot(dx, dz);
                        const fatigueMul = a.stamina < 0.22 ? 0.68 : (a.stamina < 0.38 ? 0.78 : 1.0);
                        const aiSpd = prof.maxSpeed * fatigueMul;
                        if (d > 0.14) {
                            const desVx = (dx / d) * aiSpd;
                            const desVz = (dz / d) * aiSpd;
                            a.vx += (desVx - a.vx) * Math.min(1, dt * prof.accel);
                            a.vz += (desVz - a.vz) * Math.min(1, dt * prof.accel);
                            a.stamina = Math.max(0.08, a.stamina - dt * 0.060);
                        } else {
                            a.vx *= Math.exp(-dt * 10);
                            a.vz *= Math.exp(-dt * 10);
                            a.stamina = Math.min(1.0, a.stamina + dt * 0.09);
                        }
                    }
                    a.x = Math.max(-BWF.DOUBLES_HALF_W - 0.3, Math.min(BWF.DOUBLES_HALF_W + 0.3, a.x + a.vx * dt));
                    a.z = Math.max(-BWF.HALF_LENGTH - 0.4, Math.min(-0.62, a.z + a.vz * dt));
                    a.facingY = Math.atan2(s.pos.x - a.x, Math.max(0.2, s.pos.z - a.z));

                    if (
                        s.inFlight &&
                        s.lastHitter === 'player' &&
                        s.hitCooldown <= 0 &&
                        s.pos.z <= -0.18 &&
                        s.pos.y >= 0.18 &&
                        s.pos.y <= prof.maxInterceptY &&
                        a.missForShotId !== s.shotId
                    ) {
                        const dist = Math.hypot(s.pos.x - a.x, s.pos.z - a.z);
                        const effReach = prof.reachRadius * (s.incomingSmash ? prof.smashReachScale : 1.0) * (a.stamina < 0.38 ? 0.88 : 1.0);
                        if (dist <= effReach && a.reactionTimer <= 0.04) {
                            const stretched = dist > effReach * 0.68;
                            const wasIncomingSmash = s.incomingSmash;
                            const smashMissProb = prof.smashMissChance + (stretched ? 0.15 : 0) + (a.stamina < 0.35 ? 0.08 : 0);
                            const stretchedWhiff = this.data.aiDifficulty === 'easy' ? 0.24 : (this.data.aiDifficulty === 'medium' ? 0.12 : 0.05);
                            const fastShotWhiff = !s.isServeShot && stretched && Math.hypot(s.vel.x, s.vel.z) > 10.5 && Math.random() < stretchedWhiff;

                            if ((wasIncomingSmash && Math.random() < smashMissProb) || fastShotWhiff) {
                                a.missForShotId = s.shotId;
                                a.swingKind = 'miss';
                                a.swingDur = 0.28;
                                a.swingTimer = 0.28;
                                a.reactionTimer = prof.hitRecovery + 0.18;
                                a.stamina = Math.max(0.08, a.stamina - 0.09);
                            } else {
                                const dec = AIModule.decideShot(
                                    this.data.aiDifficulty, a, s.pos, p,
                                    this.match.playerScore, this.match.aiScore,
                                    false, wasIncomingSmash, stretched, false
                                );
                                s.vel = PhysicsModule.solveShotVelocity(s.pos, dec.targetX, dec.targetZ, dec.flightTime, dec.netMargin);
                                s.isServeShot = false;
                                s.lastHitter = 'ai';
                                s.lastHitterTeam = 'B';
                                s.shotId++;
                                s.incomingSmash = dec.kind === 'smash' || dec.kind === 'net_kill';
                                s.netClipped = false;
                                s.hitCooldown = 0.24;
                                a.lastTargetX = dec.targetX;
                                a.swingKind = dec.kind || 'clear';
                                a.swingDur = s.incomingSmash ? 0.54 : 0.30;
                                a.swingTimer = a.swingDur;
                                a.reactionTimer = prof.hitRecovery + (stretched ? 0.16 : 0);
                                a.stamina = Math.max(0.08, a.stamina - (stretched ? 0.13 : 0.065));
                                if (s.incomingSmash) {
                                    a.consecutiveSmashes++;
                                    a.jumpVy = 3.2;
                                } else {
                                    a.consecutiveSmashes = 0;
                                }
                                this.match.rallyCount++;
                                if (this.match.rallyCount > this.data.stats.bestRally) {
                                    this.data.stats.bestRally = this.match.rallyCount;
                                    StorageModule.save(this.data);
                                }
                                this._cachedLanding = PhysicsModule.predictLanding(s.pos, s.vel);
                                AudioModule.playHit(dec.kind, s.incomingSmash);
                                SceneModule.spawnImpactBurst(s.pos.x, s.pos.y, s.pos.z, s.incomingSmash ? 0xd47b35 : 0xc2ccd6, s.incomingSmash);
                                this._updateScoreHUD();
                                if (dec.kind === 'smash') this.showFeedback('CẢNH BÁO SMASH!', 'Giữ Shift làm chậm để phản công', '#e08b3e');
                            }
                        }
                    }
                }
                if (a.swingTimer > 0) a.swingTimer = Math.max(0, a.swingTimer - dt);
                if (a.jumpY > 0 || a.jumpVy > 0) {
                    a.jumpVy -= 11.5 * dt;
                    a.jumpY += a.jumpVy * dt;
                    if (a.jumpY <= 0) { a.jumpY = 0; a.jumpVy = 0; }
                }
            } else {
                // 2v2 Offline hoặc Online 1v1/2v2: nội suy người thật từ xa & điều khiển Bot AI (Offline hoặc Host)
                this._updateExtraActors(dt, dtRaw, prof);
                if (isOnline) {
                    this._broadcastLocalState(false);
                    if (this.online.isHost && this.online.format === '2v2') {
                        this._broadcastBotStates(false);
                    }
                }
            }

            // Vật lý cầu bay
            if (s.hitCooldown > 0) s.hitCooldown = Math.max(0, s.hitCooldown - dt);
            if (s.inFlight) {
                let remaining = dt;
                const sideLimit = isDbl ? (BWF.DOUBLES_HALF_W + 0.04) : (BWF.SINGLES_HALF_W + 0.04);
                const backServeLimit = isDbl ? (BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET + 0.04) : (BWF.HALF_LENGTH + 0.04);
                while (remaining > 0) {
                    const step = Math.min(PhysicsModule.FIXED_STEP, remaining);
                    const prevZ = s.pos.z;
                    PhysicsModule.stepShuttle(s.pos, s.vel, step);

                    // Kiểm tra va chạm lưới z = 0
                    if (prevZ * s.pos.z <= 0 && Math.abs(s.pos.x) <= BWF.DOUBLES_HALF_W + 0.08) {
                        const netH = PhysicsModule.getNetHeightAt(s.pos.x);
                        if (s.pos.y < netH + 0.03) {
                            if (Math.abs(s.pos.x) >= BWF.DOUBLES_HALF_W - 0.06) {
                                AudioModule.playPostHit();
                            } else if (s.pos.y >= netH - 0.055 && !s.netClipped) {
                                s.netClipped = true;
                                s.vel.z *= 0.56;
                                s.vel.y = Math.max(0.25, s.vel.y * 0.4);
                                SceneModule.triggerNetRipple(s.pos.x, netH, 0.9);
                                AudioModule.playNetTape();
                            } else if (s.pos.y < netH - 0.055) {
                                s.vel.z *= -0.18;
                                s.vel.x *= 0.35;
                                s.vel.y = -1.2;
                                s.pos.z = prevZ;
                                SceneModule.triggerNetRipple(s.pos.x, s.pos.y, 1.3);
                                AudioModule.playNetHit();
                                const hitterTeam = s.lastHitterTeam || (s.lastHitter === 'player' ? 'A' : 'B');
                                this._awardPoint(hitterTeam === 'A' ? 'B' : 'A', 'Cầu chạm lưới!');
                                break;
                            }
                        }
                    }

                    // Kiểm tra chạm mặt sân
                    if (s.pos.y <= 0.025) {
                        s.pos.y = 0.025;
                        AudioModule.playFloorBounce();
                        const landedOnNearSide = s.pos.z >= 0;
                        const hitterTeam = s.lastHitterTeam || (s.lastHitter === 'player' ? 'A' : 'B');
                        const inX = Math.abs(s.pos.x) <= sideLimit;
                        const inZ = Math.abs(s.pos.z) <= (BWF.HALF_LENGTH + 0.04);
                        let isIn = inX && inZ;
                        let faultMsg = '';

                        if (s.isServeShot && isIn) {
                            const shortOk = Math.abs(s.pos.z) >= BWF.SHORT_SERVICE - 0.04;
                            const longOk = Math.abs(s.pos.z) <= backServeLimit;
                            const srvScore = hitterTeam === 'A'
                                ? (this._isTeamBLocal() ? this.match.aiScore : this.match.playerScore)
                                : (this._isTeamBLocal() ? this.match.playerScore : this.match.aiScore);
                            const serveRight = (srvScore % 2 === 0);
                            const canonPos = this._toWorld(s.pos.x, s.pos.z);
                            const diagOk = hitterTeam === 'A'
                                ? (serveRight ? canonPos.x <= 0.08 : canonPos.x >= -0.08)
                                : (serveRight ? canonPos.x >= -0.08 : canonPos.x <= 0.08);
                            if (!shortOk || !longOk || !diagOk) {
                                isIn = false;
                                faultMsg = !shortOk
                                    ? 'Giao cầu chưa qua vạch ngắn!'
                                    : (!longOk ? 'Giao đôi quá vạch dài!' : 'Giao cầu sai ô chéo!');
                            }
                        }

                        if (!isIn) {
                            this._awardPoint(hitterTeam === 'A' ? 'B' : 'A', faultMsg || 'Cầu ngoài sân!');
                        } else {
                            const landedTeam = this._isTeamBLocal()
                                ? (landedOnNearSide ? 'B' : 'A')
                                : (landedOnNearSide ? 'A' : 'B');
                            const winTeam = landedTeam === 'A' ? 'B' : 'A';
                            this._awardPoint(winTeam, landedOnNearSide ? 'Cầu rơi trong sân!' : 'Điểm tuyệt đẹp!');
                        }
                        break;
                    }
                    remaining -= step;
                }
            }
        },

        _executeBotServe(actor) {
            const isDbl = this._isDoubles();
            const s = this.shuttle;
            const isTeamA = actor.team === 'A';
            const teamScore = isTeamA ? this.match.playerScore : this.match.aiScore;
            const serveRight = (teamScore % 2 === 0);
            const sideHalfW = isDbl ? BWF.DOUBLES_HALF_W : BWF.SINGLES_HALF_W;
            const serveBackZ = isDbl ? (BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET) : BWF.HALF_LENGTH;
            const shortServe = Math.random() < (isDbl ? 0.72 : 0.45);
            const xMag = 0.40 + Math.random() * (sideHalfW - 0.85);
            // Giao chéo theo chuẩn BWF: Đội A (z > 0) chẵn -> sang x < 0, z < 0; Đội B (z < 0) chẵn -> sang x > 0, z > 0
            const tx = isTeamA ? (serveRight ? -xMag : xMag) : (serveRight ? xMag : -xMag);
            const zMag = shortServe
                ? (BWF.SHORT_SERVICE + 0.30 + Math.random() * 0.45)
                : (serveBackZ - (isDbl ? 0.65 : 1.25) + Math.random() * 0.35);
            const tz = isTeamA ? -zMag : zMag;
            const kind = shortServe ? 'serve_short' : 'serve_high';
            const flightTime = shortServe ? 0.88 : 1.48;
            const netMargin = shortServe ? 0.16 : 0.62;
            const startPos = { x: actor.x + (isTeamA ? -0.14 : 0.14), y: 1.12, z: actor.z + (isTeamA ? -0.45 : 0.45) };

            s.pos = startPos;
            s.vel = PhysicsModule.solveShotVelocity(startPos, tx, tz, flightTime, netMargin);
            s.inFlight = true;
            s.isServeShot = true;
            s.lastHitter = actor.slotId;
            s.lastHitterTeam = actor.team;
            s.shotId++;
            s.incomingSmash = false;
            s.netClipped = false;
            s.hitCooldown = 0.24;
            actor.swingTimer = 0.28;
            actor.swingKind = kind;
            actor.lastTargetX = tx;
            actor.lastSwingSeq = (actor.lastSwingSeq || 0) + 1;
            this.match.phase = 'rally';
            this._cachedLanding = PhysicsModule.predictLanding(s.pos, s.vel);
            AudioModule.playHit(kind, false);
            if (this.online.active && this.online.isHost) {
                this._publishOnlineShot(actor.slotId, startPos, s.vel, kind, false, true);
                this._broadcastBotStates(true);
            }
        },

        _updateExtraActors(dt, dtRaw, prof) {
            const s = this.shuttle;
            const isOnline = this.online.active;
            const canSimBots = !isOnline || this.online.isHost;
            const botList = Object.values(this.actors).filter((act) => act.isBot);
            const remoteList = Object.values(this.actors).filter((act) => !act.isBot);

            // Nội suy mượt cho các người chơi thật từ xa (Firebase snapshot)
            remoteList.forEach((act) => {
                act.netX += act.netVx * dtRaw * 0.45;
                act.netZ += act.netVz * dtRaw * 0.45;
                const lerpK = Math.min(1, dtRaw * 12);
                act.x += (act.netX - act.x) * lerpK;
                act.z += (act.netZ - act.z) * lerpK;
                act.vx = act.netVx;
                act.vz = act.netVz;
                act.jumpY += (act.netJumpY - act.jumpY) * lerpK;
                if (act.swingTimer > 0) act.swingTimer = Math.max(0, act.swingTimer - dtRaw);
                act.facingY = Math.atan2(s.pos.x - act.x, act.team === this._myTeam() ? Math.min(-0.2, s.pos.z - act.z) : Math.max(0.2, s.pos.z - act.z));
            });

            if (!canSimBots || botList.length === 0) return;

            // Tính điểm rơi dự kiến khi cầu đang bay
            const pred = s.inFlight ? PhysicsModule.predictLanding(s.pos, s.vel) : null;
            const headingToA = s.inFlight && s.lastHitterTeam !== 'A' && s.vel.z > 0;
            const headingToB = s.inFlight && s.lastHitterTeam !== 'B' && s.vel.z < 0;

            // Phân công ai đón cầu / ai bọc lót cho từng đội
            let primaryA = null;
            if (headingToA && pred) {
                const a2 = this.actors.a2;
                if (a2 && a2.isBot) {
                    const dPlayer = Math.hypot(this.player.x - pred.x, this.player.z - pred.z);
                    const dMate = Math.hypot(a2.x - pred.x, a2.z - pred.z);
                    // Ưu tiên để người chơi thật đánh những quả gần họ; đồng đội AI chủ động đỡ các quả xa/chéo góc
                    if (dPlayer > 1.95 && dMate < dPlayer - 0.35) {
                        primaryA = 'a2';
                    } else if (dPlayer > 2.95) {
                        primaryA = 'a2';
                    }
                }
            }

            const teamBHumans = remoteList.filter((r) => r.team === 'B');
            let primaryB = null;
            if (headingToB && pred) {
                const teamBBots = botList.filter((b) => b.team === 'B');
                let bestBot = null;
                let bestDist = Infinity;
                teamBBots.forEach((b) => {
                    const d = Math.hypot(b.x - pred.x, b.z - pred.z);
                    if (d < bestDist) {
                        bestDist = d;
                        bestBot = b;
                    }
                });
                if (bestBot) {
                    if (teamBHumans.length > 0) {
                        let dHumanB = Infinity;
                        teamBHumans.forEach((h) => {
                            const dh = Math.hypot(h.x - pred.x, h.z - pred.z);
                            if (dh < dHumanB) dHumanB = dh;
                        });
                        // Nhường cầu gần cho đồng đội người thật ở Đội B; Bot chủ động đỡ quả xa/chéo góc
                        if ((dHumanB > 1.95 && bestDist < dHumanB - 0.35) || dHumanB > 2.95) {
                            primaryB = bestBot.slotId;
                        }
                    } else {
                        primaryB = bestBot.slotId;
                    }
                }
            }

            // Quả giao cầu đôi: phân công đúng người đỡ
            if (s.inFlight && s.isServeShot && this._isDoubles()) {
                const receiver = this._serveReceiverSlot();
                if (headingToA) primaryA = receiver;
                if (headingToB) primaryB = receiver;
            }

            botList.forEach((act) => {
                const isTeamA = act.team === 'A';
                const isPrimary = isTeamA ? (primaryA === act.slotId) : (primaryB === act.slotId);
                const myDiff = isTeamA && this.data.aiDifficulty === 'easy' ? 'medium' : this.data.aiDifficulty;
                const aProf = AIModule.getProfile(myDiff);

                if (this.match.phase === 'rally') {
                    if (isPrimary && pred) {
                        if (act.predictedForShotId !== s.shotId) {
                            act.predictedForShotId = s.shotId;
                            act.reactionTimer = Math.max(act.reactionTimer, aProf.reactionDelay * (isTeamA ? 0.78 : 1.0) + Math.random() * 0.06);
                            const nX = (Math.random() * 2 - 1) * aProf.predictionNoise * (isTeamA ? 0.65 : 1.0);
                            const nZ = (Math.random() * 2 - 1) * aProf.predictionNoise * (isTeamA ? 0.65 : 1.0);
                            act.targetX = Math.max(-BWF.DOUBLES_HALF_W, Math.min(BWF.DOUBLES_HALF_W, pred.x + nX));
                            act.targetZ = isTeamA
                                ? Math.max(0.75, Math.min(BWF.HALF_LENGTH - 0.25, pred.z + nZ))
                                : Math.max(-BWF.HALF_LENGTH + 0.25, Math.min(-0.75, pred.z + nZ));
                        }
                    } else if (isTeamA) {
                        // Đội hình phối hợp với người chơi: công trước-sau, thủ dàn ngang
                        if (this.player.z < 2.85) {
                            act.targetX = this.player.x * -0.45;
                            act.targetZ = 4.55;
                        } else if (this.player.z > 4.25) {
                            act.targetX = this.player.x * -0.35;
                            act.targetZ = 2.40;
                        } else {
                            act.targetX = this.player.x >= 0 ? -1.48 : 1.48;
                            act.targetZ = 3.55;
                        }
                    } else {
                        // Đội hình bọc lót của Đội B (phối hợp với đồng đội người thật hoặc cặp Bot B1/B2)
                        const partner = botList.find((b) => b.team === 'B' && b.slotId !== act.slotId) ||
                            Object.values(this.actors).find((b) => b.team === 'B' && b.slotId !== act.slotId);
                        const hasHumanPartner = !!(partner && !partner.isBot);
                        if ((primaryB || hasHumanPartner) && partner && partner.z > -2.85) {
                            act.targetX = -partner.x * 0.45;
                            act.targetZ = -4.55;
                        } else if ((primaryB || hasHumanPartner) && partner && partner.z < -4.25) {
                            act.targetX = -partner.x * 0.35;
                            act.targetZ = -2.45;
                        } else if (hasHumanPartner && partner) {
                            act.targetX = partner.x >= 0 ? -1.48 : 1.48;
                            act.targetZ = -3.55;
                        } else {
                            act.targetX = act.slotId === 'b1' ? -1.42 : 1.42;
                            act.targetZ = -3.65;
                        }
                    }

                    if (act.reactionTimer > 0) {
                        act.reactionTimer = Math.max(0, act.reactionTimer - dt);
                        act.vx *= Math.exp(-dt * 9);
                        act.vz *= Math.exp(-dt * 9);
                    } else {
                        const dx = act.targetX - act.x;
                        const dz = act.targetZ - act.z;
                        const d = Math.hypot(dx, dz);
                        const fatigueMul = act.stamina < 0.22 ? 0.68 : (act.stamina < 0.38 ? 0.78 : 1.0);
                        const spd = aProf.maxSpeed * (isTeamA ? 1.06 : 1.0) * fatigueMul;
                        if (d > 0.14) {
                            act.vx += ((dx / d) * spd - act.vx) * Math.min(1, dt * aProf.accel);
                            act.vz += ((dz / d) * spd - act.vz) * Math.min(1, dt * aProf.accel);
                            act.stamina = Math.max(0.08, act.stamina - dt * 0.045);
                        } else {
                            act.vx *= Math.exp(-dt * 10);
                            act.vz *= Math.exp(-dt * 10);
                            act.stamina = Math.min(1.0, act.stamina + dt * 0.10);
                        }
                    }

                    act.x = Math.max(-BWF.DOUBLES_HALF_W - 0.25, Math.min(BWF.DOUBLES_HALF_W + 0.25, act.x + act.vx * dt));
                    act.z = isTeamA
                        ? Math.max(0.65, Math.min(BWF.HALF_LENGTH + 0.35, act.z + act.vz * dt))
                        : Math.max(-BWF.HALF_LENGTH - 0.35, Math.min(-0.65, act.z + act.vz * dt));
                    act.facingY = Math.atan2(s.pos.x - act.x, isTeamA ? Math.min(-0.2, s.pos.z - act.z) : Math.max(0.2, s.pos.z - act.z));

                    // Kiểm tra đón cầu
                    const onMySide = isTeamA ? (s.pos.z >= 0.18) : (s.pos.z <= -0.18);
                    const canHitTeam = s.inFlight && s.lastHitterTeam !== act.team && s.hitCooldown <= 0 && onMySide
                        && this._mayReturnShuttle(act.slotId);
                    if (
                        canHitTeam &&
                        s.pos.y >= 0.18 &&
                        s.pos.y <= aProf.maxInterceptY &&
                        act.missForShotId !== s.shotId
                    ) {
                        const dist = Math.hypot(s.pos.x - act.x, s.pos.z - act.z);
                        let minHumanMateDist = Infinity;
                        if (isTeamA) {
                            minHumanMateDist = Math.hypot(s.pos.x - this.player.x, s.pos.z - this.player.z);
                        } else if (teamBHumans.length > 0) {
                            teamBHumans.forEach((h) => {
                                const dh = Math.hypot(s.pos.x - h.x, s.pos.z - h.z);
                                if (dh < minHumanMateDist) minHumanMateDist = dh;
                            });
                        }
                        // Không cướp quả sát ngay trước mặt đồng đội người thật (cả Đội A lẫn Đội B)!
                        const respectPlayerSpace = s.isServeShot || minHumanMateDist > 1.75 || s.pos.y < 0.72;
                        const effReach = aProf.reachRadius * (isTeamA ? 1.08 : 1.0) * (s.incomingSmash ? aProf.smashReachScale : 1.0);
                        if (respectPlayerSpace && dist <= effReach && act.reactionTimer <= 0.04) {
                            const stretched = dist > effReach * 0.68;
                            const wasIncomingSmash = s.incomingSmash;
                            const smashMissProb = aProf.smashMissChance * (isTeamA ? 0.65 : 1.0) + (stretched ? 0.14 : 0);
                            if (wasIncomingSmash && Math.random() < smashMissProb) {
                                act.missForShotId = s.shotId;
                                act.swingTimer = 0.26;
                                act.swingKind = 'miss';
                                act.lastSwingSeq = (act.lastSwingSeq || 0) + 1;
                                act.reactionTimer = aProf.hitRecovery + 0.18;
                                if (isOnline && this.online.isHost) {
                                    this._broadcastBotStates(true);
                                }
                            } else {
                                // Chuyển tọa độ sang hướng chuẩn AI (đứng -z đánh sang +z)
                                const orientedShuttle = { x: isTeamA ? -s.pos.x : s.pos.x, y: s.pos.y, z: isTeamA ? -s.pos.z : s.pos.z };
                                const orientedTarget = { x: isTeamA ? 0 : this.player.x, z: isTeamA ? 3.8 : this.player.z };
                                const ownScore = isTeamA ? this.match.playerScore : this.match.aiScore;
                                const oppScore = isTeamA ? this.match.aiScore : this.match.playerScore;
                                const dec = AIModule.decideShot(
                                    myDiff, act, orientedShuttle, orientedTarget,
                                    oppScore, ownScore, false, wasIncomingSmash, stretched, true
                                );
                                const tx = isTeamA ? -dec.targetX : dec.targetX;
                                const tz = isTeamA ? -dec.targetZ : dec.targetZ;
                                s.vel = PhysicsModule.solveShotVelocity(s.pos, tx, tz, dec.flightTime, dec.netMargin);
                                s.isServeShot = false;
                                s.lastHitter = act.slotId;
                                s.lastHitterTeam = act.team;
                                s.shotId++;
                                s.incomingSmash = dec.kind === 'smash' || dec.kind === 'net_kill';
                                s.netClipped = false;
                                s.hitCooldown = 0.24;
                                act.lastTargetX = tx;
                                act.swingTimer = s.incomingSmash ? 0.36 : 0.26;
                                act.swingKind = dec.kind || 'clear';
                                act.lastSwingSeq = (act.lastSwingSeq || 0) + 1;
                                act.reactionTimer = aProf.hitRecovery + (stretched ? 0.14 : 0);
                                act.stamina = Math.max(0.08, act.stamina - (stretched ? 0.12 : 0.06));
                                if (s.incomingSmash) {
                                    act.consecutiveSmashes++;
                                    act.jumpVy = 3.1;
                                } else {
                                    act.consecutiveSmashes = 0;
                                }
                                this.match.rallyCount++;
                                this._cachedLanding = PhysicsModule.predictLanding(s.pos, s.vel);
                                AudioModule.playHit(dec.kind, s.incomingSmash);
                                SceneModule.spawnImpactBurst(s.pos.x, s.pos.y, s.pos.z, isTeamA ? 0x2bb084 : (s.incomingSmash ? 0xd47b35 : 0xc2ccd6), s.incomingSmash);
                                this._updateScoreHUD();
                                if (isTeamA) {
                                    this.showFeedback(`${act.label.toUpperCase()} CỨU CẦU!`, `Chuỗi cầu: ${this.match.rallyCount}`, '#54bf98');
                                } else if (dec.kind === 'smash') {
                                    this.showFeedback('CẢNH BÁO SMASH!', isOnline ? 'Đối thủ đập cầu!' : 'Giữ Shift làm chậm để đỡ', '#e08b3e');
                                }
                                if (isOnline && this.online.isHost) {
                                    this._publishOnlineShot(act.slotId, s.pos, s.vel, dec.kind, s.incomingSmash, false);
                                    this._broadcastBotStates(true);
                                }
                            }
                        }
                    }
                }

                if (act.swingTimer > 0) act.swingTimer = Math.max(0, act.swingTimer - dt);
                if (act.jumpY > 0 || act.jumpVy > 0) {
                    act.jumpVy -= 11.5 * dt;
                    act.jumpY += act.jumpVy * dt;
                    if (act.jumpY <= 0) { act.jumpY = 0; act.jumpVy = 0; }
                }
            });
        },

        _updateHUDAndWorldUI(dtRaw) {
            const p = this.player;
            const s = this.shuttle;

            // Cập nhật hiển thị mặt sân
            const isDbl = this._isDoubles();
            const myTeam = this._myTeam();
            const iAmServing = this._isPlayerServingNow();
            if (SceneModule.aimRingGroup) {
                const showAim = (this.mode === 'playing' || (this.mode === 'paused' && this.online.active))
                    && (this.match.phase === 'rally' || iAmServing);
                SceneModule.aimRingGroup.visible = showAim;
                if (showAim) {
                    SceneModule.aimRingGroup.position.set(p.aimX, 0.014, p.aimZ);
                    const pulse = 1 + Math.sin(performance.now() * 0.007) * 0.07;
                    SceneModule.aimRingGroup.scale.set(pulse, pulse, 1);
                }
            }
            if (SceneModule.landingRingGroup) {
                const incomingToMySide = s.inFlight && s.lastHitterTeam !== myTeam && this._cachedLanding;
                const showLand = (this.mode === 'playing' || (this.mode === 'paused' && this.online.active)) && incomingToMySide;
                SceneModule.landingRingGroup.visible = !!showLand;
                if (showLand) {
                    SceneModule.landingRingGroup.position.set(this._cachedLanding.x, 0.013, this._cachedLanding.z);
                }
            }
            if (SceneModule.serviceOriginMesh && SceneModule.serviceTargetMesh) {
                const showServe = (this.mode === 'playing' || (this.mode === 'paused' && this.online.active)) && this.match.phase === 'serving';
                SceneModule.serviceOriginMesh.visible = showServe;
                SceneModule.serviceTargetMesh.visible = showServe;
                if (showServe) {
                    SceneModule.updateServiceZoneSize(isDbl);
                    const srvNear = this.match.servingTeam === myTeam;
                    const srvScore = this._getServingTeamScoreCanonical();
                    const right = (srvScore % 2 === 0);
                    const boxLen = (isDbl ? (BWF.HALF_LENGTH - BWF.LONG_SERVICE_OFFSET) : BWF.HALF_LENGTH) - BWF.SHORT_SERVICE;
                    const zMid = BWF.SHORT_SERVICE + boxLen * 0.5;
                    const xOff = (isDbl ? BWF.DOUBLES_HALF_W : BWF.SINGLES_HALF_W) * 0.5;
                    SceneModule.serviceOriginMesh.position.set(srvNear ? (right ? xOff : -xOff) : (right ? -xOff : xOff), 0.011, srvNear ? zMid : -zMid);
                    SceneModule.serviceTargetMesh.position.set(srvNear ? (right ? -xOff : xOff) : (right ? xOff : -xOff), 0.011, srvNear ? -zMid : zMid);
                }
            }

            if (this.mode !== 'playing' && !(this.mode === 'paused' && this.online.active)) return;

            // Thanh thể lực & phản xạ
            const stamPct = Math.round(p.stamina * 100);
            this._dom['stamina-fill'].style.width = stamPct + '%';
            this._dom['stamina-fill'].style.background = stamPct < 24
                ? 'linear-gradient(90deg, #9e2d2d, #d46060)'
                : (stamPct < 45 ? 'linear-gradient(90deg, #a66e14, #d4a122)' : 'linear-gradient(90deg, #0b7a56, #2bb084)');
            this._dom['stamina-wrap'].classList.toggle('tired', stamPct < 45 && stamPct >= 24);
            this._dom['stamina-wrap'].classList.toggle('exhausted', stamPct < 24);
            this._dom['stamina-label'].textContent = stamPct < 24 ? 'HỤT HƠI!' : 'THỂ LỰC';
            this._dom['focus-fill'].style.width = this.online.active ? '0%' : (Math.round(p.focus * 100) + '%');

            // Đồng hồ phát cầu
            const sh = this._dom['serve-hint'];
            if (iAmServing) {
                const limit = (this.online.active ? this.online.serveTimeLimit : this.data.serveTimeLimit) || 8;
                const ratio = this.match.serveTimer / limit;
                sh.classList.add('visible');
                sh.classList.toggle('warning', this.match.serveTimer <= 3 && this.match.serveTimer > 1.5);
                sh.classList.toggle('urgent', this.match.serveTimer <= 1.5);
                this._dom['serve-timer-badge'].textContent = this.match.serveTimer.toFixed(1) + 's';
                this._dom['serve-timer-fill'].style.width = Math.max(0, ratio * 100) + '%';
                this._dom['serve-timer-fill'].style.background = this.match.serveTimer <= 1.5
                    ? 'linear-gradient(90deg, #a33333, #d46060)'
                    : (this.match.serveTimer <= 3 ? 'linear-gradient(90deg, #a87414, #d4a122)' : 'linear-gradient(90deg, #0b7a56, #2bb084)');
            } else {
                sh.classList.remove('visible');
            }

            // Vòng căn nhịp gắn quanh quả cầu 3D
            const lockHud = this._dom['shuttle-lock-hud'];
            if (this.mode === 'playing' && s.inFlight && s.lastHitterTeam !== myTeam && s.pos.z > -1.2 && SceneModule.camera) {
                const proj = SceneModule._tmpV2.set(s.pos.x, s.pos.y, s.pos.z).project(SceneModule.camera);
                if (proj.z < 1) {
                    const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
                    const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
                    const info = this._evaluateReachAndTiming();
                    lockHud.classList.add('visible');
                    lockHud.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;

                    const outer = this._dom['timing-ring-outer'];
                    const scale = info.canHit
                        ? Math.max(0.50, Math.min(1.55, 0.48 + (info.horizDist / 3.2) * 0.72))
                        : 1.48;
                    outer.style.transform = `scale(${scale.toFixed(2)})`;
                    outer.style.borderColor = info.state === 'sweet' ? '#e3b838'
                        : (info.state === 'defense' ? '#38a6d6'
                        : (info.state === 'jump' ? '#e08b3e' : (info.canHit ? '#3bc495' : 'rgba(200,212,224,0.38)')));

                    const badge = this._dom['reach-indicator'];
                    badge.className = info.canHit ? info.state : '';
                    badge.textContent = !info.canHit ? 'TIẾN LẠI ĐÓN CẦU'
                        : (info.state === 'sweet' ? 'ĐIỂM NGỌT! RA ĐÒN NGAY'
                        : (info.state === 'defense' ? 'PHÒNG THỦ SMASH!'
                        : (info.state === 'jump' ? 'JUMP SMASH!'
                        : (info.state === 'rescue' ? 'CỨU CẦU TRÊN LƯỚI'
                        : (info.state === 'too-high' ? 'CẦU CAO — ĐỢI HẠ' : 'TRONG TẦM VỢT')))));

                    this._dom['pill-lmb'].textContent = info.lmbLabel;
                    this._dom['pill-rmb'].textContent = info.rmbLabel;
                    this._dom['pill-lmb'].className = 'shot-pill' + (info.state === 'sweet' || info.state === 'jump' ? ' hot-lmb' : (info.state === 'defense' ? ' def-pill' : ''));
                    this._dom['pill-rmb'].className = 'shot-pill' + (info.state === 'sweet' || info.state === 'rescue' ? ' hot-rmb' : (info.state === 'defense' ? ' def-pill' : ''));
                } else {
                    lockHud.classList.remove('visible');
                }
            } else {
                lockHud.classList.remove('visible');
            }

            const extraList = Object.values(this.actors).map((act) => ({
                x: act.x,
                z: act.z,
                color: act.team === myTeam ? '#34c794' : '#cf5a5a',
                isServer: this.match.phase === 'serving' && this.match.activeServerSlot === act.slotId
            }));
            if (this._dom['mini-legend-mate']) {
                this._dom['mini-legend-mate'].style.display = isDbl ? 'inline' : 'none';
            }
            MiniCourtModule.draw(
                p, this.ai, s.pos, this._cachedLanding,
                { x: p.aimX, z: p.aimZ },
                this.match.phase === 'rally' || iAmServing,
                s.inFlight && s.lastHitterTeam !== myTeam,
                {
                    isDoubles: isDbl,
                    extras: extraList,
                    playerIsServer: iAmServing
                }
            );
            SceneModule.updateFPVAnimation(
                dtRaw, Math.hypot(p.vx, p.vz), p.swingTimer, p.swingKind,
                iAmServing,
                p.jumpY
            );
        },

        _updateCamera(dt) {
            const cam = SceneModule.camera;
            if (!cam) return;

            if (this.mode === 'locker') {
                // Đặt bục nhân vật lệch sang phải màn hình để không bị bảng Tủ đồ che khuất
                if (this.locker.autoSpin && !this.locker.dragging) {
                    this.locker.yaw += dt * 0.42;
                }
                const targetPos = this.locker.focus === 'court'
                    ? SceneModule._tmpV3.set(-1.4, 0.9, -0.5)
                    : (this.locker.focus === 'racket'
                        ? SceneModule._tmpV3.set(-0.32, 1.32, -0.82)
                        : (this.locker.focus === 'ai'
                            ? SceneModule._tmpV3.set(-0.42, 1.05, -0.80)
                            : SceneModule._tmpV3.set(-0.42, 1.05, -0.80)));
                const d = this.locker.dist;
                const cx = targetPos.x + Math.sin(this.locker.yaw) * Math.cos(this.locker.pitch) * d;
                const cy = Math.max(0.55, targetPos.y + Math.sin(this.locker.pitch) * d + 0.12);
                const cz = targetPos.z + Math.cos(this.locker.yaw) * Math.cos(this.locker.pitch) * d;
                cam.position.lerp(SceneModule._tmpV4.set(cx, cy, cz), Math.min(1, dt * 8));
                cam.lookAt(targetPos);
                if (SceneModule.fpvGroup) SceneModule.fpvGroup.visible = false;
                return;
            }

            if (this.mode === 'menu' || this.mode === 'online') {
                const t = performance.now() * 0.00022;
                cam.position.set(Math.sin(t) * 6.5, 4.2, 8.6 + Math.cos(t) * 1.6);
                cam.lookAt(0, 1.25, -1.5);
                if (SceneModule.fpvGroup) SceneModule.fpvGroup.visible = false;
                return;
            }

            // Góc nhìn thứ nhất (FPV) mượt mà, bám theo quả cầu có tùy chỉnh Auto-Track
            if (SceneModule.fpvGroup) SceneModule.fpvGroup.visible = true;
            const p = this.player;
            cam.position.set(p.x, BWF.EYE_HEIGHT + p.jumpY, p.z);
            const track = this.data.autoTrackStrength ?? 0.75;
            const s = this.shuttle.pos;
            const lookX = (s.x * 0.45 + p.aimX * 0.25) * track;
            const lookY = 1.22 + Math.max(-0.25, Math.min(1.65, (s.y - 1.35) * 0.48 * track));
            const lookZ = Math.min(-0.8, s.z * 0.35 - 2.6);
            cam.lookAt(lookX, lookY, lookZ);
        },

        loop(ts) {
            const dtRaw = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
            this.lastFrameTs = ts;

            // Đo FPS
            this.fps.frames++;
            if (ts - this.fps.lastTs >= 600) {
                const val = Math.round((this.fps.frames * 1000) / (ts - this.fps.lastTs));
                this._dom['fps-badge'].textContent = `${val} FPS`;
                this.fps.frames = 0;
                this.fps.lastTs = ts;
            }

            if (this.mode === 'playing' || (this.mode === 'paused' && this.online.active)) {
                this._updatePlaying(dtRaw);
            }

            SceneModule.updateEnvironmentAmbient(dtRaw);
            SceneModule.updateNetRipple(dtRaw);
            SceneModule.updateImpactBursts(dtRaw);
            SceneModule.updateShuttleVisual(this.shuttle.pos, this.shuttle.vel, this.shuttle.inFlight);
            if (!this.online.active && !this._isDoubles()) {
                SceneModule.updateAIAnimation(dtRaw, this.ai, this.mode === 'locker');
            } else if (this.mode === 'locker') {
                SceneModule.updateAIAnimation(dtRaw, this.ai, true);
            } else {
                Object.keys(this.actors).forEach((k) => {
                    SceneModule.updateExtraActorAnimation(k, dtRaw, this.actors[k]);
                });
            }
            this._updateCamera(dtRaw);
            this._updateHUDAndWorldUI(dtRaw);

            if (SceneModule.renderer && SceneModule.scene && SceneModule.camera) {
                SceneModule.renderer.render(SceneModule.scene, SceneModule.camera);
                SceneModule._autoFitTick();
            }

            requestAnimationFrame((nextTs) => this.loop(nextTs));
        },

        _updateScoreHUD() {
            const prof = AIModule.getProfile(this.data.aiDifficulty);
            const isDbl = this._isDoubles();
            const isOnline = this.online.active;
            this._dom['score-player'].textContent = this.match.playerScore;
            this._dom['score-ai'].textContent = this.match.aiScore;
            const leftLbl = this._dom['hud-top'].querySelector('.score-side:not(.right) .score-label');
            if (leftLbl) {
                leftLbl.textContent = isOnline
                    ? (isDbl ? `ĐỘI ${this.online.myTeam} (BẠN)` : 'BẠN')
                    : (isDbl ? 'ĐỘI BẠN' : 'BẠN');
            }
            if (isOnline) {
                const oppTeam = this.online.myTeam === 'A' ? 'B' : 'A';
                const otherSlot = this.online.mySlot === 'host' ? 'guest' : 'host';
                const oppName = isDbl
                    ? `ĐỘI ${oppTeam}`
                    : ((this.actors[otherSlot] && this.actors[otherSlot].label) || 'ĐỐI THỦ');
                this._dom['ai-name-label'].textContent = oppName.toUpperCase();
            } else {
                this._dom['ai-name-label'].textContent = isDbl
                    ? `ĐỘI AI • ${prof.label.toUpperCase()}`
                    : `AI • ${prof.label.toUpperCase()}`;
            }

            const myTeam = this._myTeam();
            this._dom['dot-player'].classList.toggle('active', this.match.servingTeam === myTeam);
            this._dom['dot-ai'].classList.toggle('active', this.match.servingTeam !== myTeam);

            const target = (isOnline ? this.online.targetPoints : this.data.targetPoints) || 21;
            const infoEl = this._dom['rally-info'];
            const critical = this.match.playerScore >= target - 1 || this.match.aiScore >= target - 1;
            infoEl.classList.toggle('critical', critical);
            const fmtTag = isOnline
                ? `ONLINE ${this.online.format.toUpperCase()} • `
                : (isDbl ? '2V2 • ' : '');
            const srvTag = (this.match.phase === 'serving' && (isDbl || isOnline))
                ? `Giao: ${this._slotDisplayLabel(this.match.activeServerSlot)} • `
                : '';
            infoEl.textContent = fmtTag + (critical ? 'ĐIỂM QUYẾT ĐỊNH • ' : `Chạm ${target} • `) + srvTag + `Chuỗi cầu: ${this.match.rallyCount}`;
        },

        _syncMenuStats() {
            this._dom['stat-wins'].textContent = this.data.stats.wins || 0;
            this._dom['stat-rally'].textContent = this.data.stats.bestRally || 0;
            this._dom['stat-smashes'].textContent = this.data.stats.totalSmashes || 0;
        },

        _syncSettingsUI() {
            document.getElementById('range-vol').value = Math.round(this.data.volume * 100);
            document.getElementById('val-vol').textContent = Math.round(this.data.volume * 100) + '%';
            document.getElementById('range-bgm-vol').value = Math.round(this.data.bgmVolume * 100);
            document.getElementById('val-bgm-vol').textContent = Math.round(this.data.bgmVolume * 100) + '%';
            document.getElementById('range-sens').value = this.data.mouseSensitivity;
            document.getElementById('val-sens').textContent = this.data.mouseSensitivity.toFixed(2);
            document.getElementById('range-track').value = Math.round(this.data.autoTrackStrength * 100);
            document.getElementById('val-track').textContent = Math.round(this.data.autoTrackStrength * 100) + '%';

            this._setChoiceActive('choice-bgm-mode', 'bgmmode', this.data.bgmMode);
            this._setChoiceActive('menu-choice-format', 'format', this.data.matchFormat || '1v1');
            this._setChoiceActive('choice-format', 'format', this.data.matchFormat || '1v1');
            this._setChoiceActive('online-choice-format', 'format', this.online.format || '1v1');
            this._setChoiceActive('choice-ai-diff', 'diff', this.data.aiDifficulty);
            this._setChoiceActive('menu-choice-ai', 'diff', this.data.aiDifficulty);
            this._setChoiceActive('choice-points', 'points', this.data.targetPoints);
            this._setChoiceActive('menu-choice-points', 'points', this.data.targetPoints);
            this._setChoiceActive('online-choice-points', 'points', this.online.targetPoints);
            this._setChoiceActive('choice-serve-time', 'time', this.data.serveTimeLimit);
            const playBtn = document.getElementById('btn-menu-play');
            if (playBtn) {
                playBtn.textContent = (this.data.matchFormat === '2v2') ? '▶ Chơi 2v2 với AI' : '▶ Chơi 1v1 với AI';
            }
            this._updateScoreHUD();
        },

        _updateBGMButton() {
            const btn = this._dom['bgm-quick-btn'];
            const muted = this.data.bgmMode === 'off';
            btn.classList.toggle('muted', muted);
            btn.textContent = muted ? '🔇 Nhạc: Tắt' : '🎵 Nhạc: Bật';
        },

        _renderKeybindList() {
            const container = document.getElementById('keybind-list');
            container.innerHTML = '';
            const prettyKey = (code) => {
                if (!code) return '---';
                return code.replace('Key', '').replace('Arrow', 'Mũi tên ').replace('ShiftLeft', 'Shift trái').replace('Space', 'Phím cách');
            };
            KEYBIND_LABELS.forEach(({ action, label }) => {
                const row = document.createElement('div');
                row.className = 'keybind-row';
                const lbl = document.createElement('span');
                lbl.textContent = label;
                const btn = document.createElement('button');
                btn.type = 'button';
                const listening = this.rebindingAction === action;
                btn.className = 'keybind-btn' + (listening ? ' listening' : '');
                btn.textContent = listening ? 'Nhấn phím...' : prettyKey(this.data.keybinds[action]);
                btn.addEventListener('click', () => {
                    this.rebindingAction = listening ? null : action;
                    this._renderKeybindList();
                });
                row.appendChild(lbl);
                row.appendChild(btn);
                container.appendChild(row);
            });
        },

        _buildSwatches() {
            const makeSwatchGroup = (elId, items, getter, setter, extraClass = '') => {
                const container = document.getElementById(elId);
                container.innerHTML = '';
                items.forEach((item) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'swatch-card';
                    btn.dataset.id = item.id;
                    const hexStr = typeof item.hex === 'number'
                        ? '#' + item.hex.toString(16).padStart(6, '0')
                        : item.hex;
                    btn.innerHTML = `
                        <span class="swatch-disc ${extraClass}" style="background:${hexStr};">
                            <span class="swatch-disc-check">✓</span>
                        </span>
                        <span class="swatch-card-name">${item.name}</span>
                    `;
                    btn.addEventListener('click', () => {
                        const prev = items.find((i) => i.id === getter());
                        setter(item.id, prev ? prev.name : '', item.name, hexStr);
                    });
                    container.appendChild(btn);
                });
            };

            makeSwatchGroup('swatch-player', PALETTES.playerShirt, () => this.data.cosmetics.playerShirt, (id, oldN, newN, hex) => {
                this.data.cosmetics.playerShirt = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi màu áo đấu của bạn', `${oldN} → ${newN}`, hex);
            });
            makeSwatchGroup('swatch-ai', PALETTES.aiShirt, () => this.data.cosmetics.aiShirt, (id, oldN, newN, hex) => {
                this.data.cosmetics.aiShirt = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi màu áo đấu AI', `${oldN} → ${newN}`, hex);
            });
            makeSwatchGroup('swatch-ai-racket', PALETTES.racket, () => this.data.cosmetics.aiRacket, (id, oldN, newN, hex) => {
                this.data.cosmetics.aiRacket = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi khung vợt AI', `${oldN} → ${newN}`, hex);
            });
            makeSwatchGroup('swatch-ai-string', PALETTES.strings, () => this.data.cosmetics.aiStrings, (id, oldN, newN, hex) => {
                this.data.cosmetics.aiStrings = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi màu dây cước AI', `${oldN} → ${newN}`, hex);
            }, 'string-disc');
            makeSwatchGroup('swatch-ai-wristband', PALETTES.wristband, () => this.data.cosmetics.aiWristband, (id, oldN, newN, hex) => {
                this.data.cosmetics.aiWristband = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi băng cổ tay AI', `${oldN} → ${newN}`, hex);
            });
            makeSwatchGroup('swatch-racket', PALETTES.racket, () => this.data.cosmetics.racket, (id, oldN, newN, hex) => {
                this.data.cosmetics.racket = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi khung vợt', `${oldN} → ${newN}`, hex);
            });
            makeSwatchGroup('swatch-string', PALETTES.strings, () => this.data.cosmetics.strings, (id, oldN, newN, hex) => {
                this.data.cosmetics.strings = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi màu dây cước', `${oldN} → ${newN}`, hex);
            }, 'string-disc');
            makeSwatchGroup('swatch-wristband', PALETTES.wristband, () => this.data.cosmetics.wristband, (id, oldN, newN, hex) => {
                this.data.cosmetics.wristband = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi băng cổ tay', `${oldN} → ${newN}`, hex);
            });
            makeSwatchGroup('swatch-court', PALETTES.court, () => this.data.cosmetics.court, (id, oldN, newN, hex) => {
                this.data.cosmetics.court = id;
                StorageModule.save(this.data);
                SceneModule.applyCosmetics(this.data.cosmetics);
                this._syncLockerPreviews();
                this._showLockerToast('Đã đổi màu thảm sân', `${oldN} → ${newN}`, hex);
            });
        },

        _setLockerTab(tab) {
            const validTab = (tab === 'ai' || tab === 'court') ? tab : 'player';
            this.locker.tab = validTab;
            document.querySelectorAll('#locker-tabs .locker-tab-btn').forEach((b) => {
                b.classList.toggle('active', b.dataset.ltab === validTab);
            });
            document.querySelectorAll('.locker-pane').forEach((p) => p.classList.remove('active'));
            const pane = document.getElementById('locker-pane-' + validTab);
            if (pane) pane.classList.add('active');
            this._setLockerFocus(validTab);
        },

        _setLockerFocus(focus) {
            const validFocus = (focus === 'racket' || focus === 'ai' || focus === 'court') ? focus : 'player';
            this.locker.focus = validFocus;
            document.querySelectorAll('#locker-toolbar [data-focus]').forEach((b) => {
                b.classList.toggle('active', b.dataset.focus === validFocus);
            });
            const nextTarget = validFocus === 'ai'
                ? 'ai'
                : (validFocus === 'court' ? (this.locker.tab === 'ai' ? 'ai' : 'player') : 'player');
            if (this.mode === 'locker' || SceneModule.lockerPreviewTarget !== null) {
                if (SceneModule.lockerPreviewTarget !== nextTarget) {
                    SceneModule.lockerPreviewTarget = nextTarget;
                    SceneModule.applyCosmetics(this.data.cosmetics);
                }
            }
            if (validFocus === 'court') {
                this.locker.dist = 14.5;
                this.locker.pitch = 0.44;
            } else if (validFocus === 'racket') {
                this.locker.dist = 2.15;
                this.locker.pitch = 0.16;
                this.locker.yaw = 0.62;
            } else {
                this.locker.dist = 3.65;
                this.locker.pitch = 0.14;
                this.locker.yaw = 0.48;
            }
        },

        _syncLockerPoseBtns(active) {
            document.getElementById('lk-pose-idle').classList.toggle('active', active === 'idle');
            document.getElementById('lk-pose-run').classList.toggle('active', active === 'run');
            document.getElementById('lk-pose-smash').classList.toggle('active', active === 'smash');
        },

        _showLockerToast(main, sub, color) {
            clearTimeout(this.toastTimer);
            const t = this._dom['locker-change-toast'];
            this._dom['locker-toast-main'].textContent = main;
            this._dom['locker-toast-sub'].textContent = sub;
            this._dom['locker-toast-dot'].style.background = color;
            this._dom['locker-toast-dot'].style.color = color;
            t.classList.add('show');
            this.toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
        },

        _syncLockerPreviews() {
            const c = this.data.cosmetics;
            const hexOf = (v) => typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v;

            const plShirt = findShirtPalette(c.playerShirt, true);
            const aiShirt = PALETTES.aiShirt.find((x) => x.id === c.aiShirt) || PALETTES.aiShirt[0];
            const rk = PALETTES.racket.find((x) => x.id === c.racket) || PALETTES.racket[0];
            const st = PALETTES.strings.find((x) => x.id === c.strings) || PALETTES.strings[0];
            const wb = PALETTES.wristband.find((x) => x.id === c.wristband) || PALETTES.wristband[0];
            const aiRk = PALETTES.racket.find((x) => x.id === c.aiRacket) || PALETTES.racket[0];
            const aiSt = PALETTES.strings.find((x) => x.id === c.aiStrings) || PALETTES.strings[0];
            const aiWb = PALETTES.wristband.find((x) => x.id === c.aiWristband) || PALETTES.wristband[0];
            const ct = PALETTES.court.find((x) => x.id === c.court) || PALETTES.court[0];

            const syncCards = (id, cur) => {
                document.querySelectorAll(`#${id} .swatch-card`).forEach((btn) => {
                    btn.classList.toggle('active', btn.dataset.id === cur);
                });
            };
            syncCards('swatch-player', plShirt.id);
            syncCards('swatch-ai', c.aiShirt);
            syncCards('swatch-racket', c.racket);
            syncCards('swatch-string', c.strings);
            syncCards('swatch-wristband', c.wristband);
            syncCards('swatch-ai-racket', c.aiRacket);
            syncCards('swatch-ai-string', c.aiStrings);
            syncCards('swatch-ai-wristband', c.aiWristband);
            syncCards('swatch-court', c.court);

            this._setChoiceActive('choice-player-gender', 'pgender', c.playerGender);
            this._setChoiceActive('choice-ai-gender', 'aigender', c.aiGender);
            this._setChoiceActive('choice-venue', 'venue', c.venue);
            this._setChoiceActive('choice-player-rot', 'rot', c.playerCustom.rotY);
            this._setChoiceActive('choice-player-colormode', 'cmode', c.playerCustom.colorMode);
            document.getElementById('range-player-height').value = c.playerCustom.height;
            document.getElementById('val-player-height').textContent = Number(c.playerCustom.height).toFixed(2) + 'm';
            this._setChoiceActive('choice-ai-rot', 'rot', c.aiCustom.rotY);
            this._setChoiceActive('choice-ai-colormode', 'cmode', c.aiCustom.colorMode);
            document.getElementById('range-ai-height').value = c.aiCustom.height;
            document.getElementById('val-ai-height').textContent = Number(c.aiCustom.height).toFixed(2) + 'm';

            const isPlFem = c.playerGender === 'female';
            const isFem = c.aiGender === 'female';
            const plMeta = SceneModule.getCustomModelMeta('player');
            const aiMeta = SceneModule.getCustomModelMeta('ai');
            document.getElementById('tag-player-gender').textContent = isPlFem ? 'Nữ' : 'Nam';
            document.getElementById('tag-player-shirt').textContent = plShirt.name;
            document.getElementById('tag-ai-gender').textContent = isFem ? 'Nữ' : 'Nam';
            document.getElementById('tag-ai-shirt').textContent = aiShirt.name;
            document.getElementById('tag-racket').textContent = rk.name;
            document.getElementById('tag-string').textContent = st.name;
            document.getElementById('tag-wristband').textContent = wb.name;
            document.getElementById('tag-ai-racket').textContent = aiRk.name;
            document.getElementById('tag-ai-string').textContent = aiSt.name;
            document.getElementById('tag-ai-wristband').textContent = aiWb.name;
            document.getElementById('tag-court').textContent = ct.name;

            document.getElementById('lk-pl-title').textContent = `Tay vợt của bạn • ${isPlFem ? 'Nữ' : 'Nam'}`;
            document.getElementById('lk-pl-shirt-dot').style.background = hexOf(plShirt.hex);
            document.getElementById('lk-pl-shirt-name').textContent = `Áo đấu: ${plShirt.name}`;
            document.getElementById('lk-pl-model-note').textContent = plMeta ? `Tùy chỉnh: ${plMeta.fileName}` : 'Model 3D Online + FPV';

            document.getElementById('lk-ath-title').textContent = `${isFem ? 'VĐV Nữ' : 'VĐV Nam'} • ${isFem ? '#07' : '#01'}`;
            document.getElementById('lk-ath-shirt-dot').style.background = hexOf(aiShirt.hex);
            document.getElementById('lk-ath-shirt-name').textContent = `Áo đấu: ${aiShirt.name}`;
            document.getElementById('lk-ath-model-note').textContent = aiMeta ? `Tùy chỉnh: ${aiMeta.fileName}` : 'Nhân vật mặc định 3D';

            document.getElementById('lk-rk-frame-dot').style.background = hexOf(rk.hex);
            document.getElementById('lk-rk-frame-name').textContent = `Khung: ${rk.name}`;
            document.getElementById('lk-rk-str-dot').style.background = hexOf(st.hex);
            document.getElementById('lk-rk-str-name').textContent = `Dây cước: ${st.name}`;
            document.getElementById('lk-rk-wrist-dot').style.background = hexOf(wb.hex);
            document.getElementById('lk-rk-wrist-name').textContent = `Cổ tay: ${wb.name}`;

            document.getElementById('lk-ai-rk-frame-dot').style.background = hexOf(aiRk.hex);
            document.getElementById('lk-ai-rk-frame-name').textContent = `Khung: ${aiRk.name}`;
            document.getElementById('lk-ai-rk-str-dot').style.background = hexOf(aiSt.hex);
            document.getElementById('lk-ai-rk-str-name').textContent = `Dây cước: ${aiSt.name}`;
            document.getElementById('lk-ai-rk-wrist-dot').style.background = hexOf(aiWb.hex);
            document.getElementById('lk-ai-rk-wrist-name').textContent = `Cổ tay: ${aiWb.name}`;

            document.getElementById('lk-ct-venue-title').textContent = c.venue === 'outdoor' ? 'Sân Ngoài Trời' : 'Sân Trong Nhà';
            document.getElementById('lk-ct-mat-dot').style.background = ct.hex;
            document.getElementById('lk-ct-mat-name').textContent = `Thảm: ${ct.name}`;
            document.getElementById('lk-ct-outer-dot').style.background = ct.outer;
            document.getElementById('lk-ct-outer-name').textContent = `Viền thảm: ${ct.outer.toUpperCase()}`;

            // Minh họa SVG trực quan trong các thẻ Tủ đồ
            document.getElementById('lk-svg-player').innerHTML = `
                <svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="40" cy="19" r="10" fill="${isPlFem ? '#e0ba9f' : '#d4a98b'}"/>
                    <path d="M29 19 C29 8, 51 8, 51 19 L51 14 C46 7, 34 7, 29 14 Z" fill="#1e242e"/>
                    ${isPlFem ? '<circle cx="51" cy="21" r="4.5" fill="#1e242e"/>' : ''}
                    <rect x="29" y="13" width="22" height="3.2" rx="1.6" fill="${hexOf(plShirt.hex)}"/>
                    <path d="M24 31 L56 31 L52 60 L28 60 Z" fill="${hexOf(plShirt.hex)}"/>
                    <text x="40" y="49" text-anchor="middle" fill="#e6edf5" font-size="11" font-weight="800" font-family="sans-serif">P1</text>
                    <path d="M27 60 L53 60 L${isPlFem ? '58 76 L22 76' : '51 76 L29 76'} Z" fill="#182436"/>
                </svg>`;

            document.getElementById('lk-svg-athlete').innerHTML = `
                <svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="40" cy="19" r="10" fill="${isFem ? '#e0ba9f' : '#d4a98b'}"/>
                    <path d="M29 19 C29 8, 51 8, 51 19 L51 14 C46 7, 34 7, 29 14 Z" fill="#1e242e"/>
                    ${isFem ? '<circle cx="51" cy="21" r="4.5" fill="#1e242e"/>' : ''}
                    <rect x="29" y="13" width="22" height="3.2" rx="1.6" fill="${hexOf(aiShirt.hex)}"/>
                    <path d="M24 31 L56 31 L52 60 L28 60 Z" fill="${hexOf(aiShirt.hex)}"/>
                    <text x="40" y="49" text-anchor="middle" fill="#e6edf5" font-size="13" font-weight="800" font-family="sans-serif">${isFem ? '07' : '01'}</text>
                    <path d="M27 60 L53 60 L${isFem ? '58 76 L22 76' : '51 76 L29 76'} Z" fill="#182436"/>
                </svg>`;

            document.getElementById('lk-svg-racket').innerHTML = `
                <svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="40" cy="30" rx="19" ry="24" fill="rgba(12,18,28,0.35)" stroke="${hexOf(rk.hex)}" stroke-width="4"/>
                    <path d="M26 20 H54 M23 30 H57 M26 40 H54 M33 10 V50 M40 6 V54 M47 10 V50" stroke="${hexOf(st.hex)}" stroke-width="1.3" opacity="0.88"/>
                    <line x1="40" y1="54" x2="40" y2="73" stroke="#2f3b4c" stroke-width="3.5"/>
                    <rect x="35" y="70" width="10" height="16" rx="2" fill="#18202c"/>
                    <rect x="31" y="78" width="18" height="6" rx="3" fill="${hexOf(wb.hex)}"/>
                </svg>`;

            document.getElementById('lk-svg-ai-racket').innerHTML = `
                <svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="40" cy="30" rx="19" ry="24" fill="rgba(12,18,28,0.35)" stroke="${hexOf(aiRk.hex)}" stroke-width="4"/>
                    <path d="M26 20 H54 M23 30 H57 M26 40 H54 M33 10 V50 M40 6 V54 M47 10 V50" stroke="${hexOf(aiSt.hex)}" stroke-width="1.3" opacity="0.88"/>
                    <line x1="40" y1="54" x2="40" y2="73" stroke="#2f3b4c" stroke-width="3.5"/>
                    <rect x="35" y="70" width="10" height="16" rx="2" fill="#18202c"/>
                    <rect x="31" y="78" width="18" height="6" rx="3" fill="${hexOf(aiWb.hex)}"/>
                </svg>`;

            document.getElementById('lk-svg-court').innerHTML = `
                <svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">
                    <rect x="8" y="8" width="64" height="74" rx="6" fill="${ct.outer}"/>
                    <rect x="15" y="14" width="50" height="62" fill="${ct.hex}" stroke="#d2dfd9" stroke-width="1.6"/>
                    <line x1="21" y1="14" x2="21" y2="76" stroke="#d2dfd9" stroke-width="1"/>
                    <line x1="59" y1="14" x2="59" y2="76" stroke="#d2dfd9" stroke-width="1"/>
                    <line x1="15" y1="45" x2="65" y2="45" stroke="#d2dfd9" stroke-width="2.2"/>
                    <line x1="15" y1="33" x2="65" y2="33" stroke="#d2dfd9" stroke-width="1"/>
                    <line x1="15" y1="57" x2="65" y2="57" stroke="#d2dfd9" stroke-width="1"/>
                </svg>`;

            this._dom['locker-loadout-strip'].innerHTML = [
                { label: `Bạn: ${plShirt.name}`, color: hexOf(plShirt.hex), tab: 'player' },
                { label: rk.name, color: hexOf(rk.hex), tab: 'player' },
                { label: st.name, color: hexOf(st.hex), tab: 'player' },
                { label: `AI: ${aiShirt.name}`, color: hexOf(aiShirt.hex), tab: 'ai' },
                { label: ct.name, color: ct.hex, tab: 'court' }
            ].map((chip) => `<button type="button" class="lk-loadout-chip" data-gotab="${chip.tab}"><span class="lk-dot" style="background:${chip.color};"></span>${chip.label}</button>`).join('');
            this._dom['locker-loadout-strip'].querySelectorAll('[data-gotab]').forEach((b) => {
                b.addEventListener('click', () => this._setLockerTab(b.dataset.gotab));
            });
        },

        _setupOnlineUI() {
            const nameInput = document.getElementById('input-online-name');
            const savedName = localStorage.getItem('longcau_player_name') || '';
            if (savedName) nameInput.value = savedName;
            nameInput.addEventListener('change', () => {
                localStorage.setItem('longcau_player_name', nameInput.value.trim().slice(0, 16));
            });

            document.getElementById('btn-online-copy-uid').addEventListener('click', () => {
                this._copyTextSafe(this.online.uid, () => this._showOnlineMsg('Đã sao chép ID người chơi!', 'ok'));
            });
            document.getElementById('btn-online-copy-code').addEventListener('click', () => {
                this._copyTextSafe(this.online.roomCode, () => this._showOnlineMsg(`Đã sao chép mã phòng ${this.online.roomCode}!`, 'ok'));
            });
            this._bindChoiceGroup('online-choice-format', 'format', (val) => {
                this.online.format = val;
                this._setChoiceActive('online-choice-format', 'format', val);
            });
            this._bindChoiceGroup('online-choice-points', 'points', (val) => {
                this.online.targetPoints = Number(val);
                this._setChoiceActive('online-choice-points', 'points', val);
            });
            document.getElementById('btn-online-create').addEventListener('click', () => this._createOnlineRoom());
            document.getElementById('btn-online-join-code').addEventListener('click', () => {
                this._joinOnlineRoom(document.getElementById('input-online-code').value);
            });
            document.getElementById('btn-online-refresh').addEventListener('click', () => {
                this._watchOpenOnlineRooms();
                this._showOnlineMsg('Đã làm mới danh sách phòng Firebase.', 'info');
            });
            document.getElementById('btn-online-start').addEventListener('click', () => this._startOnlineMatchAsHost());
            document.getElementById('btn-online-leave').addEventListener('click', () => this._leaveOnlineRoom(false));
            document.getElementById('btn-online-back').addEventListener('click', () => {
                if (window.OnlineBackend) window.OnlineBackend.unwatchOpenRooms();
                this.goToMenu();
            });

            window.addEventListener('beforeunload', () => {
                if (this.online.roomId && window.OnlineBackend) {
                    const status = this.online.room ? this.online.room.status : 'waiting';
                    window.OnlineBackend.leaveRoom(this.online.roomId, this.online.mySlot, this.online.isHost, status, this.online.format).catch(() => {});
                }
            });
        },

        _showOnlineMsg(txt, kind = 'info') {
            const box = document.getElementById('online-msg-box');
            if (!box) return;
            box.textContent = txt || '';
            box.className = txt ? `online-msg-box show ${kind}` : 'online-msg-box';
        },

        _getMyOnlineProfile() {
            const rawName = (document.getElementById('input-online-name').value || '').trim().slice(0, 16);
            const name = rawName || ('Tay Vợt #' + (this.online.uid || '01').slice(-3).toUpperCase());
            localStorage.setItem('longcau_player_name', name);
            return {
                uid: this.online.uid,
                name,
                shirt: this.data.cosmetics.playerShirt || 'sky',
                gender: this.data.cosmetics.playerGender || 'male'
            };
        },

        async _ensureOnlineReady() {
            const dot = document.getElementById('online-conn-dot');
            const text = document.getElementById('online-conn-text');
            const uidRow = document.getElementById('online-uid-row');
            const uidText = document.getElementById('online-uid-text');

            if (!window.OnlineBackend) {
                dot.className = 'status-dot error';
                text.textContent = 'Không tải được cầu nối Firebase';
                throw new Error('Cầu nối Firebase chưa sẵn sàng (hãy kiểm tra kết nối mạng).');
            }
            if (this.online.ready && this.online.uid) return { uid: this.online.uid };

            dot.className = 'status-dot';
            text.textContent = 'Đang kết nối Firebase...';
            try {
                const info = await window.OnlineBackend.ensureReady();
                this.online.ready = true;
                this.online.uid = info.uid;
                dot.className = 'status-dot ready';
                text.textContent = 'Đã kết nối Firebase (caulong-49d01)';
                uidRow.style.display = 'flex';
                uidText.textContent = info.uid;
                return info;
            } catch (err) {
                dot.className = 'status-dot error';
                text.textContent = 'Lỗi kết nối Firebase';
                throw err;
            }
        },

        async openOnlineLobby() {
            if (SceneModule.lockerPreviewTarget !== null) {
                SceneModule.lockerPreviewTarget = null;
                SceneModule.applyCosmetics(this.data.cosmetics);
            }
            this.openOverlay('online');
            document.getElementById('online-view-lobby').style.display = 'flex';
            document.getElementById('online-view-room').style.display = 'none';
            this._setChoiceActive('online-choice-format', 'format', this.online.format || this.data.matchFormat || '1v1');
            this._setChoiceActive('online-choice-points', 'points', this.online.targetPoints || this.data.targetPoints || 21);
            this._showOnlineMsg('');
            try {
                await this._ensureOnlineReady();
                this._watchOpenOnlineRooms();
            } catch (err) {
                this._showOnlineMsg(err.message || 'Không kết nối được Firebase.', 'err');
                document.getElementById('online-room-list').innerHTML =
                    '<div class="room-empty">Cần kết nối Internet để đồng bộ phòng đấu Firebase. Chế độ AI offline vẫn chơi bình thường!</div>';
            }
        },

        _watchOpenOnlineRooms() {
            const listEl = document.getElementById('online-room-list');
            if (!window.OnlineBackend) return;
            window.OnlineBackend.watchOpenRooms(
                (rooms) => {
                    if (!rooms.length) {
                        listEl.innerHTML = '<div class="room-empty">Chưa có phòng nào đang mở. Hãy tạo phòng mới và gửi mã mời cho bạn bè!</div>';
                        return;
                    }
                    listEl.innerHTML = '';
                    rooms.forEach((r) => {
                        const is2v2 = r.format === '2v2';
                        const count = is2v2
                            ? ['a1', 'a2', 'b1', 'b2'].filter((sid) => r.slots && r.slots[sid] && r.slots[sid].uid).length
                            : (r.hostId ? 1 : 0) + (r.guestId ? 1 : 0);
                        const max = is2v2 ? 4 : 2;
                        const item = document.createElement('div');
                        item.className = 'room-item';
                        item.innerHTML = `
                            <div class="room-item-info">
                                <div class="room-item-title">
                                    <span class="room-badge-fmt ${is2v2 ? 'is-2v2' : ''}">${is2v2 ? '2V2' : '1V1'}</span>
                                    Phòng ${this._escapeHtml(r.id)} • ${this._escapeHtml(r.hostName || 'Chủ phòng')}
                                </div>
                                <div class="room-item-meta">${count}/${max} người • ${this._escapeHtml(r.targetPoints || 21)} điểm • Giao ${this._escapeHtml(r.serveTimeLimit || 8)}s</div>
                            </div>
                            <button type="button" class="btn-mini accent" style="flex:0 0 auto; padding:6px 12px;" ${count >= max ? 'disabled' : ''}>${count >= max ? 'Đủ' : 'Vào'}</button>
                        `;
                        const joinBtn = item.querySelector('button');
                        if (joinBtn && count < max) {
                            joinBtn.addEventListener('click', () => this._joinOnlineRoom(r.id));
                        }
                        listEl.appendChild(item);
                    });
                },
                (err) => {
                    listEl.innerHTML = `<div class="room-empty">Lỗi tải danh sách phòng: ${this._escapeHtml((err && err.message) || err)}</div>`;
                }
            );
        },

        async _createOnlineRoom() {
            this._showOnlineMsg('');
            try {
                await this._ensureOnlineReady();
                const prof = this._getMyOnlineProfile();
                const format = this.online.format === '2v2' ? '2v2' : '1v1';
                const targetPoints = Number(this.online.targetPoints) || 21;
                const serveTimeLimit = Number(this.data.serveTimeLimit) || 8;
                const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
                let code = '';
                for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
                const now = Date.now();
                const slotId = format === '2v2' ? 'a1' : 'host';

                const roomPayload = {
                    format,
                    status: 'waiting',
                    hostId: prof.uid,
                    hostName: prof.name,
                    hostShirt: prof.shirt,
                    hostGender: prof.gender,
                    guestId: null,
                    guestName: null,
                    guestShirt: null,
                    guestGender: null,
                    slots: format === '2v2' ? {
                        a1: { uid: prof.uid, name: prof.name, shirt: prof.shirt, gender: prof.gender, isBot: false, joinedAt: now },
                        a2: null,
                        b1: null,
                        b2: null
                    } : null,
                    targetPoints,
                    serveTimeLimit,
                    aiDifficulty: this.data.aiDifficulty || 'medium',
                    scoreA: 0,
                    scoreB: 0,
                    scoreHost: 0,
                    scoreGuest: 0,
                    servingTeam: 'A',
                    server: 'host',
                    activeServerSlot: slotId,
                    courtSides: { a1: 'right', a2: 'left', b1: 'right', b2: 'left' },
                    rallyCount: 0,
                    phase: 'SERVE',
                    winnerTeam: null,
                    winnerRole: null,
                    guestRematchReady: false,
                    pointSeq: 0,
                    lastPointBanner: null,
                    matchNonce: 0,
                    shotSeq: 0,
                    lastShot: null,
                    abandonedBy: null,
                    createdAt: now,
                    updatedAt: now
                };

                await window.OnlineBackend.createRoom(code, roomPayload, slotId, {
                    x: format === '2v2' ? 0.95 : 0.95,
                    z: 3.15,
                    vx: 0, vz: 0, jumpY: 0, swingSeq: 0, swingKind: 'ready', updatedAt: now
                });
                this._enterOnlineRoom(code, slotId, true, roomPayload);
                this._showOnlineMsg(`Đã tạo phòng ${format.toUpperCase()} ${code}! Gửi mã này cho bạn bè để vào sân.`, 'ok');
            } catch (err) {
                this._showOnlineMsg(`Không tạo được phòng: ${err.message || err}`, 'err');
            }
        },

        async _joinOnlineRoom(rawCode) {
            const code = (rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
            if (code.length < 4) {
                this._showOnlineMsg('Vui lòng nhập đủ mã phòng 6 ký tự.', 'err');
                return;
            }
            this._showOnlineMsg('');
            try {
                await this._ensureOnlineReady();
                const prof = this._getMyOnlineProfile();
                const { room, slotId } = await window.OnlineBackend.joinRoom(code, prof);
                const isHost = room.hostId === prof.uid;
                this._enterOnlineRoom(code, slotId, isHost, room);
                this._showOnlineMsg(`Đã vào phòng ${(room.format || '1v1').toUpperCase()} ${code}!`, 'ok');
            } catch (err) {
                this._showOnlineMsg(err.message || 'Không thể vào phòng này.', 'err');
            }
        },

        _enterOnlineRoom(code, slotId, isHost, room) {
            window.OnlineBackend.unwatchOpenRooms();
            this.online.roomId = code;
            this.online.roomCode = code;
            this.online.format = room.format === '2v2' ? '2v2' : '1v1';
            this.online.mySlot = slotId;
            this.online.myTeam = (slotId === 'guest' || slotId.startsWith('b')) ? 'B' : 'A';
            this.online.isHost = !!isHost;
            this.online.room = room;
            this.online.targetPoints = room.targetPoints || 21;
            this.online.serveTimeLimit = room.serveTimeLimit || 8;
            this.online.lastShotSeq = room.shotSeq || 0;
            this.online.lastPointSeq = room.pointSeq || 0;
            this.online.lastMatchNonce = room.matchNonce || 0;

            document.getElementById('online-room-code').textContent = code;
            const fmtBadge = document.getElementById('online-room-format-badge');
            fmtBadge.textContent = this.online.format.toUpperCase();
            fmtBadge.classList.toggle('is-2v2', this.online.format === '2v2');
            document.getElementById('online-view-lobby').style.display = 'none';
            document.getElementById('online-view-room').style.display = 'flex';
            this._renderOnlineRoomSlots(room);

            window.OnlineBackend.watchRoom(
                code,
                (data) => this._handleOnlineRoomUpdate(data),
                (err) => this._showOnlineMsg(`Mất đồng bộ phòng: ${err.message || err}`, 'err')
            );

            const otherSlots = this.online.format === '2v2'
                ? ['a1', 'a2', 'b1', 'b2'].filter((s) => s !== this.online.mySlot)
                : [this.online.mySlot === 'host' ? 'guest' : 'host'];
            window.OnlineBackend.watchPlayerStates(
                code,
                otherSlots,
                (sid, st) => this._handleRemotePlayerState(sid, st),
                () => {}
            );
        },

        _renderOnlineRoomSlots(room) {
            const is2v2 = room.format === '2v2';
            const hexOf = (id) => {
                const pal = findShirtPalette(id, true);
                return '#' + pal.hex.toString(16).padStart(6, '0');
            };
            document.getElementById('online-grid-1v1').style.display = is2v2 ? 'none' : 'grid';
            document.getElementById('online-grid-2v2').style.display = is2v2 ? 'grid' : 'none';

            const startBtn = document.getElementById('btn-online-start');
            const rulesEl = document.getElementById('online-room-rules');

            if (!is2v2) {
                const hFilled = !!room.hostId;
                const gFilled = !!room.guestId;
                document.getElementById('slot-host-name').textContent = room.hostName || '---';
                document.getElementById('slot-host-dot').style.background = hexOf(room.hostShirt);
                document.getElementById('slot-host-state').textContent = hFilled ? 'Sẵn sàng' : 'Chờ...';
                const gCard = document.getElementById('slot-guest-card');
                gCard.className = 'player-slot-card ' + (gFilled ? 'filled' : 'waiting');
                document.getElementById('slot-guest-name').textContent = gFilled ? (room.guestName || 'Khách') : 'Đang chờ...';
                document.getElementById('slot-guest-dot').style.background = gFilled ? hexOf(room.guestShirt) : '#3e4c5e';
                document.getElementById('slot-guest-state').textContent = gFilled ? 'Đã vào phòng' : 'Chưa có người vào';
                document.getElementById('slot-guest-state').className = 'slot-state ' + (gFilled ? '' : 'wait');

                rulesEl.textContent = `Thể thức: 1v1 • ${room.targetPoints || 21} điểm • Giao cầu ${room.serveTimeLimit || 8}s • Đồng bộ trực tiếp qua Firebase.`;
                if (this.online.isHost) {
                    startBtn.disabled = !gFilled;
                    startBtn.textContent = gFilled ? '▶ Bắt đầu trận 1v1' : '⏳ Chờ đối thủ vào phòng...';
                } else {
                    startBtn.disabled = true;
                    startBtn.textContent = '⏳ Chờ chủ phòng bấm Bắt đầu...';
                }
                return;
            }

            // 2v2: Hiển thị 4 ô chia 2 đội A / B + nút chuyển vào ô trống
            const slots = room.slots || {};
            const labels = { a1: 'A1 (Chủ phòng)', a2: 'A2 (Đồng đội)', b1: 'B1 (Đối thủ 1)', b2: 'B2 (Đối thủ 2)' };
            let humanCount = 0;
            ['a1', 'a2', 'b1', 'b2'].forEach((sid) => {
                const info = slots[sid];
                const filled = !!(info && info.uid);
                if (filled) humanCount++;
                const isMe = filled && info.uid === this.online.uid;
                const card = document.getElementById(`slot-${sid}-card`);
                card.className = 'player-slot-card ' + (filled ? 'filled' : 'bot') + (isMe ? ' is-me' : '');
                const canSwitchHere = !filled && room.status === 'waiting' && sid !== 'a1' && this.online.mySlot !== 'a1';
                card.innerHTML = `
                    <div class="slot-role-row">
                        <span class="slot-role">${labels[sid]}</span>
                        ${canSwitchHere ? `<button type="button" class="slot-action-btn" data-switch="${sid}">Chuyển vào</button>` : ''}
                    </div>
                    <div class="slot-name-row">
                        <span class="slot-shirt-dot" style="background:${filled ? hexOf(info.shirt) : '#3e4c5e'};"></span>
                        <span>${filled ? (this._escapeHtml(info.name) + (isMe ? ' (Bạn)' : '')) : 'Trống → Bot AI'}</span>
                    </div>
                    <span class="slot-state ${filled ? '' : 'wait'}">${filled ? 'Người chơi thật' : 'Tự bù Bot AI khi bắt đầu'}</span>
                `;
                const swBtn = card.querySelector('[data-switch]');
                if (swBtn) {
                    swBtn.addEventListener('click', () => this._switchOnlineSlot(sid));
                }
            });

            rulesEl.textContent = `Thể thức: 2v2 Đánh đôi BWF • ${room.targetPoints || 21} điểm • Giao ${room.serveTimeLimit || 8}s • ${humanCount}/4 người thật (ô trống tự bù Bot AI do chủ phòng điều khiển).`;
            if (this.online.isHost) {
                startBtn.disabled = humanCount < 2;
                if (humanCount >= 4) startBtn.textContent = '▶ Bắt đầu trận 2v2 (4/4)';
                else if (humanCount >= 2) startBtn.textContent = `▶ Bắt đầu 2v2 (${humanCount}/4 + ${4 - humanCount} Bot AI)`;
                else startBtn.textContent = '⏳ Chờ ít nhất 1 bạn khác vào (hoặc tạo tab mới)...';
            } else {
                startBtn.disabled = true;
                startBtn.textContent = '⏳ Chờ chủ phòng bấm Bắt đầu...';
            }
        },

        async _switchOnlineSlot(toSlot) {
            if (!this.online.roomId || !this.online.mySlot) return;
            try {
                const prof = this._getMyOnlineProfile();
                const res = await window.OnlineBackend.switchSlot(this.online.roomId, prof.uid, this.online.mySlot, toSlot, prof);
                this.online.mySlot = res.slotId;
                this.online.myTeam = res.slotId.startsWith('b') ? 'B' : 'A';
                const otherSlots = ['a1', 'a2', 'b1', 'b2'].filter((s) => s !== this.online.mySlot);
                window.OnlineBackend.watchPlayerStates(
                    this.online.roomId,
                    otherSlots,
                    (sid, st) => this._handleRemotePlayerState(sid, st),
                    () => {}
                );
                this._showOnlineMsg(`Đã chuyển sang vị trí ${toSlot.toUpperCase()}.`, 'ok');
            } catch (err) {
                this._showOnlineMsg(err.message || 'Không chuyển vị trí được.', 'err');
            }
        },

        async _startOnlineMatchAsHost() {
            if (!this.online.isHost || !this.online.roomId || !this.online.room) return;
            this._clearMatchTimers(false);
            const room = this.online.room;
            const nextNonce = (room.matchNonce || 0) + 1;
            const startServerSlot = this.online.format === '2v2' ? 'a1' : 'host';
            try {
                await window.OnlineBackend.updateRoom(this.online.roomId, {
                    status: 'playing',
                    scoreA: 0,
                    scoreB: 0,
                    scoreHost: 0,
                    scoreGuest: 0,
                    servingTeam: 'A',
                    server: 'host',
                    activeServerSlot: startServerSlot,
                    courtSides: { a1: 'right', a2: 'left', b1: 'right', b2: 'left' },
                    rallyCount: 0,
                    phase: 'SERVE',
                    winnerTeam: null,
                    winnerRole: null,
                    guestRematchReady: false,
                    pointSeq: room.pointSeq || 0,
                    shotSeq: room.shotSeq || 0,
                    lastShot: null,
                    matchNonce: nextNonce,
                    updatedAt: Date.now()
                });
            } catch (err) {
                this._showOnlineMsg('Không bắt đầu được trận: ' + (err.message || err), 'err');
            }
        },

        _beginOnlineMatchLocally(room) {
            this._clearMatchTimers(true);
            this.online.active = true;
            this.online.room = room;
            this.online.format = room.format === '2v2' ? '2v2' : '1v1';
            this.online.targetPoints = room.targetPoints || 21;
            this.online.serveTimeLimit = room.serveTimeLimit || 8;
            this.online.lastShotSeq = room.shotSeq || 0;
            this.online.lastPointSeq = room.pointSeq || 0;
            this.online.lastMatchNonce = room.matchNonce || 0;
            this.match.format = this.online.format;
            this.match.playerScore = 0;
            this.match.aiScore = 0;
            this.match.servingTeam = 'A';
            this.match.activeServerSlot = room.activeServerSlot || (this.online.format === '2v2' ? 'a1' : 'host');
            this.match.courtSides = { ...(room.courtSides || { a1: 'right', a2: 'left', b1: 'right', b2: 'left' }) };
            this.match.deuceAnnounced = false;
            this.player.stamina = 1.0;
            this.player.focus = 1.0;

            this._setupMatchActors();
            this.resetPoint(this.match.activeServerSlot, false, true);
            this.openOverlay('playing');
            this._updateScoreHUD();
            this.showFeedback(
                this.online.format === '2v2' ? 'TRẬN 2V2 ONLINE!' : 'TRẬN 1V1 ONLINE!',
                `Bạn thuộc Đội ${this.online.myTeam} (${this.online.mySlot.toUpperCase()})`,
                '#38a6d6'
            );
            this._broadcastLocalState(true);
        },

        _handleOnlineRoomUpdate(room) {
            if (!room) {
                if (this.online.roomId) {
                    this._showOnlineMsg('Chủ phòng đã đóng phòng.', 'err');
                    this._leaveOnlineRoom(true, true);
                }
                return;
            }
            const prevStatus = this.online.room ? this.online.room.status : 'waiting';
            this.online.room = room;

            if (room.status === 'abandoned') {
                this._leaveOnlineRoom(this.online.active, true);
                this._showOnlineMsg('Một người chơi đã rời phòng — trận đấu kết thúc.', 'err');
                if (this.mode !== 'online') {
                    this.openOnlineLobby();
                    this._showOnlineMsg('Một người chơi đã rời trận đấu.', 'err');
                }
                return;
            }

            if (room.status === 'waiting') {
                this._renderOnlineRoomSlots(room);
                return;
            }

            // Vào trận mới hoặc rematch
            if (room.status === 'playing' && (!this.online.active || (room.matchNonce || 0) !== this.online.lastMatchNonce)) {
                this._beginOnlineMatchLocally(room);
                return;
            }

            if (!this.online.active) return;

            // Áp dụng cú đánh mới nhất từ người chơi/bot khác
            if (room.shotSeq && room.shotSeq > this.online.lastShotSeq && room.lastShot) {
                this.online.lastShotSeq = room.shotSeq;
                const sh = room.lastShot;
                if (sh.bySlot !== this.online.mySlot) {
                    if (this.onlinePointResetTimer !== null) {
                        clearTimeout(this.onlinePointResetTimer);
                        this.onlinePointResetTimer = null;
                    }
                    const posL = this._toLocal(sh.px, sh.pz);
                    const velL = this._toLocalVec({ x: sh.vx, y: sh.vy, z: sh.vz });
                    this.shuttle.pos = { x: posL.x, y: sh.py, z: posL.z };
                    this.shuttle.vel = velL;
                    this.shuttle.inFlight = true;
                    this.shuttle.isServeShot = !!sh.isServe;
                    this.shuttle.lastHitter = sh.bySlot;
                    this.shuttle.lastHitterTeam = sh.byTeam;
                    this.shuttle.shotId++;
                    this.shuttle.incomingSmash = !!sh.isHeavy;
                    this.shuttle.netClipped = false;
                    this.shuttle.hitCooldown = 0.24;
                    this.match.phase = 'rally';
                    this.match.rallyCount = room.rallyCount || (this.match.rallyCount + 1);
                    this._cachedLanding = PhysicsModule.predictLanding(this.shuttle.pos, this.shuttle.vel);

                    if (this.actors[sh.bySlot]) {
                        this.actors[sh.bySlot].swingTimer = sh.isHeavy ? 0.34 : 0.25;
                    }
                    AudioModule.playHit(sh.kind || 'clear', !!sh.isHeavy);
                    SceneModule.spawnImpactBurst(posL.x, sh.py, posL.z, sh.isHeavy ? 0xd47b35 : 0xc2ccd6, !!sh.isHeavy);
                    this._updateScoreHUD();
                    if (sh.kind === 'smash' && sh.byTeam !== this._myTeam()) {
                        this.showFeedback('ĐỐI THỦ SMASH!', 'Chuẩn bị đỡ cầu!', '#e08b3e');
                    }
                }
            }

            // Áp dụng kết quả ghi điểm từ Host
            if (room.pointSeq && room.pointSeq > this.online.lastPointSeq) {
                this.online.lastPointSeq = room.pointSeq;
                this.match.phase = 'point_pause';
                this.shuttle.inFlight = false;
                this._setSlowMo(false);
                const scoreA = room.scoreA ?? room.scoreHost ?? 0;
                const scoreB = room.scoreB ?? room.scoreGuest ?? 0;
                this.match.playerScore = this._isTeamBLocal() ? scoreB : scoreA;
                this.match.aiScore = this._isTeamBLocal() ? scoreA : scoreB;
                this.match.servingTeam = room.servingTeam || 'A';
                this.match.activeServerSlot = room.activeServerSlot || (this.online.format === '2v2' ? 'a1' : 'host');
                if (room.courtSides) this.match.courtSides = { ...room.courtSides };
                this._updateScoreHUD();
                const target = this.online.targetPoints || 21;
                const pS = this.match.playerScore;
                const aS = this.match.aiScore;
                const weWonPoint = (room.lastPointBanner && room.lastPointBanner.winnerTeam === this._myTeam());
                if (!this.match.deuceAnnounced && pS >= target - 1 && aS >= target - 1 && pS === aS) {
                    this.match.deuceAnnounced = true;
                    AudioModule.playDeuceChime();
                } else {
                    AudioModule.playScore(!!weWonPoint);
                }
                this.showFeedback(
                    weWonPoint ? '+1 ĐIỂM ĐỘI BẠN!' : 'ĐỘI BẠN MẤT ĐIỂM',
                    (room.lastPointBanner && room.lastPointBanner.reason) || '',
                    weWonPoint ? '#2bb084' : '#d46060'
                );
                if (room.status === 'finished') {
                    this._clearMatchTimers(false);
                    const weWonMatch = room.winnerTeam === this._myTeam();
                    this._dom['over-title'].textContent = weWonMatch ? 'ĐỘI BẠN CHIẾN THẮNG!' : 'THUA CUỘC — THỬ LẠI NHÉ!';
                    this._dom['over-title'].style.color = weWonMatch ? '#54bf98' : '#d68585';
                    this._dom['over-score-summary'].textContent = `Tỉ số chung cuộc: ${this.match.playerScore} - ${this.match.aiScore} (Online ${this.online.format.toUpperCase()})`;
                    const remStatus = this._dom['over-rematch-status'];
                    remStatus.style.display = 'block';
                    remStatus.textContent = this.online.isHost ? 'Bấm "Đấu lại ngay" để mở ván mới.' : 'Đang chờ chủ phòng mở ván mới...';
                    document.getElementById('btn-over-rematch').style.display = this.online.isHost ? '' : 'none';
                    this.openOverlay('matchover');
                    return;
                }
                if (this.onlinePointResetTimer !== null) {
                    clearTimeout(this.onlinePointResetTimer);
                    this.onlinePointResetTimer = null;
                }
                const sessionId = this._matchSessionId;
                const expectedPointSeq = this.online.lastPointSeq;
                const expectedMatchNonce = this.online.lastMatchNonce;
                this.onlinePointResetTimer = setTimeout(() => {
                    this.onlinePointResetTimer = null;
                    if (
                        this._matchSessionId === sessionId &&
                        this.online.active &&
                        this.online.room &&
                        this.online.room.status === 'playing' &&
                        (this.online.room.matchNonce || 0) === expectedMatchNonce &&
                        this.online.lastPointSeq === expectedPointSeq &&
                        this.match.phase === 'point_pause'
                    ) {
                        this.resetPoint(this.match.activeServerSlot, false, false);
                    }
                }, 900);
            }

            if (room.status === 'finished' && prevStatus === 'finished' && room.guestRematchReady) {
                const remStatus = this._dom['over-rematch-status'];
                if (remStatus) remStatus.textContent = 'Đối thủ sẵn sàng đấu lại!';
            }
        },

        _handleRemotePlayerState(slotId, st) {
            const act = this.actors[slotId];
            if (!act || !st) return;
            const loc = this._toLocal(st.x || 0, st.z || 0);
            const velL = this._toLocalVec({ x: st.vx || 0, y: 0, z: st.vz || 0 });
            act.netX = loc.x;
            act.netZ = loc.z;
            act.netVx = velL.x;
            act.netVz = velL.z;
            act.netJumpY = st.jumpY || 0;
            if ((st.swingSeq || 0) > (act.lastSwingSeq || 0)) {
                act.lastSwingSeq = st.swingSeq;
                act.swingKind = st.swingKind || 'ready';
                act.swingTimer = (st.swingKind === 'smash' || st.swingKind === 'jump_smash' || st.swingKind === 'net_kill') ? 0.32 : 0.24;
            }
        },

        _broadcastLocalState(force = false) {
            if (!this.online.active || !this.online.roomId || !this.online.mySlot || !window.OnlineBackend) return;
            const now = performance.now();
            if (!force && now - this.online.lastSendTs < 90) return;
            this.online.lastSendTs = now;
            const p = this.player;
            const wp = this._toWorld(p.x, p.z);
            const wv = this._toWorldVec({ x: p.vx, y: 0, z: p.vz });
            window.OnlineBackend.writePlayerState(this.online.roomId, this.online.mySlot, {
                x: Number(wp.x.toFixed(3)),
                z: Number(wp.z.toFixed(3)),
                vx: Number(wv.x.toFixed(2)),
                vz: Number(wv.z.toFixed(2)),
                jumpY: Number(p.jumpY.toFixed(3)),
                swingSeq: this.online.mySwingSeq,
                swingKind: p.swingKind || 'ready',
                updatedAt: Date.now()
            });
        },

        _broadcastBotStates(force = false) {
            if (!this.online.active || !this.online.isHost || !window.OnlineBackend) return;
            const now = performance.now();
            if (!force && now - this.online.lastBotSendTs < 105) return;
            this.online.lastBotSendTs = now;
            Object.values(this.actors).forEach((act) => {
                if (!act.isBot) return;
                window.OnlineBackend.writePlayerState(this.online.roomId, act.slotId, {
                    x: Number(act.x.toFixed(3)),
                    z: Number(act.z.toFixed(3)),
                    vx: Number(act.vx.toFixed(2)),
                    vz: Number(act.vz.toFixed(2)),
                    jumpY: Number((act.jumpY || 0).toFixed(3)),
                    swingSeq: act.lastSwingSeq || 0,
                    swingKind: act.swingKind || 'ready',
                    updatedAt: Date.now()
                });
            });
        },

        _publishOnlineShot(bySlot, posLocal, velLocal, kind, isHeavy, isServe) {
            if (!this.online.active || !this.online.roomId || !window.OnlineBackend) return;
            const wp = this._toWorld(posLocal.x, posLocal.z);
            const wv = this._toWorldVec(velLocal);
            const byTeam = (bySlot === 'host' || bySlot.startsWith('a')) ? 'A' : 'B';
            const nextSeq = Math.max(this.online.lastShotSeq, (this.online.room && this.online.room.shotSeq) || 0) + 1;
            this.online.lastShotSeq = nextSeq;
            window.OnlineBackend.updateRoom(this.online.roomId, {
                shotSeq: nextSeq,
                rallyCount: this.match.rallyCount,
                phase: 'RALLY',
                lastShot: {
                    bySlot,
                    byTeam,
                    px: Number(wp.x.toFixed(3)),
                    py: Number(posLocal.y.toFixed(3)),
                    pz: Number(wp.z.toFixed(3)),
                    vx: Number(wv.x.toFixed(3)),
                    vy: Number(wv.y.toFixed(3)),
                    vz: Number(wv.z.toFixed(3)),
                    kind,
                    isHeavy: !!isHeavy,
                    isServe: !!isServe,
                    at: Date.now()
                },
                updatedAt: Date.now()
            }).catch(() => {});
        },

        _publishOnlinePoint(winnerTeam, reasonText) {
            if (!this.online.active || !this.online.isHost || !this.online.roomId || !window.OnlineBackend) return;
            if (this.match.phase === 'point_pause') return;
            this.match.phase = 'point_pause';
            this.shuttle.inFlight = false;
            this._setSlowMo(false);

            const prevA = this.match.playerScore;
            const prevB = this.match.aiScore;
            const newA = prevA + (winnerTeam === 'A' ? 1 : 0);
            const newB = prevB + (winnerTeam === 'B' ? 1 : 0);
            const target = this.online.targetPoints || 21;
            const cap = target === 21 ? 30 : 15;
            const wonA = (newA >= target && newA - newB >= 2) || newA >= cap;
            const wonB = (newB >= target && newB - newA >= 2) || newB >= cap;

            this.match.playerScore = newA;
            this.match.aiScore = newB;
            this._rotateDoublesCourtOnPoint(winnerTeam);
            this._updateScoreHUD();

            if (!this.match.deuceAnnounced && newA >= target - 1 && newB >= target - 1 && newA === newB) {
                this.match.deuceAnnounced = true;
                AudioModule.playDeuceChime();
            } else {
                AudioModule.playScore(winnerTeam === 'A');
            }

            const nextPointSeq = Math.max(this.online.lastPointSeq, (this.online.room && this.online.room.pointSeq) || 0) + 1;
            this.online.lastPointSeq = nextPointSeq;
            const patch = {
                scoreA: newA,
                scoreB: newB,
                scoreHost: newA,
                scoreGuest: newB,
                servingTeam: this.match.servingTeam,
                server: this.match.servingTeam === 'A' ? 'host' : 'guest',
                activeServerSlot: this.match.activeServerSlot,
                courtSides: { ...this.match.courtSides },
                rallyCount: 0,
                phase: 'SERVE',
                pointSeq: nextPointSeq,
                lastPointBanner: { winnerTeam, reason: reasonText, at: Date.now() },
                status: (wonA || wonB) ? 'finished' : 'playing',
                winnerTeam: wonA ? 'A' : (wonB ? 'B' : null),
                winnerRole: wonA ? 'host' : (wonB ? 'guest' : null),
                updatedAt: Date.now()
            };
            window.OnlineBackend.updateRoom(this.online.roomId, patch).catch(() => {});

            if (wonA || wonB) {
                this._clearMatchTimers(false);
                this._dom['over-title'].textContent = wonA ? 'ĐỘI BẠN CHIẾN THẮNG!' : 'THUA CUỘC — THỬ LẠI NHÉ!';
                this._dom['over-title'].style.color = wonA ? '#54bf98' : '#d68585';
                this._dom['over-score-summary'].textContent = `Tỉ số chung cuộc: ${newA} - ${newB} (Online ${this.online.format.toUpperCase()})`;
                this._dom['over-rematch-status'].style.display = 'block';
                this._dom['over-rematch-status'].textContent = 'Bấm "Đấu lại ngay" để mở ván mới.';
                document.getElementById('btn-over-rematch').style.display = '';
                this.openOverlay('matchover');
            } else {
                this.showFeedback(winnerTeam === 'A' ? '+1 ĐIỂM ĐỘI BẠN!' : 'ĐỐI THỦ GHI ĐIỂM', reasonText, winnerTeam === 'A' ? '#2bb084' : '#d46060');
                if (this.onlinePointResetTimer !== null) {
                    clearTimeout(this.onlinePointResetTimer);
                    this.onlinePointResetTimer = null;
                }
                const sessionId = this._matchSessionId;
                const expectedPointSeq = this.online.lastPointSeq;
                const expectedMatchNonce = this.online.lastMatchNonce;
                this.onlinePointResetTimer = setTimeout(() => {
                    this.onlinePointResetTimer = null;
                    if (
                        this._matchSessionId === sessionId &&
                        this.online.active &&
                        this.online.room &&
                        this.online.room.status === 'playing' &&
                        (this.online.room.matchNonce || 0) === expectedMatchNonce &&
                        this.online.lastPointSeq === expectedPointSeq &&
                        this.match.phase === 'point_pause'
                    ) {
                        this.resetPoint(this.match.activeServerSlot, false, false);
                    }
                }, 900);
            }
        },

        async _requestOnlineRematch() {
            if (!this.online.roomId || !window.OnlineBackend) return;
            if (this.online.isHost) {
                await this._startOnlineMatchAsHost();
            } else {
                await window.OnlineBackend.updateRoom(this.online.roomId, { guestRematchReady: true, updatedAt: Date.now() }).catch(() => {});
                this._dom['over-rematch-status'].textContent = 'Đã báo sẵn sàng — chờ chủ phòng mở ván mới!';
            }
        },

        async _leaveOnlineRoom(returnMenu = false, skipBackend = false) {
            this._clearMatchTimers(true);
            const roomId = this.online.roomId;
            const slotId = this.online.mySlot;
            const isHost = this.online.isHost;
            const fmt = this.online.format;
            const status = this.online.room ? this.online.room.status : 'waiting';

            if (window.OnlineBackend) {
                window.OnlineBackend.unwatchAll();
                if (!skipBackend && roomId) {
                    await window.OnlineBackend.leaveRoom(roomId, slotId, isHost, status, fmt).catch(() => {});
                }
            }
            this.online.active = false;
            this.online.roomId = '';
            this.online.roomCode = '';
            this.online.room = null;
            this.online.mySlot = null;
            this.actors = {};
            SceneModule.clearExtraActors();
            document.getElementById('btn-over-rematch').style.display = '';

            if (returnMenu) {
                this.goToMenu();
            } else {
                document.getElementById('online-view-room').style.display = 'none';
                document.getElementById('online-view-lobby').style.display = 'flex';
                this._watchOpenOnlineRooms();
            }
        }
    };

    window.addEventListener('load', () => {
        try {
            App.init();
        } catch (err) {
            console.error('Lỗi khởi tạo LỒNg Câu 3D:', err);
        }
    });
})();
