import React, { useState, useCallback, useRef } from 'react';
import { Upload, HelpCircle, Eye, Crosshair, MessageSquare, Send, X, Box, Settings } from 'lucide-react';
import Viewer3D from './components/Viewer3D';
import { FileData, ViewerMode, ChatMessage } from './types';
import { analyzeStructureImage } from './services/geminiService';

const EXAMPLE_MODEL = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/SciFiHelmet/glTF-Binary/SciFiHelmet.glb"; // Placeholder if they don't have a file

const App: React.FC = () => {
  const [file, setFile] = useState<FileData | null>(null);
  const [mode, setMode] = useState<ViewerMode>(ViewerMode.ORBIT);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [scale, setScale] = useState(1); // Scale factor (Inventor often exports mm, Threejs uses meters)
  
  // AI Chat State
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [snapshotTrigger, setSnapshotTrigger] = useState(0);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (uploadedFile) {
      const url = URL.createObjectURL(uploadedFile);
      const extension = uploadedFile.name.split('.').pop()?.toLowerCase() || '';
      setFile({
        name: uploadedFile.name,
        url,
        extension
      });
    }
  };

  const loadExample = () => {
    setFile({
      name: "Esempio Struttura.glb",
      url: EXAMPLE_MODEL,
      extension: "glb"
    });
  };

  // AI Logic
  const handleAnalyzeClick = () => {
    setChatOpen(true);
    // Add initial user message placeholder
    const userMsg: ChatMessage = {
      role: 'user',
      text: "Analizza la vista corrente...",
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsAnalyzing(true);
    setSnapshotTrigger(prev => prev + 1);
  };

  const handleSnapshotTaken = async (dataUrl: string) => {
    try {
      const responseText = await analyzeStructureImage(
        dataUrl, 
        "Sei un esperto di ingegneria strutturale e profili in alluminio modulare. Analizza questa immagine (prospettiva in prima persona di un modello 3D). Descrivi la struttura, suggerisci potenziali problemi di assemblaggio o rigidità, e identifica se ci sono profili non connessi o fluttuanti."
      );
      
      const aiMsg: ChatMessage = {
        role: 'model',
        text: responseText,
        image: dataUrl,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Errore durante l'analisi.", timestamp: Date.now() }]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-neutral-900 text-white font-sans overflow-hidden">
      
      {/* Main 3D Viewport */}
      <div className="flex-1 relative h-full">
        {/* Top Bar Overlay */}
        <div className="absolute top-0 left-0 w-full p-4 z-10 flex justify-between items-start pointer-events-none">
          <div className="bg-black/60 backdrop-blur-md p-3 rounded-lg border border-white/10 pointer-events-auto">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Box className="text-blue-500" /> AluWalk 3D
            </h1>
            <p className="text-xs text-neutral-400">Inventor STEP/GLB Viewer</p>
          </div>

          <div className="flex gap-2 pointer-events-auto">
             <button 
              onClick={() => setMode(ViewerMode.ORBIT)}
              className={`p-3 rounded-lg flex items-center gap-2 transition-all ${mode === ViewerMode.ORBIT ? 'bg-blue-600' : 'bg-neutral-800 hover:bg-neutral-700'}`}
            >
              <Eye size={18} /> Orbita
            </button>
            <button 
              id="fps-start-btn"
              onClick={() => setMode(ViewerMode.FPS)}
              className={`p-3 rounded-lg flex items-center gap-2 transition-all ${mode === ViewerMode.FPS ? 'bg-green-600' : 'bg-neutral-800 hover:bg-neutral-700'}`}
            >
              <Crosshair size={18} /> Prima Persona
            </button>
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-3 bg-neutral-800 rounded-lg hover:bg-neutral-700"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* 3D Scene */}
        <div className="w-full h-full cursor-crosshair">
          <Viewer3D 
            file={file} 
            mode={mode} 
            scale={scale} 
            onTakeSnapshot={handleSnapshotTaken}
            snapshotTrigger={snapshotTrigger}
          />
        </div>

        {/* FPS Instructions Overlay (Only visible in FPS mode and when not locked ideally, but here persistent for clarity) */}
        {mode === ViewerMode.FPS && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur text-white px-6 py-3 rounded-full border border-white/10 pointer-events-none text-sm z-10">
            <span className="font-bold text-green-400">WASD</span> per muoversi • <span className="font-bold text-green-400">Space</span> salta • <span className="font-bold text-green-400">Mouse</span> guarda • <span className="font-bold text-red-400">ESC</span> esci
          </div>
        )}

        {/* Empty State */}
        {!file && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
            <div className="text-center p-8 border-2 border-dashed border-neutral-700 rounded-xl max-w-lg">
              <Upload className="mx-auto h-12 w-12 text-neutral-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">Carica il tuo modello 3D</h3>
              <p className="text-neutral-400 mb-6">
                Supporta .glb, .gltf, .stl, .obj. <br/>
                <span className="text-yellow-500 text-sm">
                  Da Inventor: Esporta come GLB (Binary) o STL per la migliore performance web.
                </span>
              </p>
              <div className="flex gap-4 justify-center">
                 <label className="cursor-pointer bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-medium transition-colors">
                  Scegli File
                  <input type="file" className="hidden" accept=".glb,.gltf,.stl,.obj" onChange={handleFileUpload} />
                </label>
                <button onClick={loadExample} className="text-neutral-400 hover:text-white underline text-sm">
                  Carica Esempio
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar Controls */}
      {isSidebarOpen && (
        <div className="w-80 bg-neutral-900 border-l border-white/10 flex flex-col z-20 shadow-2xl">
          <div className="p-4 border-b border-white/10 flex justify-between items-center">
            <h2 className="font-bold">Impostazioni</h2>
            <button onClick={() => setSidebarOpen(false)}><X size={18} /></button>
          </div>
          
          <div className="p-4 space-y-6 flex-1 overflow-y-auto">
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase mb-2">File Attivo</label>
              <div className="bg-neutral-800 p-2 rounded text-sm truncate">
                {file ? file.name : "Nessun file caricato"}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase mb-2">Scala Modello</label>
              <input 
                type="range" 
                min="0.001" 
                max="2" 
                step="0.001" 
                value={scale} 
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-neutral-500 mt-1">
                <span>mm (0.001)</span>
                <span>cm (0.01)</span>
                <span>m (1.0)</span>
              </div>
              <div className="text-right text-xs mt-1 text-blue-400">{scale}</div>
            </div>

             <div className="bg-neutral-800 p-4 rounded-lg">
                <h3 className="font-bold mb-2 text-sm flex items-center gap-2">
                   <HelpCircle size={14} /> Guida Rapida
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  L'alluminio modulare è spesso disegnato in millimetri. Se il modello appare gigante, riduci la scala a 0.001. Se è invisibile, aumenta a 1.0.
                </p>
             </div>
          </div>

          <div className="p-4 border-t border-white/10 bg-neutral-800/50">
            <button 
              onClick={handleAnalyzeClick}
              disabled={!file || isAnalyzing}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-neutral-700 disabled:text-neutral-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-purple-500/20"
            >
              {isAnalyzing ? (
                <span className="animate-pulse">Analisi in corso...</span>
              ) : (
                <>
                  <MessageSquare size={18} /> Ispezione AI
                </>
              )}
            </button>
             <p className="text-[10px] text-center mt-2 text-neutral-500">Powered by Gemini Pro Vision</p>
          </div>
        </div>
      )}

      {/* AI Chat Modal */}
      {chatOpen && (
        <div className="absolute top-20 right-80 w-96 max-h-[600px] flex flex-col bg-neutral-800 border border-white/10 rounded-xl shadow-2xl z-30 overflow-hidden">
           <div className="p-3 bg-neutral-900 border-b border-white/10 flex justify-between items-center">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                Ingegnere AI
              </h3>
              <button onClick={() => setChatOpen(false)} className="text-neutral-400 hover:text-white"><X size={16} /></button>
           </div>
           
           <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin h-[300px]">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  {msg.image && msg.role === 'model' && (
                     <img src={msg.image} alt="snapshot" className="w-32 h-24 object-cover rounded-lg mb-2 border border-white/10" />
                  )}
                  <div className={`max-w-[85%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-neutral-700 text-neutral-200'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAnalyzing && (
                 <div className="flex justify-start">
                    <div className="bg-neutral-700 p-3 rounded-lg text-xs text-neutral-400 italic">
                       Sto osservando la struttura...
                    </div>
                 </div>
              )}
           </div>
        </div>
      )}

    </div>
  );
};

export default App;