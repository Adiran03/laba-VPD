import os
import subprocess
import threading
import time
import webbrowser
from pathlib import Path

import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import database as db
import music_engine as engine

app = FastAPI(title="МУЗОН")
STATIC_DIR = Path(__file__).parent / "static"

@app.middleware("http")
async def no_cache_middleware(request: Request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return response

class TrackModel(BaseModel):
    video_id: str
    title: str
    artist: str
    thumbnail: str = ""
    duration: str = ""

class PlaylistCreateModel(BaseModel):
    name: str

class PrefetchModel(BaseModel):
    video_ids: list[str]

@app.on_event("startup")
def on_startup():
    db.init_db()

@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")

@app.get("/api/recommendations")
def api_recommendations():
    liked_tracks = db.get_likes()
    liked_ids = db.get_liked_ids()
    tracks = engine.get_personalized_recommendations(liked_tracks, liked_ids)
    engine.prefetch_streams([t["video_id"] for t in tracks[:5]])
    return {"tracks": tracks}

@app.post("/api/prefetch")
def api_prefetch(data: PrefetchModel):
    engine.prefetch_streams(data.video_ids)
    return {"ok": True}

@app.get("/api/search")
def api_search(q: str = ""):
    if not q.strip():
        return {"tracks": [], "artists": []}
    try:
        liked_ids = db.get_liked_ids()
        res = engine.search_catalog(q.strip(), liked_ids)
        tracks = res.get("tracks") or []
        if tracks:
            engine.prefetch_streams([t["video_id"] for t in tracks[:4]])
        return {"tracks": tracks, "artists": res.get("artists") or []}
    except Exception:
        return {"tracks": [], "artists": []}

@app.get("/api/likes")
def api_likes():
    tracks = db.get_likes()
    for t in tracks:
        t["liked"] = True
    return {"tracks": tracks}

@app.post("/api/likes/toggle")
def api_toggle_like(track: TrackModel):
    is_liked = db.toggle_like(track.model_dump())
    return {"liked": is_liked}

@app.get("/api/playlists")
def api_get_playlists():
    return {"playlists": db.get_playlists()}

@app.post("/api/playlists")
def api_create_playlist(data: PlaylistCreateModel):
    if not data.name.strip():
        raise HTTPException(status_code=400, detail="Название не может быть пустым")
    return db.create_playlist(data.name)

@app.delete("/api/playlists/{playlist_id}")
def api_delete_playlist(playlist_id: int):
    db.delete_playlist(playlist_id)
    return {"ok": True}

@app.get("/api/playlists/{playlist_id}/tracks")
def api_playlist_tracks(playlist_id: int):
    liked_ids = db.get_liked_ids()
    tracks = db.get_playlist_tracks(playlist_id)
    for t in tracks:
        t["liked"] = t["video_id"] in liked_ids
    return {"tracks": tracks}

@app.post("/api/playlists/{playlist_id}/tracks")
def api_add_playlist_track(playlist_id: int, track: TrackModel):
    db.add_track_to_playlist(playlist_id, track.model_dump())
    return {"ok": True}

@app.delete("/api/playlists/{playlist_id}/tracks/{video_id}")
def api_remove_playlist_track(playlist_id: int, video_id: str):
    db.remove_track_from_playlist(playlist_id, video_id)
    return {"ok": True}

@app.get("/api/stream/{video_id}")
def api_stream(video_id: str):
    try:
        url = engine.get_audio_stream_url(video_id)
        return RedirectResponse(url)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

def open_app_window(url: str):
    time.sleep(0.9)
    browsers = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    ]
    for b in browsers:
        if os.path.exists(b):
            subprocess.Popen([b, f"--app={url}", "--window-size=1120,720"])
            return
    webbrowser.open(url)

if __name__ == "__main__":
    PORT = 8765
    threading.Thread(target=open_app_window, args=(f"http://127.0.0.1:{PORT}",), daemon=True).start()
    uvicorn.run(app, host="127.0.0.1", port=PORT, log_level="warning")