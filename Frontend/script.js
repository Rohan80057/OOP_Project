// This is the final, complete script for your LOGIN PAGE.

// PART 1: VISUALS - THE ANIMATED BACKGROUND
const bg = document.getElementById('bg');
const g = document.getElementById('glass');
const s = new SimplexNoise();
let W = innerWidth, H = innerHeight;
// ... (all the visual code remains the same, no errors there) ...
if(bg && g) { // Ensure canvas elements exist before running animation
    bg.width = W; bg.height = H;
    const bCtx = bg.getContext('2d');
    let gCtx = g.getContext('2d');
    const cw = 12, sp = 6;
    let nCandles = Math.ceil(W / (cw + sp)) + 40;
    let candles = [], t = 0;
    function genNorm(prev = 0.5) { const a = s.noise2D(t * 0.12, 0) * 0.5 + 0.5; const b = s.noise2D(t * 0.6, 20) * 0.25 + 0.5; const v = (a * 0.75 + b * 0.25) * 0.96 + prev * 0.04; t += 0.08; return Math.min(0.99, Math.max(0.01, v)); }
    function yMap(norm) { const top = 18, bot = H - 18; return top + (1 - norm) * (bot - top); }
    function init() { W = innerWidth; H = innerHeight; bg.width = W; bg.height = H; nCandles = Math.ceil(W / (cw + sp)) + 40; candles = []; let prev = 0.5; for (let i = 0; i < nCandles; i++) { const o = genNorm(prev); prev = o; const c = genNorm(prev); prev = c; const high = Math.max(o, c) + Math.abs(s.noise2D(i * 0.1, t) * 0.03); const low = Math.min(o, c) - Math.abs(s.noise2D(i * 0.12, t + 5) * 0.03); candles.push({ o, c, high: Math.min(0.99, high), low: Math.max(0.01, low) }); } sizeGlass(); }
    function draw() { bCtx.clearRect(0, 0, W, H); const ggrad = bCtx.createLinearGradient(0, 0, 0, H); ggrad.addColorStop(0, '#051016'); ggrad.addColorStop(1, '#071827'); bCtx.fillStyle = ggrad; bCtx.fillRect(0, 0, W, H); bCtx.strokeStyle = 'rgba(255,255,255,0.03)'; bCtx.lineWidth = 1; const gs = 60; bCtx.beginPath(); for (let x = 0; x < W; x += gs) { bCtx.moveTo(x, 0); bCtx.lineTo(x, H); } for (let y = 0; y < H; y += gs) { bCtx.moveTo(0, y); bCtx.lineTo(W, y); } bCtx.stroke(); for (let i = 0; i < candles.length; i++) { const c = candles[i]; const x = i * (cw + sp); const ox = yMap(c.o), cx = yMap(c.c), hx = yMap(c.high), lx = yMap(c.low); const up = c.c >= c.o; bCtx.strokeStyle = up ? '#26A69A' : '#EF5350'; bCtx.fillStyle = up ? '#26A69A' : '#EF5350'; bCtx.lineWidth = 2; bCtx.beginPath(); bCtx.moveTo(x + cw / 2, hx); bCtx.lineTo(x + cw / 2, lx); bCtx.stroke(); const by = Math.min(ox, cx); let bh = Math.max(1, Math.abs(ox - cx)); bCtx.fillRect(x, by, cw, bh); } drawMA(10, '#2ad1c0'); drawMA(30, '#2a9df0'); }
    function drawMA(period, color) { if (candles.length === 0) return; bCtx.beginPath(); bCtx.lineWidth = 2.2; bCtx.strokeStyle = color; for (let i = 0; i < candles.length; i++) { const start = Math.max(0, i - period + 1); let sum = 0; for (let j = start; j <= i; j++) sum += candles[j].c; const avg = sum / (i - start + 1); const x = i * (cw + sp) + cw / 2; const y = yMap(avg); if (i === 0) bCtx.moveTo(x, y); else bCtx.lineTo(x, y); } bCtx.stroke(); }
    function step() { if (candles.length === 0) return; candles.shift(); const prevNorm = candles[candles.length - 1].c; const o = genNorm(prevNorm); const c = genNorm(o); const high = Math.min(0.995, Math.max(o, c) + Math.abs(s.noise2D(t * 0.3, 1) * 0.03)); const low = Math.max(0.005, Math.min(o, c) - Math.abs(s.noise2D(t * 0.32, 2) * 0.03)); candles.push({ o, c, high, low }); draw(); renderGlass(); requestAnimationFrame(step); }
    function cardRect() { const card = document.querySelector('.card'); if (!card) return { l: 0, t: 0, w: 0, h: 0 }; const r = card.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }
    function sizeGlass() { if (!g) return; const rect = cardRect(); g.style.width = rect.w + 'px'; g.style.height = rect.h + 'px'; g.width = rect.w; g.height = rect.h; gCtx = g.getContext('2d'); }
    function renderGlass() { if (!gCtx) return; const r = cardRect(); if (r.w <= 0 || r.h <= 0) return; try { const src = bCtx.getImageData(r.l, r.t, r.w, r.h); const dst = gCtx.createImageData(r.w, r.h); const dispBase = Math.max(6, Math.round(r.w * 0.01)); const tsec = performance.now() / 1000; for (let y = 0; y < r.h; y++) { const wave = Math.sin((y / 30) + tsec * 1.4) * dispBase; const noise = s.noise2D(y * 0.02, tsec * 0.6) * 2; const shift = Math.round(wave + noise); for (let x = 0; x < r.w; x++) { const sx = Math.min(r.w - 1, Math.max(0, x + shift)); const si = (y * r.w + sx) * 4, di = (y * r.w + x) * 4; dst.data[di] = src.data[si]; dst.data[di + 1] = src.data[si + 1]; dst.data[di + 2] = src.data[si + 2]; dst.data[di + 3] = Math.round(src.data[si + 3] * 0.88); } } const off = document.createElement('canvas'); off.width = r.w; off.height = r.h; const offCtx = off.getContext('2d'); offCtx.putImageData(dst, 0, 0); gCtx.clearRect(0, 0, g.width, g.height); gCtx.save(); gCtx.filter = 'blur(6px) saturate(120%)'; gCtx.drawImage(off, 0, 0, r.w, r.h, 0, 0, g.width, g.height); gCtx.restore(); const grd = gCtx.createLinearGradient(0, 0, g.width, g.height); grd.addColorStop(0, 'rgba(16,167,176,0.03)'); grd.addColorStop(1, 'rgba(42,157,240,0.02)'); gCtx.fillStyle = grd; gCtx.fillRect(0, 0, g.width, g.height); gCtx.strokeStyle = 'rgba(255,255,255,0.02)'; gCtx.lineWidth = 1; roundRect(gCtx, 0.5, 0.5, g.width - 1, g.height - 1, 16); gCtx.stroke(); } catch (e) { } }
    function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    init(); draw(); renderGlass(); window.addEventListener('resize', () => { init(); sizeGlass(); draw(); renderGlass(); }); requestAnimationFrame(step);
}

// PART 2: FORM INTERACTIVITY & API CALLS
const API_BASE_URL = 'http://localhost:7071';
const pwToggle = document.getElementById("pwToggle");
const pwField = document.getElementById("pwField");
const pwIcon = document.getElementById("pwIcon");
if (pwToggle && pwField && pwIcon) {
    pwToggle.addEventListener("click", () => {
        const isHidden = pwField.type === "password";
        pwField.type = isHidden ? "text" : "password";
        pwIcon.classList.toggle("fa-eye");
        pwIcon.classList.toggle("fa-eye-slash");
    });
}
document.querySelectorAll(".inp input").forEach((input) => {
    input.addEventListener("focus", () => { input.classList.add("active"); });
    input.addEventListener("blur", () => { if (input.value.trim() === "") { input.classList.remove("active"); } });
});

const loginForm = document.querySelector(".frm");
if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("emailField").value.trim();
        const password = document.getElementById("pwField").value.trim();
        if (!email || !password) return alert("Please enter both email and password.");

        fetch(`${API_BASE_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(response => {
            if (!response.ok) return response.text().then(text => { throw new Error(text) });
            return response.json();
        })
        .then(data => {
            console.log("Login successful:", data);
            sessionStorage.setItem('loggedInUser', data.email);
            window.location.href = 'dashboard.html';
        })
        .catch(error => alert(`Login failed: ${error.message}`));
    });
}