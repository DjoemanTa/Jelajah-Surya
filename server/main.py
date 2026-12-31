import os
import sqlite3
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

app = FastAPI()
ROOT = Path(__file__).parent.parent
DB = Path("/tmp/skor.db") if os.getenv("VERCEL") else Path(__file__).with_name("skor.db")

SOAL = [
    ("Planet terbesar?", ["Saturnus", "Jupiter", "Neptunus"], 1),
    ("Planet terpanas?", ["Venus", "Merkurius", "Mars"], 0),
    ("Planet terdekat dari Matahari?", ["Venus", "Bumi", "Merkurius"], 2),
    ("Planet merah?", ["Mars", "Jupiter", "Uranus"], 0),
    ("Planet dengan poros paling miring?", ["Bumi", "Uranus", "Saturnus"], 1),
]

def db():
    k = sqlite3.connect(DB)
    k.execute("CREATE TABLE IF NOT EXISTS skor (nama TEXT, nilai INTEGER)")
    return k

class Kiriman(BaseModel):
    nama: str = Field(min_length=1, max_length=20)
    jawaban: list[int]

@app.get("/api/soal")
def soal():
    return [{"tanya": t, "pilihan": p} for t, p, _ in SOAL]

@app.post("/api/jawab")
def jawab(k: Kiriman):
    if len(k.jawaban) != len(SOAL):
        raise HTTPException(400, "Jawaban belum lengkap")
    nilai = sum(j == s[2] for j, s in zip(k.jawaban, SOAL)) * 20
    with db() as c:
        c.execute("INSERT INTO skor VALUES (?, ?)", (k.nama, nilai))
    return {"nilai": nilai}

@app.get("/api/skor")
def skor():
    with db() as c:
        return c.execute("SELECT nama, nilai FROM skor ORDER BY nilai DESC LIMIT 5").fetchall()

if (ROOT / "dist").exists():
    app.mount("/", StaticFiles(directory=ROOT / "dist", html=True))