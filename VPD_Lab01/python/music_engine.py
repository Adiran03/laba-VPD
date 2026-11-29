import time
import random
import threading
from concurrent.futures import ThreadPoolExecutor
from ytmusicapi import YTMusic
import yt_dlp

ytmusic = YTMusic()

_stream_cache: dict[str, tuple[str, float]] = {}
_cache_lock = threading.Lock()
_inflight_events: dict[str, threading.Event] = {}
_thread_local = threading.local()
_executor = ThreadPoolExecutor(max_workers=6)

def _get_ydl(fast_client: bool = True):
    attr = "ydl_fast" if fast_client else "ydl_default"
    if not hasattr(_thread_local, attr):
        ydl_opts = {
            "format": "bestaudio[ext=m4a]/bestaudio/best",
            "quiet": True,
            "no_warnings": True,
            "noplaylist": True,
            "skip_download": True,
            "no_check_certificates": True,
            "socket_timeout": 8,
        }
        if fast_client:
            # Клиент android отдаёт прямую ссылку без долгого разбора JS
            ydl_opts["extractor_args"] = {"youtube": {"player_client": ["android", "web"]}}
        setattr(_thread_local, attr, yt_dlp.YoutubeDL(ydl_opts))
    return getattr(_thread_local, attr)

def _format_track(item: dict, liked_ids: set) -> dict | None:
    vid = item.get("videoId")
    if not vid:
        return None
    artist_objs = [a for a in item.get("artists", []) if a.get("name")]
    artists = ", ".join(a["name"] for a in artist_objs) or "Неизвестный артист"
    thumbs = item.get("thumbnails") or item.get("thumbnail") or []
    thumb_url = thumbs[-1]["url"] if isinstance(thumbs, list) and thumbs else ""
    return {
        "video_id": vid,
        "title": item.get("title", "Без названия"),
        "artist": artists,
        "thumbnail": thumb_url,
        "duration": item.get("duration", item.get("length", "")),
        "liked": vid in liked_ids
    }

def search_catalog(query: str, liked_ids: set) -> dict:
    tracks = []
    seen_vids = set()
    artists = []
    seen_artists = set()

    try:
        songs_raw = ytmusic.search(query, filter="songs", limit=22)
        for s in songs_raw:
            t = _format_track(s, liked_ids)
            if t and t["video_id"] not in seen_vids:
                seen_vids.add(t["video_id"])
                tracks.append(t)
    except Exception:
        pass

    if len(tracks) < 10:
        try:
            general_raw = ytmusic.search(query, limit=25)
            for item in general_raw:
                rtype = item.get("resultType")
                if rtype in ("song", "video"):
                    t = _format_track(item, liked_ids)
                    if t and t["video_id"] not in seen_vids:
                        seen_vids.add(t["video_id"])
                        tracks.append(t)
                elif rtype == "artist":
                    name = item.get("artist") or item.get("title") or ""
                    if name and name.lower() not in seen_artists:
                        seen_artists.add(name.lower())
                        thumbs = item.get("thumbnails", [])
                        artists.append({
                            "name": name,
                            "thumbnail": thumbs[-1]["url"] if thumbs else ""
                        })
        except Exception:
            pass

    try:
        artists_raw = ytmusic.search(query, filter="artists", limit=6)
        for a in artists_raw:
            name = a.get("artist") or a.get("title") or "Артист"
            if name.lower() not in seen_artists:
                seen_artists.add(name.lower())
                thumbs = a.get("thumbnails", [])
                artists.append({
                    "name": name,
                    "thumbnail": thumbs[-1]["url"] if thumbs else ""
                })
    except Exception:
        pass

    return {"tracks": tracks, "artists": artists}

def get_personalized_recommendations(liked_tracks: list[dict], liked_ids: set) -> list[dict]:
    candidates = []
    seen = set()

    if liked_tracks:
        seeds = random.sample(liked_tracks, min(len(liked_tracks), 3))
        for seed in seeds:
            try:
                watch = ytmusic.get_watch_playlist(videoId=seed["video_id"], limit=14)
                for item in watch.get("tracks", []):
                    t = _format_track(item, liked_ids)
                    if t and t["video_id"] not in seen:
                        seen.add(t["video_id"])
                        candidates.append(t)
            except Exception:
                continue

    if not candidates:
        try:
            fallback = ytmusic.search("top hits music", filter="songs", limit=25)
            for item in fallback:
                t = _format_track(item, liked_ids)
                if t and t["video_id"] not in seen:
                    seen.add(t["video_id"])
                    candidates.append(t)
        except Exception:
            pass

    random.shuffle(candidates)
    return candidates[:28]

def get_audio_stream_url(video_id: str) -> str:
    now = time.time()
    wait_event = None
    is_owner = False

    with _cache_lock:
        if video_id in _stream_cache:
            url, expires_at = _stream_cache[video_id]
            if now < expires_at:
                return url

        if video_id in _inflight_events:
            wait_event = _inflight_events[video_id]
        else:
            wait_event = threading.Event()
            _inflight_events[video_id] = wait_event
            is_owner = True

    if not is_owner and wait_event:
        wait_event.wait(timeout=10)
        with _cache_lock:
            if video_id in _stream_cache:
                return _stream_cache[video_id][0]

    try:
        url_str = f"https://www.youtube.com/watch?v={video_id}"
        try:
            info = _get_ydl(fast_client=True).extract_info(url_str, download=False)
        except Exception:
            info = _get_ydl(fast_client=False).extract_info(url_str, download=False)

        stream_url = info["url"]
        with _cache_lock:
            _stream_cache[video_id] = (stream_url, time.time() + 3200)
        return stream_url
    finally:
        if is_owner:
            with _cache_lock:
                ev = _inflight_events.pop(video_id, None)
                if ev:
                    ev.set()

def prefetch_streams(video_ids: list[str]):
    now = time.time()
    for vid in video_ids[:6]:
        if not vid:
            continue
        with _cache_lock:
            cached = _stream_cache.get(vid)
            if cached and now < cached[1]:
                continue
            if vid in _inflight_events:
                continue
        _executor.submit(_safe_prefetch, vid)

def _safe_prefetch(video_id: str):
    try:
        get_audio_stream_url(video_id)
    except Exception:
        pass