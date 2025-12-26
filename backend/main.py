# backend/main.py
import asyncio
import sys
import os

# FIX: Windows + uvicorn + Playwright compatibility
if sys.platform == 'win32':
    import nest_asyncio
    nest_asyncio.apply()
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

import redis.asyncio as redis
from fastapi_limiter import FastAPILimiter
from fastapi_limiter.depends import RateLimiter
from contextlib import asynccontextmanager
from fastapi import FastAPI, Body, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
import pypdf
import io
from google.oauth2 import id_token
from google.auth.transport import requests
from pydantic import BaseModel
from typing import List

from database import db  # Import our db connection
from rag import add_document_to_knowledge_base, ask_gemini
from pdf_generator import generate_and_upload_pdf
from agent import generate_notes_for_question


# Define a data model for the request
class ChatRequest(BaseModel):
    question: str

# Define model for receiving chat history
class Message(BaseModel):
    role: str
    text: str

class ExportRequest(BaseModel):
    messages: List[Message]

class QuestionItem(BaseModel):
    id: int
    text: str
    marks: int

class NoteRequest(BaseModel):
    questions: List[QuestionItem]

class RefineRequest(BaseModel):
    current_markdown: str
    instruction: str

class MarkdownExportRequest(BaseModel):
    markdown: str
    
CLIENT_ID = "378683117334-dl80bee5jtqmt4v94en31hqnp3lm7ukl.apps.googleusercontent.com"

# Define startup/shutdown logic
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to Redis
    redis_url = os.getenv("REDIS_URL")
    redis_connection = None
    if redis_url:
        print("Connecting to Redis for Rate Limiting...")
        # FIX: Add ssl_cert_reqs=None to trust SSL connection
        redis_connection = redis.from_url(
            redis_url, 
            encoding="utf-8", 
            decode_responses=True,
            ssl_cert_reqs=None
        )
        await FastAPILimiter.init(redis_connection)
    yield
    # Shutdown: Close connection
    if redis_connection:
        await redis_connection.close()

app = FastAPI(lifespan=lifespan)

# CORS (Same as before)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def read_root():
    # Let's try to ping the database
    try:
        await db.command("ping")
        db_status = "MongoDB Connected Successfully!"
    except Exception as e:
        db_status = f"MongoDB Connection Failed: {e}"

    return {
        "message": "Hello from Agentic AI Backend!",
        "database_status": db_status
    }

@app.post("/auth/google")
async def google_auth(data: dict = Body(...)):
    token = data.get("token")
    try:
        # 1. Verify the token with Google
        idinfo = id_token.verify_oauth2_token(token, requests.Request(), CLIENT_ID)
        
        # 2. Extract user info
        userid = idinfo['sub']
        email = idinfo['email']
        name = idinfo.get('name')

        # 3. Save to MongoDB (Step 5 of Page 5 in PDF)
        user_data = {"_id": userid, "email": email, "name": name}
        await db.users.update_one({"_id": userid}, {"$set": user_data}, upsert=True)

        return {"status": "success", "user": name}
    except Exception as e:
        return {"status": "error", "message": str(e)}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    # 1. Read File
    content = await file.read()
    pdf_reader = pypdf.PdfReader(io.BytesIO(content))
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text() + "\n"
    
    # 2. Add to Vector Store (The new AI Step)
    try:
        # We run this in a simple way. For production, you'd use background tasks.
        add_document_to_knowledge_base(text, file.filename)
        status_msg = "Processed and saved to Knowledge Base."
    except Exception as e:
        print(f"Error saving to RAG: {e}")
        status_msg = f"Extracted text, but RAG failed: {e}"

    return {
        "filename": file.filename,
        "pages": len(pdf_reader.pages),
        "status": status_msg
    }

@app.post("/chat", dependencies=[Depends(RateLimiter(times=10, seconds=60))])
async def chat_endpoint(request: ChatRequest):
    answer = ask_gemini(request.question)
    return {"answer": answer}

@app.post("/export")
async def export_pdf(request: ExportRequest):
    pdf_url = generate_and_upload_pdf(request.messages)
    
    if pdf_url:
        return {"status": "success", "url": pdf_url}
    else:
        return {"status": "error", "message": "PDF Generation Failed"}

@app.post("/generate-notes", dependencies=[Depends(RateLimiter(times=3, seconds=60))])
async def generate_notes(request: NoteRequest):
    full_document = "# Generated Study Notes\n\n"
    
    for item in request.questions:
        print(f"Processing Q{item.id}...")
        note_section = generate_notes_for_question(item.text, item.marks)
        full_document += note_section + "\n\n"
        
    return {"markdown": full_document}



@app.post("/refine")
async def refine_notes(request: RefineRequest):
    # We use a fast, direct prompt for editing
    prompt = f"""
    You are a strict Editor. 
    User Instruction: "{request.instruction}"
    
    Task: Update the following Markdown content based strictly on the instruction.
    Do not add conversational text like "Here is the updated version". Just output the new Markdown.
    
    Current Markdown:
    {request.current_markdown}
    """
    
    # Use the same LLM connection from agent.py (we can import it or re-declare)
    # Ideally, import llm from agent
    from agent import llm 
    
    response = llm.invoke(prompt)
    return {"markdown": response.content}

@app.post("/export-notes")
async def export_notes_endpoint(request: MarkdownExportRequest):
    pdf_url = await generate_and_upload_pdf(request.markdown)
    if pdf_url:
        return {"status": "success", "url": pdf_url}
    return {"status": "error"}