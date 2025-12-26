// frontend/src/components/ChatBox.jsx
import { useState } from 'react';
import Mermaid from './Mermaid';

const ChatBox = () => {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hi! I have read your notes. Ask me anything.' }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    // 1. Add User Message
    const newMessages = [...messages, { role: 'user', text: input }];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      // 2. Send to Backend
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: input })
      });
      const data = await response.json();

      // 3. Add AI Response
      setMessages([...newMessages, { role: 'ai', text: data.answer }]);
    } catch (error) {
      setMessages([...newMessages, { role: 'ai', text: "Sorry, I encountered an error." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const MessageRenderer = ({ text }) => {
  // Regex to find mermaid blocks
  const mermaidRegex = /```mermaid\n([\s\S]*?)\n```/;
  const match = text.match(mermaidRegex);

  if (match) {
    // We found a diagram!
    const mermaidCode = match[1];
    const textParts = text.split(mermaidRegex);
    
    return (
      <div>
        {/* Text before diagram */}
        <p className="whitespace-pre-wrap">{textParts[0]}</p> 
        
        {/* The Diagram */}
        <Mermaid chart={mermaidCode} />
        
        {/* Text after diagram (if any) */}
        {textParts[2] && <p className="whitespace-pre-wrap">{textParts[2]}</p>}
      </div>
    );
  }

  // No diagram, just text
  return <p className="whitespace-pre-wrap">{text}</p>;
};

  return (
    <div className="w-full max-w-4xl bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden flex flex-col h-[700px]">
      
      {/* Header */}
      <div className="bg-blue-600 p-4 text-white font-semibold">
        AI Tutor Chat
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
              msg.role === 'user' 
                ? 'bg-blue-500 text-white rounded-br-none' 
                : 'bg-white border border-gray-300 text-gray-800 rounded-bl-none shadow-sm'
            }`}>
              <MessageRenderer text={msg.text} />
            </div>
          </div>
        ))}
        {isLoading && <div className="text-gray-400 text-sm animate-pulse">Thinking...</div>}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-200 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask about your document..."
          className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button 
          onClick={sendMessage}
          disabled={isLoading}
          className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 disabled:bg-gray-400"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox; 