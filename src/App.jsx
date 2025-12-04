import React, { useState, useEffect, useRef } from 'react';
import { Upload, Download, Wand2, X, Sun, Moon, Loader2 } from 'lucide-react';
import { env, AutoModel, AutoProcessor, RawImage } from '@xenova/transformers';

import CookingLoader from './CookingLoader';
import ComparisonSlider from './ComparisonSlider';

env.allowLocalModels = false; 
env.useBrowserCache = true;

function App() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('Idle');
  
  const [loading, setLoading] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(true);
  
  // Default Light Mode (false)
  const [darkMode, setDarkMode] = useState(false);
  
  const modelRef = useRef(null);
  const processorRef = useRef(null);

  // LOGIC DARK MODE
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(!darkMode);

  // LOGIC AI
  useEffect(() => {
    const loadModel = async () => {
      setStatus('Downloading AI Model...');
      try {
        const model_id = 'briaai/RMBG-1.4';
        if (!modelRef.current) {
            modelRef.current = await AutoModel.from_pretrained(model_id, { quantized: true });
            processorRef.current = await AutoProcessor.from_pretrained(model_id);
        }
        setStatus('Ready');
      } catch (err) {
        console.error(err);
        setStatus('Connection Error');
      } finally {
        setIsModelLoading(false);
      }
    };
    loadModel();
  }, []);

  const processImage = async (file) => {
    if (!modelRef.current || !processorRef.current) return;
    
    setLoading(true);
    setStatus('Processing...');
    setResult(null);
    
    try {
        const imgUrl = URL.createObjectURL(file);
        setImage(imgUrl);

        const rawImage = await RawImage.fromURL(imgUrl);
        const { pixel_values } = await processorRef.current(rawImage);

        setStatus('AI Magic happening...');
        const { output } = await modelRef.current({ input: pixel_values });

        setStatus('Finishing...');
        
        const mask = await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(rawImage.width, rawImage.height);
        
        const canvas = document.createElement('canvas');
        canvas.width = rawImage.width;
        canvas.height = rawImage.height;
        const ctx = canvas.getContext('2d');

        ctx.drawImage(rawImage.toCanvas(), 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < imgData.data.length; i += 4) {
            imgData.data[i + 3] = mask.data[i / 4]; 
        }

        ctx.putImageData(imgData, 0, 0);
        setResult(canvas.toDataURL('image/png'));
        setStatus('Success');

    } catch (err) {
        console.error("Error:", err);
        setImage(null);
    } finally {
        setTimeout(() => { setLoading(false); }, 800);
    }
  };

  const handleUpload = (e) => {
      const file = e.target.files[0];
      if(file) processImage(file);
  };

  const handleDownload = () => {
      if(result) {
          const a = document.createElement('a');
          a.href = result;
          a.download = 'CiptaRemove-Result.png';
          a.click();
      }
  }

  return (
    // CONTAINER UTAMA
    // bg-gray-50 = Warna Light Mode (Abu Terang)
    // dark:bg-gray-900 = Warna Dark Mode (Biru Gelap)
    // text-gray-900 = Teks Hitam (Light)
    // dark:text-gray-100 = Teks Putih (Dark)
    
    <div className="min-h-screen font-sans flex flex-col items-center py-8 px-4 md:py-12 md:px-8 overflow-x-hidden transition-colors duration-300 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      
      {/* HEADER AREA */}
      <div className="w-full max-w-6xl flex flex-col items-center relative mb-8">
        
        {/* === TOMBOL TOGGLE (DESKTOP ONLY) === */}
        {/* Absolute di pojok kanan atas, hanya muncul di layar md ke atas */}
        <button 
            onClick={toggleTheme}
            className="hidden md:flex absolute right-0 top-0 p-3 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-md border border-gray-200 dark:border-gray-700 hover:scale-110 transition-all items-center justify-center"
            title="Toggle Theme"
        >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* JUDUL */}
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-center text-gray-900 dark:text-white">
            Remove<span className="text-indigo-600 dark:text-indigo-400">Background</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm md:text-lg mt-2 text-center">
            AI-Powered Transparency Tool by Cipta Digital
        </p>
        
        {/* STATUS BADGE */}
        <div className={`mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border transition-all duration-300 ${status.includes('Ready') || status.includes('Success') ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' : 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800'}`}>
            {isModelLoading ? <Loader2 size={12} className="animate-spin"/> : <span className={`w-2 h-2 rounded-full ${status.includes('Ready') || status.includes('Success') ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></span>}
            {isModelLoading ? 'Initializing Engine...' : status}
        </div>

        {/* === TOMBOL TOGGLE (MOBILE ONLY) === */}
        {/* Muncul di bawah status badge, hanya di layar kecil */}
        <div className="md:hidden mt-4">
            <button 
                onClick={toggleTheme}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-sm border border-gray-200 dark:border-gray-700 text-xs font-bold"
            >
                {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
        </div>

      </div>

      {/* CARD CONTAINER */}
      <div className="w-full max-w-6xl bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 transition-colors duration-300">
        
        {/* LEFT: UPLOAD AREA */}
        <div className="flex-1 w-full order-1">
            <div className={`w-full aspect-square md:aspect-auto md:h-[450px] rounded-2xl border-2 border-dashed transition-all relative flex flex-col items-center justify-center p-4 overflow-hidden group 
                ${!image && !loading 
                    ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30 hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 cursor-pointer' 
                    : 'border-transparent bg-white dark:bg-gray-800 shadow-sm'}`}>
                
                {loading && image && <CookingLoader imageSrc={image} />}

                {!image && !loading ? (
                    <>
                        <input type="file" onChange={handleUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" accept="image/*" disabled={isModelLoading} />
                        
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-white dark:bg-gray-700 rounded-full shadow-md flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform text-indigo-600 dark:text-indigo-400">
                            <Upload size={28} className="md:w-8 md:h-8"/>
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-gray-800 dark:text-white">Upload Image</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm mt-2 text-center max-w-xs">
                            {isModelLoading ? "Please wait, engine is starting..." : "Tap to upload or drop file"}
                        </p>
                    </>
                ) : image && !loading ? (
                    <div className="relative w-full h-full flex items-center justify-center animate-in fade-in">
                        <img src={image} className="w-full h-full object-contain rounded-lg" alt="Original" />
                        
                        <button onClick={() => { setImage(null); setResult(null); }} className="absolute top-2 right-2 p-2 bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-200 hover:text-red-500 dark:hover:text-red-400 rounded-full shadow-md border border-gray-100 dark:border-gray-600 transition-all hover:rotate-90 z-20">
                            <X size={18} />
                        </button>
                    </div>
                ) : null}
            </div>
        </div>

        {/* RIGHT: RESULT AREA */}
        <div className="flex-1 w-full order-2 flex flex-col gap-4">
            
            <div className={`flex-1 min-h-[300px] md:min-h-0 md:h-[380px] rounded-2xl overflow-hidden relative 
                ${result 
                    ? 'border-gray-200 dark:border-gray-600 shadow-inner bg-gray-50 dark:bg-gray-800' 
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30 flex flex-col items-center justify-center'}`}>
                
                {result ? (
                    <ComparisonSlider original={image} result={result} />
                ) : (
                    <div className="text-center text-gray-400 dark:text-gray-500 flex flex-col items-center px-4">
                        <div className="w-14 h-14 md:w-16 md:h-16 mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                            <Wand2 size={24} className={`md:w-7 md:h-7 ${loading ? "animate-pulse text-indigo-400" : "text-gray-300 dark:text-gray-600"}`} />
                        </div>
                        <p className="font-medium text-sm md:text-base">
                            {loading ? "Magic in progress..." : "No image processed yet"}
                        </p>
                    </div>
                )}
            </div>
            
            <div className="h-12 md:h-14 mt-auto">
                <button 
                    disabled={!result || loading}
                    onClick={handleDownload}
                    className="w-full h-full bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-400 dark:disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 text-sm md:text-base"
                >
                    <Download size={18} className="md:w-5 md:h-5" /> Download Result
                </button>
            </div>
        </div>

      </div>
      
      {/* Footer */}
      <div className="mt-8 md:mt-12 text-gray-400 dark:text-gray-500 text-xs text-center">
        &copy; 2024 Cipta Digital AI. All rights reserved.
      </div>

    </div>
  );
}

export default App;