
import React, { useState } from 'react';
import { AnalysisState, LogicAnalysis, BiasAnalysis, WebSource } from '../types';

interface AnalysisViewProps {
  data: AnalysisState;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'logic' | 'bias' | 'facts'>('logic');

  const handleExport = () => {
    const { logic, bias, factCheckText, sources } = data;
    const lines = [];

    lines.push("📄 تقرير تحليل برهان (Burhan AI Analysis Report)");
    lines.push(`📅 التاريخ: ${new Date().toLocaleDateString('ar-EG')}`);
    lines.push("=============================================\n");

    if (logic) {
      lines.push("🧠 البناء المنطقي (Logical Structure)");
      lines.push("------------------------------------");
      lines.push(`الاستنتاج الرئيسي: ${logic.conclusion}`);
      lines.push(`قوة الحجة: ${logic.logicalStrength === 'Strong' ? 'قوي' : logic.logicalStrength === 'Moderate' ? 'متوسط' : 'ضعيف'}`);
      lines.push("\nالمقدمات (Premises):");
      logic.premises.forEach((p, i) => lines.push(`  ${i + 1}. ${p}`));
      lines.push(`\nالنقد التحليلي:\n${logic.critique}\n`);
      lines.push("------------------------------------\n");
    }

    if (bias) {
      lines.push("⚖️ تحليل التحيز (Bias Analysis)");
      lines.push("------------------------------");
      lines.push(`مؤشر الانحياز: ${bias.biasScore}/100`);
      lines.push(`النبرة العامة: ${bias.tone}`);
      lines.push(`الكلمات العاطفية: ${bias.emotionalWords.join(', ') || 'لا يوجد'}`);
      lines.push("\nالمغالطات المنطقية:");
      if (bias.fallacies.length > 0) {
        bias.fallacies.forEach(f => lines.push(`  - ${f.name}: ${f.description}`));
      } else {
        lines.push("  لا يوجد مغالطات واضحة.");
      }
      lines.push("\n------------------------------------\n");
    }

    if (factCheckText || sources.length > 0) {
      lines.push("🔍 التحقق والمصادر (Fact Check)");
      lines.push("-------------------------------");
      lines.push(factCheckText || "جاري التحقق أو لم يتم العثور على نتائج نصية...");
      
      if (sources.length > 0) {
        lines.push("\nالمصادر المكتشفة:");
        sources.forEach(s => {
          lines.push(`  - ${s.title}: ${s.uri}`);
          if (s.snippet) lines.push(`    سياق: "${s.snippet}"`);
        });
      }
    }

    // Add BOM for better Unicode handling
    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `burhan-analysis-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const TabButton = ({ id, label, icon }: { id: typeof activeTab, label: string, icon: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex-1 py-4 px-2 sm:px-6 text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
        activeTab === id
          ? 'text-brand-600 border-b-2 border-brand-600 bg-white dark:bg-slate-800 dark:text-brand-400 dark:border-brand-400'
          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700'
      }`}
    >
      <span>{icon}</span>
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{label.split(' ')[0]}</span>
    </button>
  );

  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden mt-6 animate-fadeIn transition-colors duration-300">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 gap-4">
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            📊 نتائج التحليل
        </h2>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-700 dark:text-brand-200 bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 dark:hover:bg-brand-900/50 rounded-lg transition-colors border border-brand-200 dark:border-brand-800"
          title="حفظ التقرير كملف نصي"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          تصدير التقرير
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50">
        <TabButton id="logic" label="البناء المنطقي" icon="🧠" />
        <TabButton id="bias" label="كشف التحيز" icon="⚖️" />
        <TabButton id="facts" label="التحقق والمصادر" icon="🔍" />
      </div>

      {/* Content */}
      <div className="p-6 min-h-[400px]">
        {activeTab === 'logic' && (
          data.logic ? <LogicTab logic={data.logic} /> : <LoadingSkeleton message="جاري تحليل البناء المنطقي..." />
        )}
        {activeTab === 'bias' && (
          data.bias ? <BiasTab bias={data.bias} /> : <LoadingSkeleton message="جاري تحليل نبرة النص والتحيز..." />
        )}
        {activeTab === 'facts' && <FactsTab text={data.factCheckText} sources={data.sources} />}
      </div>
    </div>
  );
};

const LoadingSkeleton: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center h-64 text-center space-y-4 animate-pulse">
    <div className="w-16 h-16 border-4 border-brand-200 dark:border-slate-700 border-t-brand-600 dark:border-t-brand-400 rounded-full animate-spin"></div>
    <p className="text-gray-500 dark:text-gray-400 font-medium">{message}</p>
  </div>
);

const LogicTab: React.FC<{ logic: LogicAnalysis }> = ({ logic }) => {
  const strengthColor = 
    logic.logicalStrength === 'Strong' ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
    logic.logicalStrength === 'Moderate' ? 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' :
    'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';

  const strengthLabel = 
    logic.logicalStrength === 'Strong' ? 'قوي' :
    logic.logicalStrength === 'Moderate' ? 'متوسط' : 'ضعيف';

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">تحليل الحجج</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-bold border ${strengthColor}`}>
          قوة الحجة: {strengthLabel}
        </span>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-brand-50 dark:bg-sky-900/20 rounded-lg border border-brand-100 dark:border-sky-800">
          <h4 className="text-sm font-bold text-brand-900 dark:text-sky-300 mb-2 uppercase tracking-wide">الاستنتاج الرئيسي (Conclusion)</h4>
          <p className="text-gray-800 dark:text-gray-200 text-lg leading-relaxed">{logic.conclusion}</p>
        </div>

        <div className="relative border-r-2 border-gray-200 dark:border-slate-700 pr-4 mr-2 space-y-4">
          <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide -mr-[21px] bg-white dark:bg-slate-800 pb-2 inline-block">المقدمات (Premises)</h4>
          {logic.premises.map((premise, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md border border-transparent dark:border-slate-700">
              <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-gray-200 dark:bg-slate-600 text-gray-600 dark:text-gray-300 rounded-full text-xs font-bold">
                {idx + 1}
              </span>
              <p className="text-gray-700 dark:text-gray-300">{premise}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-slate-700">
          <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-2">النقد التحليلي</h4>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{logic.critique}</p>
        </div>
      </div>
    </div>
  );
};

const BiasTab: React.FC<{ bias: BiasAnalysis }> = ({ bias }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">مؤشرات اللغة</h3>
        <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">مؤشر الانحياز:</span>
            <div className="w-32 h-4 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-1000 ${bias.biasScore > 50 ? 'bg-red-500' : 'bg-green-500'}`} 
                    style={{ width: `${bias.biasScore}%` }}
                ></div>
            </div>
            <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{bias.biasScore}/100</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-red-50 dark:bg-red-900/10 p-5 rounded-xl border border-red-100 dark:border-red-900/30">
          <h4 className="flex items-center gap-2 text-red-800 dark:text-red-300 font-bold mb-4">
            <span>🔥</span> كلمات عاطفية / مشحونة
          </h4>
          <div className="flex flex-wrap gap-2">
            {bias.emotionalWords.length > 0 ? (
              bias.emotionalWords.map((word, idx) => (
                <span key={idx} className="bg-white dark:bg-red-900/40 text-red-700 dark:text-red-200 px-3 py-1 rounded border border-red-200 dark:border-red-800 text-sm shadow-sm">
                  {word}
                </span>
              ))
            ) : (
                <span className="text-gray-500 dark:text-gray-400 italic text-sm">لم يتم اكتشاف كلمات مشحونة بشكل ملحوظ.</span>
            )}
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/10 p-5 rounded-xl border border-amber-100 dark:border-amber-900/30">
          <h4 className="flex items-center gap-2 text-amber-800 dark:text-amber-400 font-bold mb-4">
            <span>⚠️</span> المغالطات المنطقية
          </h4>
          <ul className="space-y-3">
             {bias.fallacies.length > 0 ? (
                bias.fallacies.map((fallacy, idx) => (
                    <li key={idx} className="bg-white dark:bg-slate-800 p-3 rounded border border-amber-200 dark:border-amber-800/50 shadow-sm">
                    <div className="font-bold text-amber-900 dark:text-amber-300 text-sm">{fallacy.name}</div>
                    <div className="text-gray-600 dark:text-gray-400 text-xs mt-1">{fallacy.description}</div>
                    </li>
                ))
             ) : (
                <span className="text-gray-500 dark:text-gray-400 italic text-sm">لم يتم اكتشاف مغالطات واضحة.</span>
             )}
          </ul>
        </div>
      </div>
      
      <div className="mt-4 p-4 bg-gray-50 dark:bg-slate-700/30 rounded-lg">
          <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">النبرة العامة (Tone)</h4>
          <p className="text-gray-600 dark:text-gray-400">{bias.tone}</p>
      </div>
    </div>
  );
};

const FactsTab: React.FC<{ text: string | null; sources: WebSource[] }> = ({ text, sources }) => {
  // Simple markdown renderer for links (basic logic)
  const renderText = (raw: string) => {
    return raw.split('\n').map((line, i) => <p key={i} className="mb-3">{line}</p>);
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  if (!text && sources.length === 0) {
      return <LoadingSkeleton message="جاري البحث في الويب والتحقق من المصادر..." />;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">التحقق والبحث المضاد</h3>
      
      <div className="prose prose-blue dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-slate-900/50 p-6 rounded-xl border border-gray-100 dark:border-slate-700">
        {text ? renderText(text) : <p className="italic text-gray-400">جاري البحث...</p>}
      </div>

      {sources.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">المصادر المكتشفة</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sources.map((source, idx) => {
               const hostname = getHostname(source.uri);
               const faviconUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`;
               const displayTitle = source.title.length > 60 ? source.title.substring(0, 60) + '...' : source.title;
               
               return (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-start p-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg hover:shadow-md hover:border-brand-300 dark:hover:border-brand-500 transition-all group"
                  title={source.title}
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-gray-50 dark:bg-slate-700 border border-gray-100 dark:border-slate-600 rounded-lg flex items-center justify-center ml-2 overflow-hidden relative">
                     {/* Fallback Icon */}
                     <svg className="w-5 h-5 text-gray-300 dark:text-gray-500 absolute" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                     </svg>
                    <img 
                      src={faviconUrl} 
                      alt="" 
                      className="w-6 h-6 object-contain relative z-10 bg-white dark:bg-slate-700"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
                        {displayTitle}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate font-mono mt-1" dir="ltr">
                        {hostname}
                      </p>
                      {source.snippet && (
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2 border-t border-gray-100 dark:border-slate-700 pt-2 italic line-clamp-2">
                            "{source.snippet}"
                        </p>
                      )}
                  </div>
                </a>
               );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisView;
