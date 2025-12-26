// frontend/src/App.jsx
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { useState, useEffect } from 'react';
import UploadManager from './components/UploadManager';
import QuestionInput from './components/QuestionInput';
import NotePreview from './components/NotePreview';

function App() {
  const [user, setUser] = useState(null);
  const [generatedNotes, setGeneratedNotes] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [leftWidth, setLeftWidth] = useState(25); // Default 25%
  const [isResizing, setIsResizing] = useState(false);

  // 1. Check for saved user on Page Load
  useEffect(() => {
    const savedUser = localStorage.getItem("agentic_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // 2. Check for saved theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    }
    
    // Load saved panel width
    const savedWidth = localStorage.getItem("panelWidth");
    if (savedWidth) {
      setLeftWidth(parseInt(savedWidth));
    }
  }, []);

  // 3. Toggle theme
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    console.log('🌓 Toggling theme:', { current: isDarkMode, new: newTheme });
    setIsDarkMode(newTheme);
    
    if (newTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      console.log('✅ Dark mode enabled');
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      console.log('✅ Light mode enabled');
    }
  };

  // 4. Handle panel resize
  const handleMouseDown = () => {
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      
      const newWidth = (e.clientX / window.innerWidth) * 100;
      if (newWidth >= 15 && newWidth <= 50) { // Min 15%, Max 50%
        setLeftWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isResizing) {
        setIsResizing(false);
        localStorage.setItem("panelWidth", leftWidth.toString());
      }
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, leftWidth]);

  const handleSuccess = async (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    
    // 2. Save user to Local Storage
    localStorage.setItem("agentic_user", JSON.stringify(decoded));
    setUser(decoded);

    // (Optional) Send to backend to create user record in DB
    try {
      await fetch("http://127.0.0.1:8000/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credentialResponse.credential })
      });
    } catch (e) {
      console.error("Backend auth sync failed", e);
    }
  };

  const handleLogout = () => {
    // 3. Clear Local Storage on Logout
    localStorage.removeItem("agentic_user");
    setUser(null);
    setGeneratedNotes(""); // Clear notes on logout
  };

  const handleGenerate = async (questions) => {
    setIsGenerating(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/generate-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions })
      });
      
      // Check for Rate Limit
      if (response.status === 429) {
        alert("You are going too fast! Please wait a minute before generating more notes.");
        setIsGenerating(false);
        return;
      }

      const data = await response.json();
      setGeneratedNotes(data.markdown);
    } catch (e) {
      console.error(e);
      alert("Failed to generate notes");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNoteUpdate = (newMarkdown) => {
    setGeneratedNotes(newMarkdown);
  };

  const handleNewNotes = () => {
    if (generatedNotes && !window.confirm("Start new notes? Current notes will be cleared.")) {
      return;
    }
    setGeneratedNotes("");
  };

  const handleDownload = async () => {
    const confirm = window.confirm("Finalize and Download PDF?");
    if (!confirm) return;

    try {
      const response = await fetch("http://127.0.0.1:8000/export-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown: generatedNotes })
      });
      const data = await response.json();
      if (data.status === "success") {
        window.open(data.url, "_blank");
      } else {
        alert("PDF Generation Failed");
      }
    } catch (e) {
      console.error(e);
      alert("Error exporting");
    }
  };

  return (
    <div className="min-h-screen h-screen bg-zinc-200 dark:from-gray-950 dark:via-blue-950 dark:to-purple-950 dark:bg-gradient-to-br font-sans transition-colors duration-300 flex flex-col overflow-hidden">
      <header className="flex justify-between items-center py-3 px-6 bg-white/70 dark:bg-black/70 backdrop-blur-xl shadow-lg border-b border-gray-300/30 dark:border-gray-700/30 transition-colors">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent tracking-tight">
          Agentic AI Notes
        </h1>
        
        <div className="flex items-center gap-3">
          {/* New Notes Button - Only show when logged in */}
          {user && (
            <button
              onClick={handleNewNotes}
              title="New Notes"
              className="p-2 rounded-full bg-black/20 dark:bg-white/20 backdrop-blur-md hover:bg-black/30 dark:hover:bg-white/30 transition-all cursor-pointer border border-white/30"
            >
              <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          )}
          
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-slate-100 dark:bg-gray-900 hover:bg-slate-200 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? (
              <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>
        
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <img src={user.picture} className="w-8 h-8 rounded-full border-2 border-blue-200 dark:border-blue-500 shadow-sm" alt="user" />
              <span className="font-semibold text-slate-700 dark:text-gray-200 hidden md:block text-sm">{user.name}</span>
            </div>
            <button 
              onClick={handleLogout}
              title="Sign Out"
              className="p-2 rounded-full bg-black/20 dark:bg-white/20 backdrop-blur-md hover:bg-black/30 dark:hover:bg-white/30 transition-all cursor-pointer border border-white/30"
            >
              <svg className="w-4 h-4 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        )}
        </div>
      </header>

      {!user ? (
        <div className="flex flex-col items-center justify-center mt-24">
          <div className="p-12 bg-white dark:bg-gray-800 shadow-2xl rounded-2xl border border-slate-100 dark:border-gray-700 text-center max-w-md w-full transition-colors">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
              <span className="text-3xl">📚</span>
            </div>
            <h2 className="text-3xl font-bold mb-3 text-slate-800 dark:text-white">Welcome Back</h2>
            <p className="mb-8 text-slate-500 dark:text-gray-400 text-lg">Sign in to generate your AI-powered study notes.</p>
            <div className="flex justify-center">
              <GoogleLogin onSuccess={handleSuccess} onError={() => console.log('Login Failed')} />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex gap-0 h-full overflow-hidden" style={{ cursor: isResizing ? 'col-resize' : 'default' }}>
          
          {/* LEFT SIDEBAR - Questions */}
          <div className="bg-white/60 dark:bg-black/60 backdrop-blur-xl border-r border-gray-300/30 dark:border-gray-700/30 flex flex-col overflow-hidden shadow-2xl" style={{ width: `${leftWidth}%` }}>
            <UploadManager />
            <QuestionInput 
              onGenerate={handleGenerate} 
              isGenerating={isGenerating} 
            />
          </div>

          {/* RESIZABLE DIVIDER */}
          <div 
            onMouseDown={handleMouseDown}
            className="w-1 bg-gradient-to-b from-blue-400/50 via-purple-400/50 to-pink-400/50 dark:from-blue-500/30 dark:via-purple-500/30 dark:to-pink-500/30 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 cursor-col-resize transition-all"
            style={{ flexShrink: 0 }}
          />

          {/* RIGHT PANEL - Preview */}
          <div className="bg-white/60 dark:bg-black/60 backdrop-blur-xl flex flex-col overflow-hidden shadow-2xl" style={{ width: `${100 - leftWidth}%` }}>
            {isGenerating ? (
              <div className="bg-white/40 dark:bg-black/40 backdrop-blur-lg p-12 text-center h-full flex flex-col items-center justify-center transition-colors">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-gray-800 dark:to-gray-900 rounded-full flex items-center justify-center mb-6 animate-pulse">
                  <span className="text-4xl">🤖</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-3">AI Agent Working...</h3>
                <p className="text-slate-500 dark:text-gray-400 text-lg">Reading PDF • Searching Web • Drawing Diagrams</p>
                <div className="mt-8 flex gap-2">
                  <div className="w-3 h-3 bg-blue-500 dark:bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                  <div className="w-3 h-3 bg-indigo-500 dark:bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                  <div className="w-3 h-3 bg-purple-500 dark:bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
              </div>
            ) : (
              generatedNotes ? (
                <NotePreview 
                  markdown={generatedNotes} 
                  onUpdate={handleNoteUpdate}
                  onDownload={handleDownload}
                  onNewNotes={handleNewNotes}
                />
              ) : (
                <div className="bg-white/40 dark:bg-black/40 backdrop-blur-lg p-12 h-full flex flex-col items-center justify-center text-slate-400 dark:text-gray-500 transition-colors">
                  <div className="w-24 h-24 bg-slate-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
                    <span className="text-5xl">📝</span>
                  </div>
                  <p className="text-xl font-semibold text-slate-600 dark:text-gray-300 mb-2">Your notes will appear here</p>
                  <p className="text-slate-400 dark:text-gray-500">Upload a PDF and ask questions to begin.</p>
                </div>
              )
            )}
          </div>

        </div>
      )}
    </div>
  );
}

export default App;