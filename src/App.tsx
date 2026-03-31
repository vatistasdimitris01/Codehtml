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
  const [history, setHistory] = useState<SavedFile[]>([]);
  const [fileName, setFileName] = useState('untitled.html');
  const [showHistory, setShowHistory] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage
  useEffect(() => {
    const savedCode = localStorage.getItem('current_code');
    const savedHistory = localStorage.getItem('file_history');
    if (savedCode) setCode(savedCode);
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('current_code', code);
  }, [code]);

  useEffect(() => {
    localStorage.setItem('file_history', JSON.stringify(history));
  }, [history]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCode(content);
      setFileName(file.name);
      setActiveTab('code');
    };
    reader.readAsText(file);
  };

  const saveToHistory = () => {
    const newFile: SavedFile = {
      id: crypto.randomUUID(),
      name: fileName || `file-${Date.now()}.html`,
      code,
      timestamp: Date.now(),
    };
    setHistory([newFile, ...history]);
  };

  const loadFromHistory = (file: SavedFile) => {
    setCode(file.code);
    setFileName(file.name);
    setActiveTab('code');
    setShowHistory(false);
  };

  const deleteFromHistory = (id: string) => {
    setHistory(history.filter(f => f.id !== id));
  };

  const downloadFile = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-neutral-800 selection:text-white">
      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative flex">
        <AnimatePresence mode="wait">
          {activeTab === 'code' ? (
            <motion.div
              key="code"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex h-full overflow-hidden"
            >
              {/* Sidebar: History (Overlay on mobile, sidebar on desktop) */}
              <AnimatePresence>
                {showHistory && (
                  <motion.aside
                    initial={{ x: -300 }}
                    animate={{ x: 0 }}
                    exit={{ x: -300 }}
                    className="absolute inset-y-0 left-0 z-20 w-72 border-r border-neutral-800 bg-neutral-900 overflow-y-auto shadow-2xl md:relative md:shadow-none"
                  >
                    <div className="p-4 border-b border-neutral-800 flex items-center justify-between sticky top-0 bg-neutral-900 z-10">
                      <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 flex items-center gap-2">
                        <History className="w-3 h-3" />
                        History
                      </h2>
                      <button 
                        onClick={() => { setCode(DEFAULT_HTML); setFileName('untitled.html'); setShowHistory(false); }}
                        className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition-colors"
                        title="New File"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-2 space-y-1">
                      {history.length === 0 ? (
                        <div className="p-8 text-center">
                          <FileCode className="w-8 h-8 text-neutral-800 mx-auto mb-2" />
                          <p className="text-[10px] text-neutral-600 uppercase tracking-tighter">No saved files</p>
                        </div>
                      ) : (
                        history.map((file) => (
                          <div
                            key={file.id}
                            className="group flex items-center justify-between p-3 rounded-lg hover:bg-neutral-800 cursor-pointer transition-all border border-transparent hover:border-neutral-700"
                            onClick={() => loadFromHistory(file)}
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <FileCode className="w-4 h-4 text-neutral-600 shrink-0" />
                              <div className="overflow-hidden">
                                <p className="text-sm font-medium truncate text-neutral-300">{file.name}</p>
                                <p className="text-[10px] text-neutral-500">
                                  {new Date(file.timestamp).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteFromHistory(file.id);
                              }}
                              className="p-1 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.aside>
                )}
              </AnimatePresence>

              {/* Editor */}
              <div className="flex-1 flex flex-col bg-neutral-950">
                <div className="px-6 py-3 border-b border-neutral-900 flex items-center gap-4 bg-neutral-950/50 backdrop-blur-md sticky top-0 z-10">
                  <div className="p-1.5 bg-neutral-100 rounded text-neutral-950">
                    <Code className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    className="text-xs font-mono bg-transparent border-none focus:ring-0 w-full text-neutral-400 focus:text-neutral-100 transition-colors"
                    placeholder="filename.html"
                  />
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 p-8 font-mono text-sm resize-none focus:outline-none bg-transparent text-neutral-300 leading-relaxed custom-scrollbar"
                  spellCheck={false}
                  placeholder="Write your HTML here..."
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="viewer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 h-full bg-white"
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
        <div className="max-w-md mx-auto flex justify-between items-center">
           <button 
             onClick={() => setActiveTab('code')}
             className={cn(
               "flex flex-col items-center gap-1.5 transition-all px-4 py-1 rounded-xl", 
               activeTab === 'code' ? "text-white bg-neutral-900 shadow-inner" : "text-neutral-500 hover:text-neutral-300"
             )}
           >
             <Code className="w-5 h-5" />
             <span className="text-[9px] font-bold uppercase tracking-widest">Code</span>
           </button>
           
           <button 
             onClick={() => setActiveTab('viewer')}
             className={cn(
               "flex flex-col items-center gap-1.5 transition-all px-4 py-1 rounded-xl", 
               activeTab === 'viewer' ? "text-white bg-neutral-900 shadow-inner" : "text-neutral-500 hover:text-neutral-300"
             )}
           >
             <Eye className="w-5 h-5" />
             <span className="text-[9px] font-bold uppercase tracking-widest">View</span>
           </button>

           <div className="w-px h-8 bg-neutral-900 mx-1" />

           <button 
             onClick={() => setShowHistory(!showHistory)}
             className={cn(
               "flex flex-col items-center gap-1.5 transition-all px-4 py-1 rounded-xl", 
               showHistory ? "text-white bg-neutral-900 shadow-inner" : "text-neutral-500 hover:text-neutral-300"
             )}
           >
             <History className="w-5 h-5" />
             <span className="text-[9px] font-bold uppercase tracking-widest">History</span>
           </button>

           <button 
             onClick={saveToHistory}
             className="flex flex-col items-center gap-1.5 text-neutral-500 hover:text-white transition-all px-4 py-1 rounded-xl"
           >
             <Save className="w-5 h-5" />
             <span className="text-[9px] font-bold uppercase tracking-widest">Save</span>
           </button>

           <div className="relative group">
             <button className="flex flex-col items-center gap-1.5 text-neutral-500 hover:text-white transition-all px-4 py-1 rounded-xl">
               <Plus className="w-5 h-5" />
               <span className="text-[9px] font-bold uppercase tracking-widest">More</span>
             </button>
             
             {/* Tooltip-like menu for Upload/Download */}
             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 hidden group-hover:flex flex-col bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl min-w-[140px]">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-800 transition-colors text-xs font-medium"
                >
                  <Upload className="w-4 h-4 text-neutral-400" />
                  Upload
                </button>
                <button 
                  onClick={downloadFile}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-800 transition-colors text-xs font-medium border-t border-neutral-800"
                >
                  <Download className="w-4 h-4 text-neutral-400" />
                  Download
                </button>
             </div>
           </div>

           <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".html,.htm"
            className="hidden"
          />
        </div>
      </footer>
    </div>
  );
}
