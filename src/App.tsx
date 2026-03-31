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
    <div className="flex flex-col h-screen bg-neutral-50 text-neutral-900 font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-neutral-200 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neutral-900 rounded-lg">
            <Code className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Code Studio</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
            title="Upload HTML"
          >
            <Upload className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".html,.htm"
            className="hidden"
          />
          <button
            onClick={downloadFile}
            className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
            title="Download HTML"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={saveToHistory}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors font-medium text-sm"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="flex px-6 bg-white border-b border-neutral-200">
        <button
          onClick={() => setActiveTab('code')}
          className={cn(
            "px-6 py-3 text-sm font-medium transition-all relative",
            activeTab === 'code' ? "text-neutral-900" : "text-neutral-500 hover:text-neutral-700"
          )}
        >
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4" />
            Code
          </div>
          {activeTab === 'code' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900"
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab('viewer')}
          className={cn(
            "px-6 py-3 text-sm font-medium transition-all relative",
            activeTab === 'viewer' ? "text-neutral-900" : "text-neutral-500 hover:text-neutral-700"
          )}
        >
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Viewer
          </div>
          {activeTab === 'viewer' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900"
            />
          )}
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'code' ? (
            <motion.div
              key="code"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex h-full"
            >
              {/* Sidebar: History */}
              <aside className="w-72 border-r border-neutral-200 bg-white overflow-y-auto hidden md:block">
                <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                    <History className="w-3 h-3" />
                    History
                  </h2>
                  <button 
                    onClick={() => { setCode(DEFAULT_HTML); setFileName('untitled.html'); }}
                    className="p-1 hover:bg-neutral-100 rounded"
                    title="New File"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-2 space-y-1">
                  {history.length === 0 ? (
                    <div className="p-8 text-center">
                      <FileCode className="w-8 h-8 text-neutral-200 mx-auto mb-2" />
                      <p className="text-xs text-neutral-400">No saved files yet</p>
                    </div>
                  ) : (
                    history.map((file) => (
                      <div
                        key={file.id}
                        className="group flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50 cursor-pointer transition-colors"
                        onClick={() => loadFromHistory(file)}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <FileCode className="w-4 h-4 text-neutral-400 shrink-0" />
                          <div className="overflow-hidden">
                            <p className="text-sm font-medium truncate">{file.name}</p>
                            <p className="text-[10px] text-neutral-400">
                              {new Date(file.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteFromHistory(file.id);
                          }}
                          className="p-1 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </aside>

              {/* Editor */}
              <div className="flex-1 flex flex-col bg-white">
                <div className="px-4 py-2 border-b border-neutral-100 flex items-center gap-2">
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    className="text-sm font-mono bg-transparent border-none focus:ring-0 w-full"
                    placeholder="filename.html"
                  />
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 p-6 font-mono text-sm resize-none focus:outline-none bg-neutral-50"
                  spellCheck={false}
                  placeholder="Write your HTML here..."
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="viewer"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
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

      {/* Footer / Mobile Nav */}
      <footer className="md:hidden border-t border-neutral-200 bg-white p-4">
        <div className="flex justify-around items-center">
           <button 
             onClick={() => setActiveTab('code')}
             className={cn("flex flex-col items-center gap-1", activeTab === 'code' ? "text-neutral-900" : "text-neutral-400")}
           >
             <Code className="w-5 h-5" />
             <span className="text-[10px] font-bold uppercase tracking-tighter">Code</span>
           </button>
           <button 
             onClick={() => setActiveTab('viewer')}
             className={cn("flex flex-col items-center gap-1", activeTab === 'viewer' ? "text-neutral-900" : "text-neutral-400")}
           >
             <Eye className="w-5 h-5" />
             <span className="text-[10px] font-bold uppercase tracking-tighter">Viewer</span>
           </button>
        </div>
      </footer>
    </div>
  );
}
