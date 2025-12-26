// frontend/src/components/NotePreview.jsx
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Mermaid from './Mermaid';

// Custom renderer to intercept Mermaid code blocks
const renderers = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-mermaid/.exec(className || '');
    if (!inline && match) {
      return <Mermaid chart={String(children).replace(/\n$/, '')} />;
    }
    // Handle Web Images size
    return <code className={className} {...props}>{children}</code>;
  },
  img({src, alt}) {
      return <img src={src} alt={alt} className="max-w-full h-auto rounded shadow-lg my-4 border" />;
  }
};

const NotePreview = ({ markdown, onUpdate, onDownload, onNewNotes }) => {
  const [instruction, setInstruction] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [isDirectEditMode, setIsDirectEditMode] = useState(false);
  const [editableMarkdown, setEditableMarkdown] = useState(markdown);

  const handleRefine = async () => {
    if (!instruction.trim()) return;
    setIsEditing(true);
    
    try {
      const response = await fetch("http://127.0.0.1:8000/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          current_markdown: markdown, 
          instruction: instruction 
        })
      });
      const data = await response.json();
      onUpdate(data.markdown); // Send new markdown back to App.jsx
      setInstruction("");
    } catch (error) {
      console.error(error);
      alert("Failed to refine notes.");
    } finally {
      setIsEditing(false);
    }
  };

  // Sync editableMarkdown when markdown prop changes
  useEffect(() => {
    setEditableMarkdown(markdown);
  }, [markdown]);

  const handleDirectEdit = (newMarkdown) => {
    setEditableMarkdown(newMarkdown);
    onUpdate(newMarkdown);
  };

  return (
    <div className="h-full flex flex-col">
      
      {/* Toolbar */}
      <div className="px-6 py-3 border-b border-gray-300/30 dark:border-gray-700/30 flex justify-between items-center transition-colors">
        <h2 className="font-bold text-gray-700 dark:text-white">Live Preview</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsDirectEditMode(!isDirectEditMode)}
            title={isDirectEditMode ? "Preview Mode" : "Edit Mode"}
            className="p-2 rounded-full bg-black/20 dark:bg-white/20 backdrop-blur-md hover:bg-black/30 dark:hover:bg-white/30 transition-all cursor-pointer border border-white/30"
          >
            <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isDirectEditMode ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              )}
            </svg>
          </button>
          <button 
            onClick={() => setShowEditPanel(!showEditPanel)}
            title={showEditPanel ? "Hide Editor" : "Edit Notes"}
            className="p-2 rounded-full bg-black/20 dark:bg-white/20 backdrop-blur-md hover:bg-black/30 dark:hover:bg-white/30 transition-all cursor-pointer border border-white/30"
          >
            <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button 
            onClick={onDownload}
            title="Export PDF"
            className="p-2 rounded-full bg-black/20 dark:bg-white/20 backdrop-blur-md hover:bg-black/30 dark:hover:bg-white/30 transition-all cursor-pointer border border-white/30"
          >
            <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {isDirectEditMode ? (
          <textarea
            value={editableMarkdown}
            onChange={(e) => handleDirectEdit(e.target.value)}
            className="w-full h-full min-h-[500px] p-4 bg-transparent border border-gray-300/30 dark:border-gray-700/30 rounded-lg text-gray-900 dark:text-gray-100 font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            placeholder="Edit your notes here..."
          />
        ) : (
          <>
        <style>{`
          .prose {
            color: #1f2937;
          }
          .dark .prose {
            color: #f3f4f6;
          }
          .prose ul {
            list-style-type: disc;
            padding-left: 1.5rem;
            margin: 1rem 0;
          }
          .prose ul li {
            margin: 0.5rem 0;
            padding-left: 0.5rem;
            line-height: 1.6;
          }
          .prose ol {
            list-style-type: decimal;
            padding-left: 1.5rem;
            margin: 1rem 0;
          }
          .prose ol li {
            margin: 0.5rem 0;
            padding-left: 0.5rem;
            line-height: 1.6;
          }
          .prose strong {
            color: #1f2937;
            font-weight: 600;
          }
          .dark .prose strong {
            color: #ffffff;
            font-weight: 600;
          }
          .prose p {
            margin: 0.75rem 0;
            line-height: 1.7;
          }
          .prose h3 {
            margin-top: 1.5rem;
            margin-bottom: 1rem;
            color: #1e40af;
            font-weight: 700;
          }
          .dark .prose h3 {
            color: #60a5fa;
            font-weight: 700;
          }
        `}</style>
        <div className="prose prose-lg max-w-none">
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={renderers}
        >
          {markdown}
        </ReactMarkdown>
        </div>
        </>
        )}
      </div>

      {/* Editor Input - Collapsible */}
      {showEditPanel && (
        <div className="p-4 border-t border-gray-300/30 dark:border-gray-700/30 bg-white/70 dark:bg-black/70 backdrop-blur-xl transition-colors">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2 block">AI Editor</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleRefine()}
              placeholder="e.g., 'Expand RAM definition' or 'Add a diagram'"
              className="flex-1 border dark:border-gray-600 px-4 py-3 rounded-full shadow-sm focus:ring-2 focus:ring-blue-400 outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors"
              disabled={isEditing}
            />
            <button 
              onClick={handleRefine}
              disabled={isEditing}
              title={isEditing ? "Updating..." : "Refine Notes"}
              className="p-2 rounded-full bg-black/20 dark:bg-white/20 backdrop-blur-md hover:bg-black/30 dark:hover:bg-white/30 disabled:opacity-50 transition-all cursor-pointer border border-white/30"
            >
              {isEditing ? (
                <svg className="animate-spin h-5 w-5 text-black dark:text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotePreview;