# Agentic AI Notes Generation Platform 🤖📚

An intelligent study assistant that uses **Retrieval-Augmented Generation (RAG)** to create exam-oriented notes from PDF course materials. Features agentic web search, image augmentation, and automated diagram generation.

---

## 🚀 Features

- **RAG Pipeline**  
  Context-aware note generation using Google Gemini with ChromaDB vector search.

- **Agentic Workflow**  
  The system autonomously decides whether to:
  - Retrieve information from the uploaded PDF  
  - Perform a web search when confidence is low  

- **Multi-Modal Output**  
  - Clean, exam-ready text notes  
  - Mermaid diagrams (flowcharts, architectures, processes)  
  - Relevant web images for visual learning  

- **Visual PDF Export**  
  Uses Playwright (Headless Chromium) to generate pixel-perfect PDFs that exactly match the frontend UI.

- **Rate Limiting & Safety**  
  Redis-backed rate limiting to protect APIs from abuse and excessive usage.

---

## 🛠️ Tech Stack

### Frontend
- React  
- Vite  
- Tailwind CSS  
- Mermaid.js (Diagram Rendering)

### Backend
- Python  
- FastAPI  

### AI / ML
- Google Gemini 1.5 Flash  
- LangChain  

### Data & Storage
- ChromaDB (Local Vector Database)  
- MongoDB (User & Metadata Storage)  
- Cloudinary (PDF Storage)

### Tools & Infrastructure
- DuckDuckGo Web Search  
- Playwright (PDF Rendering)  
- Redis (Rate Limiting via Upstash)

---

## ⚡ How to Run Locally

### 1️⃣ Prerequisites
Make sure you have the following installed:
- Node.js (v18+ recommended)
- Python (3.9+)
- Redis (Local or Upstash)
- Google Cloud Project (for OAuth & Gemini API)

---

### 2️⃣ Backend Setup

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate
pip install -r requirements.txt
playwright install chromium
uvicorn main:app --reload
```

The backend will run on `http://127.0.0.1:8000`

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

---

### 4️⃣ Environment Variables (.env)

Create a `.env` file in `/backend`:

```env
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/?appName=Cluster0
DB_NAME=agentic_notes
GEMINI_API_KEY=AIza...
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
REDIS_URL=rediss://default:password@your-redis.upstash.io:6379
```

---

## 🧠 Architecture

```
┌─────────────┐
│   User      │
│  Uploads    │
│    PDF      │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  1. INGESTION PHASE                     │
│  ─────────────────────                  │
│  Text Extraction → Chunking →           │
│  Embeddings → ChromaDB Storage          │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  2. GENERATION PHASE (Agentic)          │
│  ─────────────────────────              │
│  User Question → Agent Decision:        │
│    • High Confidence? Use PDF Context   │
│    • Low Confidence? Search Web         │
│  → Generate Markdown Notes              │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  3. VISUALIZATION PHASE                 │
│  ────────────────────                   │
│  Mermaid.js Code → Frontend Renders     │
│  SVG Diagrams → Playwright Captures     │
│  → Final PDF Export                     │
└─────────────────────────────────────────┘
```

### Key Components:

1. **Ingestion**: User uploads PDF → Text Chunks → Embeddings → ChromaDB
2. **Generation**: User Question → Agent checks DB → If low confidence, searches Web → Generates Markdown
3. **Visualization**: Agent writes Mermaid.js code → Frontend renders SVG → Playwright captures for PDF

---

## 🎓 Viva Voce & Interview Prep

If you're presenting this to a professor or interviewer, here are answers to the hardest questions:

### Q1: Why did you use ChromaDB instead of just sending the PDF to Gemini?

> **Answer:** "Sending a whole 100-page PDF to the LLM every time is expensive and hits the token limit. ChromaDB (Vector Search) allows us to retrieve only the *relevant* paragraphs for the specific question. This makes the system faster and cheaper (RAG Architecture)."

### Q2: Why use Playwright for PDFs? Isn't it heavy?

> **Answer:** "Standard Python libraries like ReportLab cannot render modern CSS (Shadows, Flexbox) or execute JavaScript (Mermaid Diagrams). Playwright launches a headless browser, ensuring the PDF looks exactly like the React frontend, including the dynamic charts."

### Q3: How do you handle hallucinations (Fake info)?

> **Answer:** "We use a 'Grounding' technique. The prompt explicitly instructs the AI to prioritize the 'Context from PDF'. If the context is missing, the Agent is programmed to perform a Web Search rather than guessing."

### Q4: Why Redis for Rate Limiting?

> **Answer:** "To prevent API abuse. Since Gemini costs money (or has quotas), a malicious user could write a script to trigger 1000 requests. Redis acts as a fast, in-memory counter to block IP addresses that exceed 5 requests/minute."

### Q5: What makes this "Agentic"?

> **Answer:** "The system makes autonomous decisions. Instead of blindly answering every question, the Agent *evaluates* whether the PDF has enough context. If not, it *decides* to search the web. This decision-making workflow is what differentiates an Agent from a simple chatbot."

---

## 🧹 Final Cleanup (Before Demo/Presentation)

Before showing anyone, do these 3 things:

1. **Delete the `chroma_db` folder** in `backend/`
   - *Why?* It contains old embeddings from your tests. It's better to start fresh during a demo.

2. **Delete test PDFs** from your Cloudinary dashboard to clean up.

3. **Update `requirements.txt`**:
   ```bash
   cd backend
   pip freeze > requirements.txt
   ```
   - This saves a list of all libraries so others can install them easily.

---

## 🏆 What You Built

**You made it.** You started with a PDF plan and built:

- ✅ Authentication (Google OAuth)
- ✅ Database (MongoDB)
- ✅ Vector Search (ChromaDB)
- ✅ AI Agents (LangChain)
- ✅ Dynamic Visualization (Mermaid.js)
- ✅ Production-Grade PDF Export (Playwright)
- ✅ Rate Limiting (Redis)

---

## 🚀 Future Enhancements

If you want to take this further:

- **Deployment**: You would need a VPS (like AWS EC2 or DigitalOcean Droplet, ~$5/mo) because Playwright and ChromaDB are too heavy for free serverless platforms (Vercel/Render).
- **Multi-User Support**: Add user-specific knowledge bases
- **Citation Tracking**: Show which PDF page the AI used
- **Voice Input**: Add speech-to-text for questions
- **Mobile App**: React Native version

---

## 📝 License

This project is open source and available under the MIT License.

---

## 🙋 Questions?

Feel free to explore the code, run the project, and modify it as you like. This is a complete, production-ready AI application!

**Happy Learning! 🎓**
