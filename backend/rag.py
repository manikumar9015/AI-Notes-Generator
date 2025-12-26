# backend/rag.py
import os
from dotenv import load_dotenv
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from langchain_google_genai import ChatGoogleGenerativeAI

# Load env variables (API Key)
load_dotenv()

# 1. Setup the Embedding Model (The "Translator" from Text to Numbers)
embeddings = GoogleGenerativeAIEmbeddings(
    model="models/text-embedding-004",
    google_api_key=os.getenv("GEMINI_API_KEY")
)

# 2. Setup Vector Store (The "Brain" on your hard drive)
# This will create a folder named "chroma_db" in your backend directory
vector_store = Chroma(
    collection_name="agentic_notes",
    embedding_function=embeddings,
    persist_directory="./chroma_db" 
)

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash", # Fast and Free
    google_api_key=os.getenv("GEMINI_API_KEY")
)

def add_document_to_knowledge_base(text: str, source_name: str):
    """
    Takes raw text, breaks it into chunks, and saves it to ChromaDB.
    """
    # A. Split text into manageable chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200, # Overlap ensures we don't cut sentences in weird places
        length_function=len,
    )
    
    chunks = text_splitter.split_text(text)
    
    # B. Convert chunks into LangChain Documents
    documents = [
        Document(page_content=chunk, metadata={"source": source_name})
        for chunk in chunks
    ]
    
    # C. Save to ChromaDB (This triggers the API calls to Google)
    print(f"Adding {len(documents)} chunks to Vector Store...")
    vector_store.add_documents(documents)
    print("Success! Knowledge saved.")

def query_knowledge_base(query: str):
    """
    Searches the database for the most relevant chunks.
    """
    results = vector_store.similarity_search(query, k=3) # Get top 3 matches
    return results


def ask_gemini(query: str):
    """
    1. Search Vector DB for context.
    2. Send Context + Question to Gemini.
    """
    # 1. Retrieve
    print(f"Searching for: {query}")
    results = query_knowledge_base(query)
    
    # 2. Combine Context
    context_text = "\n\n".join([doc.page_content for doc in results])
    
    if not context_text:
        return "I couldn't find any information about that in the uploaded documents."

    # 3. Construct Prompt
    prompt = f"""
    You are a helpful Tutor AI. Answer the user's question based ONLY on the context provided below.
    If the answer is not in the context, say "I don't see that in the course material."
    
    SPECIAL INSTRUCTION:
    If the user asks for a diagram, flowchart, or visualization, generate it using Mermaid.js syntax.
    
    Rules for Diagrams:
    1. DECIDE THE TYPE: 
       - If explaining a PROCESS or PROTOCOL (like Kerberos, TCP, API calls), use 'sequenceDiagram'.
       - If explaining a HIERARCHY or STRUCTURE, use 'graph TD'.
    
    2. BE DETAILED:
       - Include specific labels on connection lines (e.g., "Sends TGT", "Returns Session Key").
       - Do NOT oversimplify. Show the full flow found in the context.
    
    3. SYNTAX SAFETY:
       - Do not use brackets () [] {{}} inside node text strings to avoid syntax errors.
       - Wrap the code strictly in a markdown block:
    
    ```mermaid
    sequenceDiagram
        participant Client
        participant Server
        Client->>Server: Request
        Server-->>Client: Response
    ```
    graph LR
        A[User Login] --> B[Verify Credentials]
        B --> C[Generate Token]
        C --> D[Return to Client]
    ```
    
    Keep diagrams simple and clear. Use short, descriptive labels without special characters.
    
    Context:
    {context_text}
    
    Question: 
    {query}
    
    Answer:
    """
    
    # 4. Generate
    response = llm.invoke(prompt)
    return response.content

