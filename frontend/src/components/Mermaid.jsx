// frontend/src/components/Mermaid.jsx
import { useEffect, useRef } from "react";
import mermaid from "mermaid";

// FIX 1: Cleaner Config
mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  securityLevel: "loose",
  fontFamily: "sans-serif",
  sequence: {
    showSequenceNumbers: true, // Show 1, 2, 3... on arrows
    mirrorActors: false,       // STOP repeating actors at the bottom
    actorMargin: 50,           // Give them space
  },
});

const Mermaid = ({ chart }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && chart) {
      console.log("📊 Mermaid code received from backend:");
      console.log(chart);
      console.log("---");
      
      mermaid.render(`mermaid-${Date.now()}`, chart).then(({ svg }) => {
        ref.current.innerHTML = svg;
      }).catch((e) => {
          console.error("Mermaid Failed:", e);
          ref.current.innerHTML = `<p style="color:red">Diagram Error</p>`; 
      });
    }
  }, [chart]);

  // Dynamic Container - Adjusts to diagram size
  return (
    <div 
      className="mermaid-container bg-white p-4 rounded-lg border border-gray-200 mt-4 mb-4 overflow-x-auto flex justify-center items-center"
      style={{ maxWidth: "100%" }} // Allow dynamic width, scroll if needed
      ref={ref} 
    />
  );
};

export default Mermaid;