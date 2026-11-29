import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "music_data.db"

def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS likes (
                video_id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                artist TEXT NOT NULL,
                thumbnail TEXT,
                duration TEXT,
                liked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS playlists (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS playlist_tracks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                playlist_id INTEGER NOT NULL,
                video_id TEXT NOT NULL,
                title TEXT NOT NULL,
                artist TEXT NOT NULL,
                thumbnail TEXT,
                duration TEXT,
                added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(playlist_id, video_id),
                FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
            );
        """)

def get_liked_ids() -> set:
    with get_conn() as conn:
        rows = conn.execute("SELECT video_id FROM likes").fetchall()
        return {row["video_id"] for row in rows}

def get_likes() -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM likes ORDER BY liked_at DESC").fetchall()
        return [dict(r) for r in rows]

def toggle_like(track: dict) -> bool:
    vid = track["video_id"]
    with get_conn() as conn:
        exists = conn.execute("SELECT 1 FROM likes WHERE video_id = ?", (vid,)).fetchone()
        if exists:
            conn.execute("DELETE FROM likes WHERE video_id = ?", (vid,))
            return False
        else:
            conn.execute(
                "INSERT INTO likes (video_id, title, artist, thumbnail, duration) VALUES (?, ?, ?, ?, ?)",
                (vid, track["title"], track["artist"], track.get("thumbnail", ""), track.get("duration", ""))
            )
            return True

def get_playlists() -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute("""
            SELECT p.id, p.name, COUNT(pt.id) as track_count
            FROM playlists p
            LEFT JOIN playlist_tracks pt ON p.id = pt.playlist_id
            GROUP BY p.id
            ORDER BY p.created_at DESC
        """).fetchall()
        return [dict(r) for r in rows]

def create_playlist(name: str) -> dict:
    with get_conn() as conn:
        cur = conn.execute("INSERT INTO playlists (name) VALUES (?)", (name.strip(),))
        return {"id": cur.lastrowid, "name": name.strip(), "track_count": 0}

def delete_playlist(playlist_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM playlist_tracks WHERE playlist_id = ?", (playlist_id,))
        conn.execute("DELETE FROM playlists WHERE id = ?", (playlist_id,))

def get_playlist_tracks(playlist_id: int) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM playlist_tracks WHERE playlist_id = ? ORDER BY added_at DESC",
            (playlist_id,)
        ).fetchall()
        return [dict(r) for r in rows]

def add_track_to_playlist(playlist_id: int, track: dict):
    with get_conn() as conn:
        conn.execute(
            """INSERT OR IGNORE INTO playlist_tracks 
               (playlist_id, video_id, title, artist, thumbnail, duration) 
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                playlist_id,
                track["video_id"],
                track["title"],
                track["artist"],
                track.get("thumbnail", ""),
                track.get("duration", "")
            )
        )

def remove_track_from_playlist(playlist_id: int, video_id: str):
    with get_conn() as conn:
        conn.execute(
            "DELETE FROM playlist_tracks WHERE playlist_id = ? AND video_id = ?",
            (playlist_id, video_id)
        )