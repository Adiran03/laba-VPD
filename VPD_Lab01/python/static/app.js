const SVG = {
    play: '<svg class="ico ico-fill" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg class="ico ico-fill" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    heart: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 20.5s-7-4.4-9-8.8C1.4 8.2 3.8 4.5 7.5 4.5c2 0 3.6 1 4.5 2.4.9-1.4 2.5-2.4 4.5-2.4 3.7 0 6.1 3.7 4.5 7.2-2 4.4-9 8.8-9 8.8Z"/></svg>',
    heartFill: '<svg class="ico ico-fill" viewBox="0 0 24 24"><path d="M12 20.5s-7-4.4-9-8.8C1.4 8.2 3.8 4.5 7.5 4.5c2 0 3.6 1 4.5 2.4.9-1.4 2.5-2.4 4.5-2.4 3.7 0 6.1 3.7 4.5 7.2-2 4.4-9 8.8-9 8.8Z"/></svg>',
    plus: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    volOn: '<svg class="ico" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
    volOff: '<svg class="ico" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5ZM22 9l-6 6M16 9l6 6"/></svg>'
};

// Двойной аудио-буфер для переключения без задержек
const audioA = document.getElementById("audio-a");
const audioB = document.getElementById("audio-b");
let activeAudio = audioA;
let standbyAudio = audioB;
let preloadedVideoId = null;

let queue = [];
let currentIndex = -1;
let currentMode = "wave"; // wave | search | likes | playlist
let activePlaylistId = null;
let trackForPlaylist = null;
let volumeLevel = 0.8;
let hudTimeout = null;
let searchTimer = null;
let searchSeq = 0;

function esc(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function fmtTime(sec) {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
}

function showHud(text) {
    const hud = document.getElementById("hud-toast");
    hud.textContent = text;
    hud.classList.remove("hidden");
    clearTimeout(hudTimeout);
    hudTimeout = setTimeout(() => hud.classList.add("hidden"), 1300);
}

// Предзагрузка ссылок на сервере и буферизация следующего трека в standbyAudio
function prefetchNextTracks(idx) {
    if (!queue.length) return;
    const ids = [];
    for (let i = 0; i <= 4; i++) {
        const t = queue[(idx + i) % queue.length];
        if (t) ids.push(t.video_id);
    }
    if (ids.length) {
        fetch("/api/prefetch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ video_ids: ids })
        }).catch(() => {});
    }

    const nextIdx = (idx + 1) % queue.length;
    const nextTrack = queue[nextIdx];
    if (nextTrack && nextTrack.video_id !== queue[idx]?.video_id && preloadedVideoId !== nextTrack.video_id) {
        preloadedVideoId = nextTrack.video_id;
        standbyAudio.pause();
        standbyAudio.src = `/api/stream/${nextTrack.video_id}`;
        standbyAudio.volume = volumeLevel;
        standbyAudio.load();
    }
}

function bindAudioEvents(el) {
    el.ontimeupdate = () => {
        if (el !== activeAudio || !el.duration) return;
        const pct = (el.currentTime / el.duration) * 100;
        document.getElementById("seek-bar").value = pct;
        document.getElementById("cur-time").textContent = fmtTime(el.currentTime);
        document.getElementById("tot-time").textContent = fmtTime(el.duration);
    };
    el.onended = () => {
        if (el === activeAudio) nextTrack();
    };
    el.onplay = () => {
        if (el === activeAudio) updateCenterUI();
    };
    el.onpause = () => {
        if (el === activeAudio) updateCenterUI();
    };
}
bindAudioEvents(audioA);
bindAudioEvents(audioB);

function updateCenterUI() {
    const track = queue[currentIndex];
    const playBtn = document.getElementById("play-pause-btn");
    const likeBtn = document.getElementById("like-btn");

    if (!track) {
        playBtn.innerHTML = SVG.play;
        return;
    }

    const isPlaying = !activeAudio.paused && !!activeAudio.src;
    playBtn.innerHTML = isPlaying ? SVG.pause : SVG.play;

    document.getElementById("center-title").textContent = track.title;
    document.getElementById("center-artist").textContent = track.artist;
    document.getElementById("cover-img").src = track.thumbnail || "https://via.placeholder.com/72/0d0e12/7ee8fa?text=♪";

    likeBtn.classList.toggle("liked", !!track.liked);
    likeBtn.innerHTML = `${track.liked ? SVG.heartFill : SVG.heart}<span>${track.liked ? "В любимом" : "Нравится"}</span>`;

    // Media Session для аппаратных клавиш клавиатуры
    if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: track.title,
            artist: track.artist,
            artwork: track.thumbnail ? [{ src: track.thumbnail }] : []
        });
    }
}

// Запуск трека (использует готовый standbyAudio при совпадении для старта без задержки)
function playAt(idx) {
    if (idx < 0 || idx >= queue.length) return;
    currentIndex = idx;
    const track = queue[idx];

    activeAudio.pause();

    if (preloadedVideoId === track.video_id && standbyAudio.src) {
        // Мгновенный обмен буферов!
        const temp = activeAudio;
        activeAudio = standbyAudio;
        standbyAudio = temp;
        preloadedVideoId = null;
        activeAudio.volume = volumeLevel;
        activeAudio.currentTime = 0;
        activeAudio.play().catch(() => {});
    } else {
        activeAudio.src = `/api/stream/${track.video_id}`;
        activeAudio.volume = volumeLevel;
        activeAudio.play().catch(() => {});
    }

    document.getElementById("seek-bar").value = 0;
    document.getElementById("cur-time").textContent = "0:00";
    document.getElementById("tot-time").textContent = track.duration || "0:00";

    updateCenterUI();
    prefetchNextTracks(idx);
    highlightActiveRow();
}

function togglePlay() {
    if (!activeAudio.src && queue.length > 0) {
        playAt(currentIndex >= 0 ? currentIndex : 0);
        return;
    }
    if (!activeAudio.src) return;
    if (activeAudio.paused) {
        activeAudio.play().catch(() => {});
    } else {
        activeAudio.pause();
    }
}

function nextTrack() {
    if (!queue.length) return;
    const nextIdx = (currentIndex + 1) % queue.length;
    playAt(nextIdx);
}

function prevTrack() {
    if (!queue.length) return;
    if (activeAudio.currentTime > 4) {
        activeAudio.currentTime = 0;
        return;
    }
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    playAt(prevIdx);
}

// Кнопки управления
document.getElementById("play-pause-btn").onclick = togglePlay;
document.getElementById("next-btn").onclick = nextTrack;
document.getElementById("prev-btn").onclick = prevTrack;

// Перемотка и громкость
document.getElementById("seek-bar").oninput = (e) => {
    if (activeAudio.duration) {
        activeAudio.currentTime = (e.target.value / 100) * activeAudio.duration;
    }
};

function applyVolume(val) {
    volumeLevel = Math.max(0, Math.min(1, val));
    activeAudio.volume = volumeLevel;
    standbyAudio.volume = volumeLevel;
    document.getElementById("volume-bar").value = Math.round(volumeLevel * 100);
    document.getElementById("mute-btn").innerHTML = volumeLevel === 0 ? SVG.volOff : SVG.volOn;
}

document.getElementById("volume-bar").oninput = (e) => applyVolume(e.target.value / 100);
document.getElementById("mute-btn").onclick = () => {
    applyVolume(volumeLevel > 0 ? 0 : 0.8);
    showHud(volumeLevel === 0 ? "Звук выключен" : `Громкость ${Math.round(volumeLevel * 100)}%`);
};

// Загрузка "Моей волны"
async function loadWave(autoPlay = false) {
    currentMode = "wave";
    activePlaylistId = null;
    setActiveNav("nav-wave");
    document.getElementById("mode-tag").textContent = "МОЯ ВОЛНА";

    const res = await fetch("/api/recommendations");
    const data = await res.json();
    queue = data.tracks || [];
    currentIndex = queue.length > 0 ? 0 : -1;
    preloadedVideoId = null;

    if (currentIndex >= 0) {
        updateCenterUI();
        prefetchNextTracks(0);
        if (autoPlay) playAt(0);
    }
}

// Панель Drawer (Поиск / Любимое / Плейлисты / Очередь)
function openDrawer(title, showPlChips = false) {
    document.getElementById("drawer-title").textContent = title;
    document.getElementById("drawer-panel").classList.remove("hidden");
    document.getElementById("playlists-chips").classList.toggle("hidden", !showPlChips);
    document.getElementById("drawer-create-pl-btn").classList.toggle("hidden", !showPlChips);
    document.getElementById("drawer-delete-pl-btn").classList.add("hidden");
    document.getElementById("artists-block").classList.add("hidden");
}

function closeDrawer() {
    document.getElementById("drawer-panel").classList.add("hidden");
}

document.getElementById("close-drawer-btn").onclick = closeDrawer;

function renderDrawerTracks(tracks, isPlaylist = false) {
    const container = document.getElementById("tracks-container");
    if (!tracks.length) {
        container.innerHTML = "<p style='color:#94a3b8;font-size:14px'>Ничего не найдено...</p>";
        return;
    }

    container.innerHTML = tracks.map((t, idx) => `
        <div class="track-item ${queue[currentIndex]?.video_id === t.video_id ? 'playing' : ''}" data-idx="${idx}">
            <div class="track-item-left">
                <img src="${esc(t.thumbnail || 'https://via.placeholder.com/44/0d0e12/7ee8fa')}" alt="">
                <div class="track-item-meta">
                    <div class="track-item-title">${esc(t.title)}</div>
                    <div class="track-item-artist">${esc(t.artist)}</div>
                </div>
            </div>
            <div class="track-item-right" onclick="event.stopPropagation()">
                <span class="track-dur">${esc(t.duration || '')}</span>
                <button class="row-btn ${t.liked ? 'liked' : ''}" onclick="toggleRowLike(${idx})" title="Нравится">
                    ${t.liked ? SVG.heartFill : SVG.heart}
                </button>
                <button class="row-btn" onclick="openAddModal(${idx})" title="В плейлист">
                    ${SVG.plus}
                </button>
                ${isPlaylist ? `<button class="row-btn" onclick="removeTrackFromPl('${esc(t.video_id)}')" title="Удалить">✕</button>` : ''}
            </div>
        </div>
    `).join("");

    container.querySelectorAll(".track-item").forEach(row => {
        row.onclick = () => {
            queue = tracks;
            preloadedVideoId = null;
            playAt(Number(row.dataset.idx));
            closeDrawer();
        };
    });
}

function highlightActiveRow() {
    const activeVid = queue[currentIndex]?.video_id;
    document.querySelectorAll(".track-item").forEach((el, idx) => {
        el.classList.toggle("playing", queue[idx]?.video_id === activeVid);
    });
}

// Поиск в реальном времени
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search-btn");

searchInput.addEventListener("input", (e) => {
    const q = e.target.value.trim();
    clearSearchBtn.classList.toggle("hidden", !q);
    clearTimeout(searchTimer);

    if (!q) {
        closeDrawer();
        return;
    }

    searchTimer = setTimeout(async () => {
        const reqId = ++searchSeq;
        setActiveNav(null);
        openDrawer(`Поиск: «${q}»`, false);
        document.getElementById("tracks-container").innerHTML = "<p style='color:#7ee8fa;font-size:14px'>Ищем треки и артистов...</p>";

        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (reqId !== searchSeq) return;

        const artistsBlock = document.getElementById("artists-block");
        const artistsRow = document.getElementById("artists-row");
        if (data.artists && data.artists.length > 0) {
            artistsBlock.classList.remove("hidden");
            artistsRow.innerHTML = data.artists.map(a => `
                <div class="artist-pill-card" data-name="${esc(a.name)}">
                    <img src="${esc(a.thumbnail || 'https://via.placeholder.com/40/0d0e12/7ee8fa')}" alt="">
                    <span>${esc(a.name)}</span>
                </div>
            `).join("");
            artistsRow.querySelectorAll(".artist-pill-card").forEach(card => {
                card.onclick = () => {
                    searchInput.value = card.dataset.name;
                    searchInput.dispatchEvent(new Event("input"));
                };
            });
        } else {
            artistsBlock.classList.add("hidden");
        }

        window._drawerTracks = data.tracks || [];
        renderDrawerTracks(window._drawerTracks, false);
    }, 320);
});

clearSearchBtn.onclick = () => {
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    closeDrawer();
};

document.getElementById("center-artist").onclick = () => {
    const artist = queue[currentIndex]?.artist;
    if (artist && artist !== "МУЗОН") {
        searchInput.value = artist.split(",")[0].trim();
        searchInput.dispatchEvent(new Event("input"));
    }
};

// Лайки
async function toggleLikeTrack(track) {
    if (!track) return;
    const res = await fetch("/api/likes/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(track)
    });
    const data = await res.json();
    track.liked = data.liked;
    updateCenterUI();
    showHud(track.liked ? "Добавлено в Любимое" : "Убрано из Любимого");
}

document.getElementById("like-btn").onclick = () => toggleLikeTrack(queue[currentIndex]);

async function toggleRowLike(idx) {
    const list = window._drawerTracks || queue;
    const track = list[idx];
    if (!track) return;
    await toggleLikeTrack(track);
    renderDrawerTracks(list, currentMode === "playlist");
}

// Любимое
async function openLikesDrawer() {
    currentMode = "likes";
    activePlaylistId = null;
    setActiveNav("nav-likes");
    openDrawer("Любимые треки", false);
    const res = await fetch("/api/likes");
    const data = await res.json();
    window._drawerTracks = data.tracks || [];
    renderDrawerTracks(window._drawerTracks, false);
}

// Плейлисты
async function openPlaylistsDrawer() {
    currentMode = "playlist";
    setActiveNav("nav-playlists");
    openDrawer("Мои плейлисты", true);

    const res = await fetch("/api/playlists");
    const data = await res.json();
    const chips = document.getElementById("playlists-chips");

    if (!data.playlists.length) {
        chips.innerHTML = "<span style='color:#94a3b8;font-size:13px'>Создай первый плейлист кнопкой справа ↑</span>";
        document.getElementById("tracks-container").innerHTML = "";
        return;
    }

    chips.innerHTML = data.playlists.map(p => `
        <button class="pl-chip ${activePlaylistId === p.id ? 'active' : ''}" data-id="${p.id}" data-name="${esc(p.name)}">
            ${esc(p.name)} (${p.track_count})
        </button>
    `).join("");

    chips.querySelectorAll(".pl-chip").forEach(btn => {
        btn.onclick = () => loadPlaylistTracks(Number(btn.dataset.id), btn.dataset.name);
    });

    const first = data.playlists[0];
    loadPlaylistTracks(activePlaylistId || first.id, first.name);
}

async function loadPlaylistTracks(plId, plName) {
    activePlaylistId = plId;
    document.getElementById("drawer-title").textContent = `Плейлист: ${plName}`;
    document.getElementById("drawer-delete-pl-btn").classList.remove("hidden");
    document.querySelectorAll(".pl-chip").forEach(c => c.classList.toggle("active", Number(c.dataset.id) === plId));

    const res = await fetch(`/api/playlists/${plId}/tracks`);
    const data = await res.json();
    window._drawerTracks = data.tracks || [];
    renderDrawerTracks(window._drawerTracks, true);
}

document.getElementById("drawer-create-pl-btn").onclick = async () => {
    const name = prompt("Название плейлиста:");
    if (!name || !name.trim()) return;
    const res = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    });
    const created = await res.json();
    activePlaylistId = created.id;
    openPlaylistsDrawer();
};

document.getElementById("drawer-delete-pl-btn").onclick = async () => {
    if (!activePlaylistId || !confirm("Удалить этот плейлист?")) return;
    await fetch(`/api/playlists/${activePlaylistId}`, { method: "DELETE" });
    activePlaylistId = null;
    openPlaylistsDrawer();
};

async function removeTrackFromPl(videoId) {
    if (!activePlaylistId) return;
    await fetch(`/api/playlists/${activePlaylistId}/tracks/${videoId}`, { method: "DELETE" });
    openPlaylistsDrawer();
}

// Модалка добавления в плейлист
async function openAddModal(idx = null) {
    trackForPlaylist = idx !== null ? (window._drawerTracks || queue)[idx] : queue[currentIndex];
    if (!trackForPlaylist) return;

    const res = await fetch("/api/playlists");
    const data = await res.json();
    const list = document.getElementById("modal-pl-list");

    if (!data.playlists.length) {
        list.innerHTML = "<p style='color:#94a3b8;font-size:13px'>Плейлистов пока нет — создай новый ниже</p>";
    } else {
        list.innerHTML = data.playlists.map(p => `
            <button class="modal-pl-item" onclick="confirmAddPl(${p.id})">${esc(p.name)}</button>
        `).join("");
    }
    document.getElementById("playlist-modal").classList.remove("hidden");
}

document.getElementById("add-pl-btn").onclick = () => openAddModal(null);

async function confirmAddPl(plId) {
    if (!trackForPlaylist) return;
    await fetch(`/api/playlists/${plId}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trackForPlaylist)
    });
    document.getElementById("playlist-modal").classList.add("hidden");
    showHud("Добавлено в плейлист");
}

document.getElementById("modal-new-pl-btn").onclick = async () => {
    const name = prompt("Название нового плейлиста:");
    if (!name || !name.trim()) return;
    const res = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    });
    const created = await res.json();
    await confirmAddPl(created.id);
};

document.getElementById("modal-close-btn").onclick = () => document.getElementById("playlist-modal").classList.add("hidden");

// Верхняя навигация и обложка
function setActiveNav(id) {
    document.querySelectorAll(".pill-btn").forEach(b => b.classList.toggle("active", b.id === id));
}

document.getElementById("nav-wave").onclick = () => { closeDrawer(); loadWave(false); };
document.getElementById("brand-wave-btn").onclick = () => { closeDrawer(); loadWave(false); };
document.getElementById("refresh-wave-btn").onclick = () => { loadWave(true); showHud("Волна обновлена"); };
document.getElementById("nav-likes").onclick = openLikesDrawer;
document.getElementById("nav-playlists").onclick = openPlaylistsDrawer;

document.getElementById("dock-cover-btn").onclick = () => {
    if (!document.getElementById("drawer-panel").classList.contains("hidden")) {
        closeDrawer();
    } else {
        openDrawer("Текущая очередь", false);
        window._drawerTracks = queue;
        renderDrawerTracks(queue, false);
    }
};

// --- ПОЛНОЕ УПРАВЛЕНИЕ С КЛАВИАТУРЫ ---
document.addEventListener("keydown", (e) => {
    const isTyping = document.activeElement === searchInput;

    if (e.key === "Escape") {
        if (isTyping) searchInput.blur();
        closeDrawer();
        document.getElementById("playlist-modal").classList.add("hidden");
        return;
    }

    if ((e.ctrlKey && e.code === "KeyK") || (!isTyping && e.key === "/")) {
        e.preventDefault();
        searchInput.focus();
        return;
    }

    // Если пользователь печатает в поиске — не перехватываем пробел и стрелки
    if (isTyping) return;

    if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
    } else if (e.code === "ArrowRight") {
        e.preventDefault();
        nextTrack();
    } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        prevTrack();
    } else if (e.code === "ArrowUp") {
        e.preventDefault();
        applyVolume(volumeLevel + 0.05);
        showHud(`Громкость: ${Math.round(volumeLevel * 100)}%`);
    } else if (e.code === "ArrowDown") {
        e.preventDefault();
        applyVolume(volumeLevel - 0.05);
        showHud(`Громкость: ${Math.round(volumeLevel * 100)}%`);
    } else if (e.code === "KeyL") {
        toggleLikeTrack(queue[currentIndex]);
    } else if (e.code === "KeyM") {
        applyVolume(volumeLevel > 0 ? 0 : 0.8);
        showHud(volumeLevel === 0 ? "Звук выключен" : `Громкость: ${Math.round(volumeLevel * 100)}%`);
    }
});

// Аппаратные мультимедиа-клавиши клавиатуры
if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", togglePlay);
    navigator.mediaSession.setActionHandler("pause", togglePlay);
    navigator.mediaSession.setActionHandler("previoustrack", prevTrack);
    navigator.mediaSession.setActionHandler("nexttrack", nextTrack);
}

// Старт
loadWave(false);