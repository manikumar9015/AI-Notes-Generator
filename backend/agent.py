# backend/agent.py
import os
import json
from rag import query_knowledge_base
from duckduckgo_search import DDGS
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

load_dotenv()

# Setup Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=os.getenv("GEMINI_API_KEY")
)

def search_web(query):
    """Searches text on DuckDuckGo"""
    print(f"🕵️ Searching Web for: {query}")
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=2)) # Reduced to 2 for speed
            return str(results)
    except Exception as e:
        print(f"Search failed: {e}")
        return ""

def search_image(query):
    """Searches for an image URL (Thumbnail for PDF safety)"""
    print(f"🖼️ Searching Image for: {query}")
    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(query, max_results=1))
            if results:
                return results[0]['thumbnail'] # Use thumbnail to avoid blocking
    except:
        pass
    return None

def decide_visuals(question, context_preview):
    """
    The 'Brain' of the optimization.
    Decides IF we need visuals and WHAT to search for.
    Returns a dict: {'needs_image': bool, 'search_query': str, 'needs_diagram': bool}
    """
    prompt = f"""
    Analyze this exam question and context. Decide if visual aids are NECESSARY.
    
    Question: "{question}"
    Context Preview: "{context_preview[:500]}..."
    
    Rules:
    1. 'needs_image': True only if the user asks for a physical object, interface, or standard diagram (e.g., "Motherboard", "SQL Injection Diagram").
    2. 'needs_diagram': True only if there is a process, flow, protocol, or hierarchy (e.g., "TCP Handshake", "Tree Structure").
    3. 'search_query': A short, specific keyword phrase for the image search (e.g. for "Explain how RAM works", query: "RAM stick computer memory").
    
    Return ONLY a JSON object:
    {{
        "needs_image": boolean,
        "search_query": "string",
        "needs_diagram": boolean
    }}
    """
    try:
        response = llm.invoke(prompt)
        # Clean the response (sometimes AI adds ```json ... ```)
        clean_json = response.content.replace("```json", "").replace("```", "").strip()
        return json.loads(clean_json)
    except Exception as e:
        print(f"Decision failed: {e}")
        # Default fallback: No visuals
        return {"needs_image": False, "search_query": "", "needs_diagram": False}

def generate_notes_for_question(question, marks):
    """
    Optimized Flow:
    1. Check Local RAG.
    2. Check Web (only if RAG is weak).
    3. DECIDE if visuals are needed.
    4. Fetch visuals (only if decided).
    5. Generate Final Answer.
    """
    
    # 1. Check Local RAG
    rag_docs = query_knowledge_base(question)
    rag_context = "\n".join([d.page_content for d in rag_docs])
    source_type = "PDF Course Material"
    
    # 2. Web Fallback (If PDF is empty/short)
    web_context = ""
    if len(rag_context) < 300: 
        print("⚠️ PDF context low. Activating Web Agent...")
        web_context = search_web(question)
        source_type += " + Web Research"

    # 3. THE OPTIMIZATION: Decide needs
    # We combine available context to help the decision
    combined_context = rag_context + web_context
    decision = decide_visuals(question, combined_context)
    
    print(f"🤔 Decision for '{question}': {decision}")

    # 4. Conditional Execution
    image_markdown = ""
    if decision.get('needs_image'):
        # Search using the SMART query, not the full question
        query = decision.get('search_query', question)
        image_url = search_image(query)
        if image_url:
            image_markdown = f"![{query}]({image_url})"
            
    # 5. Synthesize Answer
    # We explicitly tell the Prompt whether to generate a diagram or not
    mermaid_instruction = ""
    if decision.get('needs_diagram'):
        mermaid_instruction = """
        TASK: Generate a Mermaid Diagram code block (sequenceDiagram or graph TD).
        SAFETY RULES:
        1. Quote all node labels (e.g., A["Label"]).
        2. No brackets () inside strings.
        """
    else:
        mermaid_instruction = "TASK: Do NOT generate any Mermaid diagrams for this question. Stick to text."

    prompt = f"""
    You are an Exam Prep Agent. Write a study note for the following question worth {marks} marks.
    
    Context: {combined_context}
    
    INSTRUCTIONS:
    1. Write a clear, point-wise answer.
    2. {mermaid_instruction}
    3. Incorporate the provided Image URL if valid.
    
    Question: {question}
    Image to use: {image_markdown}
    
    Structure:
    ### Question: {question} ({marks} Marks)
    **Source:** {source_type}
    
    [Insert Answer Here]
    
    [Insert Mermaid Code ONLY if instructed]
    
    [Insert Image markdown here]
    
    ---
    """
    
    response = llm.invoke(prompt)
    return response.content