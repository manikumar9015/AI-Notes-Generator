// frontend/src/components/QuestionInput.jsx
import { useState } from 'react';

const QuestionInput = ({ onGenerate, isGenerating }) => {
  const [questions, setQuestions] = useState([
    { id: 1, text: "", marks: 5 }
  ]);

  const addQuestion = () => {
    setQuestions([...questions, { id: questions.length + 1, text: "", marks: 5 }]);
  };

  const updateQuestion = (id, field, value) => {
    const newQs = questions.map(q => q.id === id ? { ...q, [field]: value } : q);
    setQuestions(newQs);
  };

  const handleSubmit = () => {
    // Filter out empty questions
    const validQuestions = questions.filter(q => q.text.trim() !== "");
    onGenerate(validQuestions);
  };

  return (
    <div className="p-4 flex flex-col h-full overflow-y-auto">
      <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Exam Questions</h2>
      
      <div className="flex-1 space-y-3 mb-4">
        {questions.map((q, index) => (
          <div key={q.id} className="space-y-1 pb-3 border-b border-gray-300/30 dark:border-gray-700/30 last:border-b-0">
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400">Q{index + 1}.</label>
            <div className="flex">
              <input 
                type="text" 
                placeholder="e.g., Explain Deadlock"
                className="flex-1 border border-gray-300 dark:border-white/20 px-3 py-2 rounded-l-full bg-white/50 dark:bg-black/50 backdrop-blur-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors text-sm border-r-0"
                value={q.text}
                onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
              />
              <input 
                type="number" 
                placeholder="Marks"
                className="w-20 border border-gray-300 dark:border-white/20 px-3 py-2 rounded-r-full bg-white/50 dark:bg-black/50 backdrop-blur-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors text-sm"
                value={q.marks}
                onChange={(e) => updateQuestion(q.id, 'marks', parseInt(e.target.value))}
              />
            </div>
          </div>
        ))}
      </div>
      
      <div className="space-y-2 pt-4 border-t border-gray-300/30 dark:border-gray-700/30">
        <button 
          onClick={addQuestion} 
          className="w-full text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer"
        >
          + Add Question
        </button>
        
        <button 
          onClick={handleSubmit}
          disabled={isGenerating}
          title={isGenerating ? "Generating..." : "Generate Notes"}
          className={`w-full px-4 py-3 rounded-full font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer backdrop-blur-md border ${
            isGenerating 
              ? "bg-gray-400/50 dark:bg-gray-600/50 text-gray-100 cursor-not-allowed border-white/20" 
              : "bg-black/20 dark:bg-white/20 text-black dark:text-white hover:bg-black/30 dark:hover:bg-white/30 shadow-lg border-white/30"
          }`}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
              Generate Notes
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default QuestionInput;