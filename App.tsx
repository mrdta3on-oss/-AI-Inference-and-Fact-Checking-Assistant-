
import React, { useState, useEffect } from 'react';
import { analyzeStructureAndBias, performFactCheck } from './services/geminiService';
import AnalysisView from './components/AnalysisView';
import { AnalysisState, AnalysisStatus } from './types';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisState | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;

    // Start loading state
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);
    
    // Explicitly clear previous result to unmount AnalysisView and free memory
    setResult(null);
    
    // Allow React to process the state change (unmount) before setting new skeleton
    await new Promise(resolve => setTimeout(resolve, 0));
    
    // Initialize skeleton result to allow UI to mount
    setResult({
      logic: null,
      bias: null,
      factCheckText: null,
      sources: []
    });

    try {
      // Create promises for parallel execution
      const logicPromise = analyzeStructureAndBias(inputText)
        .then(data => {
          setResult(prev => prev ? { ...prev, logic: data.logic, bias: data.bias } : null);
          return data;
        });

      const factsPromise = performFactCheck(inputText)
        .then(data => {
          setResult(prev => prev ? { ...prev, factCheckText: data.text, sources: data.sources } : null);
          return data;
        });

      // Execute both in parallel
      await Promise.all([logicPromise, factsPromise]);
      
      setStatus(AnalysisStatus.COMPLETE);

    } catch (error) {
      console.error(error);
      setErrorMsg("حدث خطأ أثناء تحليل النص. يرجى المحاولة مرة أخرى.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen text-right transition-colors duration-300" dir="rtl">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
              ب
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">برهان <span className="text-brand-600 dark:text-brand-400 font-light">| Burhan AI</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-colors"
              title={theme === 'light' ? "تفعيل الوضع الداكن" : "تفعيل الوضع الفاتح"}
            >
              {theme === 'light' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
            <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium hidden sm:block">عن المشروع</a>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Intro Section */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            حلّل أي نص، اكتشف الحقيقة.
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            مساعدك الذكي لتحليل الحجج المنطقية، كشف التحيز العاطفي، والتحقق من صحة المعلومات باستخدام الذكاء الاصطناعي.
          </p>
        </div>

        {/* Input Area */}
        <div className="bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-brand-500 transition-all duration-300">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="الصق نص المقالة، الخطاب، أو المنشور هنا للتحليل..."
            className="w-full min-h-[160px] p-4 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 border-none outline-none resize-y rounded-xl text-lg bg-transparent"
            disabled={status === AnalysisStatus.ANALYZING}
          />
          <div className="flex justify-between items-center px-4 pb-2 mt-2">
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
              {inputText.length > 0 ? `${inputText.length} حرف` : ''}
            </span>
            <button
              onClick={handleAnalyze}
              disabled={!inputText.trim() || status === AnalysisStatus.ANALYZING}
              className={`
                px-6 py-2.5 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center gap-2
                ${(!inputText.trim() || status === AnalysisStatus.ANALYZING)
                  ? 'bg-gray-300 dark:bg-slate-600 cursor-not-allowed shadow-none' 
                  : 'bg-brand-600 hover:bg-brand-700 hover:shadow-brand-500/30 dark:bg-brand-600 dark:hover:bg-brand-500'}
              `}
            >
              {status === AnalysisStatus.ANALYZING ? (
                <>
                  <svg className="animate-spin -mr-1 ml-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  جاري التحليل...
                </>
              ) : (
                <>
                  <span>✨ بدء التحليل</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-800 flex items-center gap-3 animate-fadeIn">
            <span className="text-xl">⚠️</span>
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Results Area */}
        {result && (
           <AnalysisView data={result} />
        )}

      </main>

      <footer className="mt-20 py-8 text-center text-gray-400 dark:text-gray-500 text-sm border-t border-gray-200 dark:border-slate-800 transition-colors duration-300">
        <p>مدعوم بواسطة Google Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
