# -*- coding: utf-8 -*-
"""
智能记事本 - FastAPI 后端 v3
ASR方案：本地 Whisper（离线，不花钱）
pip install transformers torch
"""

import os, sqlite3, tempfile, subprocess, json, base64
from datetime import datetime
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

FFMPEG_PATH = r"C:\Users\小宇\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1-full_build\bin\ffmpeg.exe"

DB_FILE = "notebook.db"

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL,
            raw_text TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL,
            tag TEXT NOT NULL DEFAULT 'idea', category TEXT NOT NULL DEFAULT 'normal',
            completed INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL, updated_at TEXT NOT NULL)
    """)
    conn.commit()
    conn.close()
init_db()

def ai_summary(text):
    api_key = os.getenv("DASHSCOPE_API_KEY", "").strip()
    if not api_key:
        title = text[:12] + "…" if len(text) > 12 else text
        summary = text[:30] + "…" if len(text) > 30 else text
        important = any(k in text for k in ["密码", "电话", "地址", "账号", "银行卡", "身份证", "门禁"])
        return {"title": title, "summary": summary, "is_important": important}
    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key, base_url="https://dashscope.aliyuncs.com/compatible-mode/v1")
        prompt = f"""分析以下记事内容，返回JSON格式（不要有其他文字）：
内容：{text}
返回格式：
{{"title":"不超过12字的标题，如含密码/电话/门牌等重要信息则加【重要】前缀","summary":"不超过30字的核心要点总结","isImportant":true或false}}"""
        resp = client.chat.completions.create(
            model='qwen-turbo',
            messages=[{"role":"system","content":"你是智能记事本助手，只返回JSON格式数据。"},{"role":"user","content":prompt}],
            temperature=0.7, max_tokens=300)
        content = resp.choices[0].message.content.strip()
        if "```" in content:
            content = content.split("```")[1]
            if content.startswith("json"): content = content[4:]
        result = json.loads(content.strip())
        return {"title":result.get("title",text[:12]),"summary":result.get("summary",text[:30]),"is_important":result.get("isImportant",False)}
    except Exception as e:
        print(f"[AI错误] {e}")
        title = text[:12] + "…" if len(text) > 12 else text
        summary = text[:30] + "…" if len(text) > 30 else text
        important = any(k in text for k in ["密码", "电话", "地址", "账号", "银行卡", "身份证", "门禁"])
        return {"title":title,"summary":summary,"is_important":important}

# ============================================================
# 本地 Whisper 语音识别（离线，不花钱）
# ============================================================
WHISPER_MODEL = None

def get_whisper():
    global WHISPER_MODEL
    if WHISPER_MODEL is None:
        print("[Whisper] 加载模型中（首次需要下载，约500MB）...")
        from transformers import pipeline
        # tiny=39M / base=74M / small=244M / medium=769M
        WHISPER_MODEL = pipeline("automatic-speech-recognition", model="openai/whisper-tiny", device="cpu")
        print("[Whisper] 模型加载完成！")
    return WHISPER_MODEL

def local_asr(wav_path: str) -> str:
    """用本地 Whisper 转写音频文件，返回文字"""
    try:
        model = get_whisper()
        result = model(wav_path, return_timestamps=False, generate_kwargs={"language": "zh"})
        return result["text"].strip()
    except Exception as e:
        print(f"[Whisper错误] {e}")
        return ""

app = FastAPI(title="智能记事本", version="3.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.mount("/static", StaticFiles(directory="static"), name="static")

class CreateNote(BaseModel):
    user_id: str
    raw_text: str
    tag: str = "idea"

class UpdateNote(BaseModel):
    user_id: str
    tag: str | None = None
    completed: bool | None = None

@app.get("/")
async def root():
    return FileResponse("static/index.html")

@app.post("/api/notes")
async def create_note(data: CreateNote):
    if not data.raw_text.strip(): raise HTTPException(status_code=400, detail="内容不能为空")
    ai = ai_summary(data.raw_text)
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db()
    cursor = conn.execute(
        "INSERT INTO notes (user_id,raw_text,title,summary,tag,category,completed,created_at,updated_at) VALUES (?,?,?,?,?,?,0,?,?)",
        (data.user_id, data.raw_text, ai["title"], ai["summary"], data.tag, "important" if ai["is_important"] else "normal", now, now))
    conn.commit()
    note_id = cursor.lastrowid
    conn.close()
    return {"id":note_id,"title":ai["title"],"summary":ai["summary"],"tag":data.tag,"category":"important" if ai["is_important"] else "normal","created_at":now,"ai_note":"🔴重要" if ai["is_important"] else "✅已保存"}

@app.get("/api/notes")
async def get_notes(user_id: str, tag: str = "all", time_range: str = "all",
                     date_start: str = None, date_end: str = None):
    conn = get_db()
    query = "SELECT * FROM notes WHERE user_id = ?"; params = [user_id]
    if tag != "all": query += " AND tag = ?"; params.append(tag)
    if time_range == "today":
        query += " AND created_at LIKE ?"; params.append(datetime.now().strftime("%Y-%m-%d") + "%")
    elif time_range == "week":
        query += " AND created_at >= ?"; params.append(datetime.fromtimestamp(datetime.now().timestamp() - 7*86400).strftime("%Y-%m-%d %H:%M:%S"))
    elif time_range == "month":
        first_day = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0).strftime("%Y-%m-%d %H:%M:%S")
        query += " AND created_at >= ?"; params.append(first_day)
    elif time_range == "year":
        first_day = datetime.now().replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0).strftime("%Y-%m-%d %H:%M:%S")
        query += " AND created_at >= ?"; params.append(first_day)
    elif time_range and len(time_range) == 10:
        query += " AND created_at LIKE ?"; params.append(time_range + "%")
    elif date_start and date_end:
        query += " AND created_at >= ? AND created_at <= ?"
        params.append(date_start + " 00:00:00")
        params.append(date_end + " 23:59:59")
    query += " ORDER BY created_at DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.delete("/api/notes/{note_id}")
async def delete_note(note_id: int, user_id: str):
    conn = get_db()
    n = conn.execute("DELETE FROM notes WHERE id=? AND user_id=?", (note_id, user_id)).rowcount
    conn.commit(); conn.close()
    if n == 0: raise HTTPException(status_code=404, detail="笔记不存在")
    return {"ok": True}

@app.patch("/api/notes/{note_id}")
async def update_note(note_id: int, data: UpdateNote):
    updates, params = [], []
    if data.tag is not None: updates.append("tag=?"); params.append(data.tag)
    if data.completed is not None: updates.append("completed=?"); params.append(1 if data.completed else 0)
    updates.append("updated_at=?"); params.append(datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    params.extend([note_id, data.user_id])
    conn = get_db()
    n = conn.execute(f"UPDATE notes SET {','.join(updates)} WHERE id=? AND user_id=?", params).rowcount
    conn.commit(); conn.close()
    if n == 0: raise HTTPException(status_code=404, detail="笔记不存在")
    return {"ok": True}

@app.get("/api/stats")
async def get_stats(user_id: str):
    conn = get_db()
    r = {
        "total": conn.execute("SELECT COUNT(*) FROM notes WHERE user_id=?", (user_id,)).fetchone()[0],
        "idea": conn.execute("SELECT COUNT(*) FROM notes WHERE user_id=? AND tag='idea'", (user_id,)).fetchone()[0],
        "note": conn.execute("SELECT COUNT(*) FROM notes WHERE user_id=? AND tag='note'", (user_id,)).fetchone()[0],
        "memo": conn.execute("SELECT COUNT(*) FROM notes WHERE user_id=? AND tag='memo'", (user_id,)).fetchone()[0],
        "important": conn.execute("SELECT COUNT(*) FROM notes WHERE user_id=? AND category='important'", (user_id,)).fetchone()[0],
        "completed": conn.execute("SELECT COUNT(*) FROM notes WHERE user_id=? AND completed=1", (user_id,)).fetchone()[0],
    }
    conn.close(); return r

# ============================================================
# 语音转文字 - 本地 Whisper
# ============================================================
@app.post("/api/speech-to-text")
async def speech_to_text(audio: UploadFile = File(...)):
    fd, webm_path = tempfile.mkstemp(suffix=".webm"); os.close(fd)
    wav_path = webm_path.replace(".webm", ".wav")

    try:
        content = await audio.read()
        with open(webm_path, "wb") as f: f.write(content)
        print(f"[ASR] webm: {len(content)} bytes")

        # 转换 webm -> wav
        r = subprocess.run([FFMPEG_PATH, "-y", "-i", webm_path, "-ar", "16000", "-ac", "1", wav_path],
                          capture_output=True, timeout=30)
        if r.returncode != 0:
            print(f"[ffmpeg错误] {r.stderr.decode(errors='replace')}")
            return {"error": "音频转换失败"}

        wav_size = os.path.getsize(wav_path)
        print(f"[ASR] wav: {wav_size} bytes，开始识别...")

        # 用本地 Whisper 识别
        text = local_asr(wav_path)
        print(f"[ASR] 结果: '{text}'")
        return {"text": text}

    except Exception as e:
        print(f"[ASR错误] {e}")
        return {"error": str(e)}
    finally:
        for p in [webm_path, wav_path]:
            try: os.unlink(p)
            except: pass

if __name__ == "__main__":
    print("=" * 50)
    print("🚀 智能记事本 v3")
    print("📱 http://localhost:8000")
    print("🔧 ASR测试: http://localhost:8000/static/test.html")
    print("💡 ASR: 本地 Whisper (离线，不花 API 额度)")
    print("=" * 50)
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
