// frontend/src/components/UploadManager.jsx
import { useState } from 'react';

const UploadManager = () => {
  const [uploadStatus, setUploadStatus] = useState("");

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadStatus("Uploading & Reading...");
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setUploadStatus(`✅ Read ${data.pages} pages`);
      console.log(data);
    } catch (error) {
      console.error(error);
      setUploadStatus("Upload Failed.");
    }
  };

  return (
    <div className="p-4 border-b border-gray-300/30 dark:border-gray-700/30">
      <h3 className="text-sm font-bold mb-2 text-gray-700 dark:text-white">Upload PDF</h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
        AI will read this material
      </p>
      
      <input 
        type="file" 
        accept=".pdf"
        onChange={handleFileUpload}
        className="block w-full text-xs text-gray-500 dark:text-gray-400
          file:mr-2 file:py-2 file:px-3
          file:rounded-full file:border-0
          file:text-xs file:font-semibold
          file:bg-blue-50 file:text-blue-700
          dark:file:bg-blue-900 dark:file:text-blue-200
          hover:file:bg-blue-100 dark:hover:file:bg-blue-800
          cursor-pointer"
      />
      
      {uploadStatus && (
        <div className={`mt-2 p-2 text-xs font-bold rounded-full text-center ${
          uploadStatus.includes("✅") ? "bg-black dark:bg-white text-white dark:text-black" : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
        }`}>
          {uploadStatus}
        </div>
      )}
    </div>
  );
};

export default UploadManager;