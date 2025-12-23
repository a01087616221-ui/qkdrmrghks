import React from 'react';
import ReactMarkdown from 'react-markdown';

interface StaffingAnalysisProps {
  analysis: string;
  loading: boolean;
  onAnalyze: () => void;
}

const StaffingAnalysis: React.FC<StaffingAnalysisProps> = ({ analysis, loading, onAnalyze }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-indigo-900 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-700 p-2 rounded-lg">
            <svg className="w-5 h-5 text-indigo-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">AI 근무 리스크 분석</h3>
            <p className="text-indigo-300 text-xs">Gemini 2.5 Flash 기반</p>
          </div>
        </div>
        <button
          onClick={onAnalyze}
          disabled={loading}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            loading
              ? 'bg-indigo-800 text-indigo-400 cursor-not-allowed'
              : 'bg-white text-indigo-900 hover:bg-indigo-50 shadow-md'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              분석 중...
            </>
          ) : (
            '지금 분석하기'
          )}
        </button>
      </div>

      <div className="p-6 bg-slate-50 min-h-[200px]">
        {analysis ? (
          <div className="prose prose-sm prose-slate max-w-none">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-8">
            <svg className="w-12 h-12 mb-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <p>버튼을 눌러 현재 근무표의 안전성을 진단하세요.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffingAnalysis;