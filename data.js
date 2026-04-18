const nama = "GANENDRA DWIPANTARA";
let usia = 12;

// ==========================================
// JAM - Selalu tampilkan WIB (UTC+7)
// ==========================================
function getWIBDate() {
    const now = new Date();
    // Offset WIB = UTC+7 → tambah 7 jam dalam milidetik
    return new Date(now.getTime() + (7 * 60 * 60 * 1000));
}

function updateClock() {
    const clock = document.getElementById("mc-clock");
    if (!clock) return;
    const wib = getWIBDate();
    const h = String(wib.getUTCHours()).padStart(2, '0');
    const m = String(wib.getUTCMinutes()).padStart(2, '0');
    const s = String(wib.getUTCSeconds()).padStart(2, '0');
    clock.innerText = `${h}:${m}:${s} WIB`;
}
setInterval(updateClock, 1000);
updateClock();

// ==========================================
// CLICK SOUND
// ==========================================
function playClick() {
    const clickSound = new Audio("click.mp3");
    clickSound.volume = 0.5;
    clickSound.play().catch(e => console.log("Audio blocked (perlu interaksi dulu):", e));
}

document.querySelectorAll(".li-navbar, .btn-social, .btn-wa, .settings-btn, .hotbar-slot")
    .forEach((el) => el.addEventListener("click", playClick));

// ==========================================
// ACHIEVEMENT SYSTEM
// ==========================================
function showAchievement(name) {
    const box = document.getElementById("achievement-box");
    const nameElem = document.getElementById("ach-name");
    if (box && nameElem && !localStorage.getItem("ach_" + name)) {
        nameElem.innerText = name;
        box.classList.add("show");
        new Audio("click.mp3").play().catch(() => { });
        localStorage.setItem("ach_" + name, "true");
        setTimeout(() => box.classList.remove("show"), 5000);
    }
}

function toggleAchievement(button) {
    const textContainer = button.closest('.text');
    if (!textContainer) return;
    const details = textContainer.querySelector('.achievement-details');
    if (!details) return;
    const isHidden = details.style.display === 'none' || details.style.display === '';
    details.style.display = isHidden ? 'block' : 'none';
    button.textContent = isHidden ? 'SHOW LESS ↑' : 'READ MORE ↓';
    playClick();
}

// ==========================================
// STATUS ONLINE/OFFLINE
// ==========================================
function updateRedstoneStatus() {
    const lamp = document.getElementById('redstone-lamp');
    const text = document.getElementById('status-text');
    if (!lamp || !text) return;

    const wib = getWIBDate();
    const day = wib.getUTCDay(); // 0=Minggu, 1=Senin … 5=Jumat, 6=Sabtu
    const currentTime = wib.getUTCHours() + (wib.getUTCMinutes() / 60);

    // Online: Senin-Jumat, 15:30-20:00 WIB
    const isOnline = day >= 1 && day <= 5 && currentTime >= 15.5 && currentTime <= 20.0;

    lamp.style.background = isOnline ? "#ff0000" : "#550000";
    lamp.style.boxShadow = isOnline ? "0 0 15px #ff0000, 0 0 5px #ffffff" : "none";
    text.innerText = isOnline ? "GANENDRA IS ONLINE!" : "OFFLINE - LEAVE A MESSAGE";
    text.style.color = isOnline ? "#55ff55" : "#aaa";
}

// ==========================================
// GUESTBOOK
// ==========================================
function addGuestbook() {
    const input = document.getElementById('guest-msg');
    if (!input) return;
    const msg = input.value.trim();
    if (!msg) return;

    const saved = JSON.parse(localStorage.getItem('guestbook') || '[]');
    saved.push({
        msg: msg,
        time: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
    });
    localStorage.setItem('guestbook', JSON.stringify(saved));
    input.value = '';

    loadGuestbook();
    playClick();
    showAchievement("Sign Placed! 🪵");
}

function loadGuestbook() {
    const list = document.getElementById('guestbook-list');
    if (!list) return;
    const saved = JSON.parse(localStorage.getItem('guestbook') || '[]');
    list.innerHTML = '';

    saved.reverse().forEach((entry, i) => {
        // Fallback jika data di localStorage masih versi lama (hanya string, bukan object)
        const msgText = entry.msg !== undefined ? entry.msg : entry;
        const timeText = entry.time !== undefined ? entry.time : 'Waktu tidak tercatat';

        const card = document.createElement('div');
        card.className = "sign-board"; // Mempertahankan class sign-board agar CSS tetap jalan
        card.style.cssText = 'background: #1e1e1e; border: 2px solid #000; padding: 10px; max-width: 250px; border-radius: 4px; font-size: 10px; margin-bottom: 8px;';
        card.innerHTML = `
            <p style="margin: 0 0 5px 0; color: #55ff55;"><strong>✉️ ENTRY #${saved.length - i}</strong></p>
            <p style="margin: 0 0 5px 0; color: #fff; word-wrap: break-word;">${msgText.substring(0, 100)}</p>
            <p style="margin: 0; color: #888; font-size: 8px;">${timeText}</p>
        `;
        list.appendChild(card);
    });
}

// Load guestbook di awal
setTimeout(() => loadGuestbook(), 100);


// ==========================================
// PORTAL TRANSITION
// ==========================================
const portalOverlay = document.createElement("div");
portalOverlay.className = "nether-portal-overlay";
document.body.appendChild(portalOverlay);

const portalStyle = document.createElement("style");
portalStyle.textContent = `
    .nether-portal-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background-size: cover; background-position: center;
      opacity: 0; pointer-events: none; z-index: 999999;
      transition: opacity 1.5s ease-in; mix-blend-mode: hard-light;
    }
    .nether-portal-overlay.active { opacity: 0.9; pointer-events: all; }
    .portal-nausea { animation: nauseaWarp 2s ease-in-out forwards; }
    @keyframes nauseaWarp {
      0%   { transform: scale(1)    rotate(0deg);  filter: blur(0px); }
      25%  { transform: scale(1.05) rotate(1deg); }
      75%  { transform: scale(1.15) rotate(-2deg); filter: blur(3px); }
      100% { transform: scale(1.5)  rotate(1deg);  filter: blur(6px); opacity: 0; }
    }
`;
document.head.appendChild(portalStyle);

const container = document.querySelector(".container");

function showLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.add('show');
    }
}

function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.remove('show');
    }
}

document.querySelectorAll(".a-navbar").forEach(link => {
    link.addEventListener("click", function (e) {
        const targetUrl = this.getAttribute("href");
        if (targetUrl && !targetUrl.startsWith('#')) {
            e.preventDefault();
            playClick();
            showLoadingScreen();
            portalOverlay.classList.add("active");
            if (container) container.classList.add("portal-nausea");
            setTimeout(() => { window.location.href = targetUrl; }, 1800);
        }
    });
});

window.addEventListener('load', () => {
    hideLoadingScreen();
    document.querySelectorAll(".hotbar-slot").forEach(link => {
        const href = link.getAttribute("href");
        if (href && href.includes('.html')) {
            link.addEventListener("click", function (e) {
                e.preventDefault();
                playClick();
                showLoadingScreen();
                portalOverlay.classList.add("active");
                if (container) container.classList.add("portal-nausea");
                setTimeout(() => { window.location.href = href; }, 1800);
            });
        }
    });
});

// Animasi masuk halaman
portalOverlay.classList.add("active");
if (container) {
    container.style.transform = "scale(1.3) rotate(-1deg)";
    container.style.filter = "blur(5px)";
}
setTimeout(() => {
    portalOverlay.style.transition = "opacity 1.5s ease-out";
    portalOverlay.classList.remove("active");
    if (container) {
        container.style.transition = "all 1.5s ease-out";
        container.style.transform = "scale(1) rotate(0deg)";
        container.style.filter = "blur(0px)";
    }
}, 50);

// ==========================================
// INITIALIZATION
// ==========================================
function initPage() {
    loadGuestbook(); // Menggantikan renderGuestbook() yang sudah dihapus
    updateRedstoneStatus();
    setInterval(updateRedstoneStatus, 60000);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
} else {
    initPage();
}

// ==========================================
// MUSIC PLAYER
// ==========================================
const playlist = [
    { name: "wave to earth - bad", file: "w2e-bad.mp3" },
    { name: "wave to earth - seasons", file: "w2e-seasons.mp3" },
    { name: "wave to earth - love.", file: "w2e-love.mp3" }
];

let currentTrack = parseInt(localStorage.getItem('mc_track') || '0');
let isPlaying = localStorage.getItem('mc_playing') === 'true';

const songTitle = document.getElementById("song-title");
const playBtn = document.getElementById("play-btn");
const discIcon = document.getElementById("disc-icon");

if (songTitle) songTitle.innerText = playlist[currentTrack].name;
if (isPlaying) {
    if (playBtn) playBtn.innerText = "⏸ PAUSE";
    if (discIcon) discIcon.classList.add("spinning");
} else {
    if (playBtn) playBtn.innerText = "▶ PLAY";
    if (discIcon) discIcon.classList.remove("spinning");
}

function loadSong(index) {
    currentTrack = index;
    const track = playlist[index];

    localStorage.setItem('mc_track', index);
    localStorage.setItem('mc_playing', 'true');

    if (songTitle) songTitle.innerText = track.name;

    if (window.parent && window.parent.controlMusic) {
        window.parent.controlMusic('change', track.file);
        isPlaying = true;
        if (playBtn) playBtn.innerText = "⏸ PAUSE";
        if (discIcon) discIcon.classList.add("spinning");
    }
}

function toggleMusic() {
    if (window.parent && window.parent.controlMusic) {
        if (isPlaying) {
            window.parent.controlMusic('pause');
            if (playBtn) playBtn.innerText = "▶ PLAY";
            if (discIcon) discIcon.classList.remove("spinning");
        } else {
            window.parent.controlMusic('play');
            if (playBtn) playBtn.innerText = "⏸ PAUSE";
            if (discIcon) discIcon.classList.add("spinning");
        }
        isPlaying = !isPlaying;
        localStorage.setItem('mc_playing', isPlaying);
    }
}

function nextSong() {
    currentTrack = (currentTrack + 1) % playlist.length;
    loadSong(currentTrack);
}

function prevSong() {
    currentTrack = (currentTrack - 1 + playlist.length) % playlist.length;
    loadSong(currentTrack);
}