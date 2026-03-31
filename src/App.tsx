import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Code, Eye, History, Upload, Save, Trash2, FileCode, Plus, Download } from 'lucide-react';
import { cn } from './lib/utils';

interface SavedFile {
  id: string;
  name: string;
  code: string;
  timestamp: number;
}

const DEFAULT_HTML = `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: system-ui, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      background: #f0f2f5;
    }
    h1 { color: #1a73e8; }
    .card {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Hello Code Studio!</h1>
    <p>Edit this HTML in the Code tab and see changes here.</p>
  </div>
</body>
</html>`;

export default function App() {
  const [activeTab, setActiveTab] = useState<'code' | 'viewer'>('code');
  const [code, setCode] = useState(DEFAULT_HTML);

  // Load from localStorage
  useEffect(() => {
    const savedCode = localStorage.getItem('current_code');
    if (savedCode) setCode(savedCode);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('current_code', code);
  }, [code]);

  return (
    <div className="flex flex-col h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-neutral-800 selection:text-white">
      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'code' ? (
            <motion.div
              key="code"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col h-full bg-neutral-950"
            >
              <div className="px-6 py-4 border-b border-neutral-900 flex items-center gap-4 bg-neutral-950/50 backdrop-blur-md sticky top-0 z-10">
                <div className="p-1.5 bg-neutral-100 rounded text-neutral-950">
                  <Code className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">Editor</h2>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="flex-1 p-8 font-mono text-sm resize-none focus:outline-none bg-transparent text-neutral-300 leading-relaxed"
                spellCheck={false}
                placeholder="Write your HTML here..."
              />
            </motion.div>
          ) : (
            <motion.div
              key="viewer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full bg-white"
            >
              <iframe
                srcDoc={code}
                title="Preview"
                className="w-full h-full border-none"
                sandbox="allow-scripts allow-forms"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <footer className="border-t border-neutral-900 bg-neutral-950/80 backdrop-blur-xl px-4 py-3 pb-safe z-30">
        <div className="max-w-xs mx-auto flex justify-around items-center">
           <button 
             onClick={() => setActiveTab('code')}
             className={cn(
               "flex flex-col items-center gap-1.5 transition-all px-8 py-2 rounded-2xl", 
               activeTab === 'code' ? "text-white bg-neutral-900 shadow-inner" : "text-neutral-500 hover:text-neutral-300"
             )}
           >
             <Code className="w-6 h-6" />
             <span className="text-[10px] font-bold uppercase tracking-widest">Code</span>
           </button>
           
           <button 
             onClick={() => setActiveTab('viewer')}
             className={cn(
               "flex flex-col items-center gap-1.5 transition-all px-8 py-2 rounded-2xl", 
               activeTab === 'viewer' ? "text-white bg-neutral-900 shadow-inner" : "text-neutral-500 hover:text-neutral-300"
             )}
           >
             <Eye className="w-6 h-6" />
             <span className="text-[10px] font-bold uppercase tracking-widest">View</span>
           </button>
        </div>
      </footer>
    </div>
  );
}
