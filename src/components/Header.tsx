import React from 'react';
import { 
  Sparkles, 
  Zap, 
  Video, 
  Layers, 
  FileCode2, 
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { TokenMode, TokenTelemetry } from '../types';
import { TOKEN_CONFIGS } from '../utils/videoProcessor';

interface HeaderProps {
  tokenMode: TokenMode;
  onTokenModeChange: (mode: TokenMode) => void;
  telemetry?: TokenTelemetry;
  onOpenNewSession: () => void;
  onOpenGraphView?: () => void;
  skillsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  tokenMode,
  onTokenModeChange,
  telemetry,
  onOpenNewSession,
  onOpenGraphView,
  skillsCount,
}) => {
  const currentConfig = TOKEN_CONFIGS[tokenMode];

  return (
    <header id="app-header" className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl overflow-hidden bg-slate-950 border border-slate-700/80 shadow-lg shadow-emerald-500/10 flex items-center justify-center relative flex-shrink-0">
            <img
              src="/favicon.png"
              alt="App Logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
                Workday Screen <span className="text-emerald-400 font-mono text-sm">→</span> Skills.md
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800/60">
                <ShieldCheck className="h-3 w-3" /> No Audio • Visual Only
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              AI Screen Share Procedural Workflow & Skill Specification Extractor
            </p>
          </div>
        </div>

        {/* Center & Right Controls */}
        <div className="flex items-center gap-3">
          {/* Token Savings Badge */}
          {telemetry && (
            <div 
              id="token-savings-badge"
              className="hidden md:flex items-center gap-2 bg-slate-800/90 border border-emerald-500/30 px-3 py-1 rounded-lg text-xs"
            >
              <Zap className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              <div className="text-left">
                <div className="text-slate-300 font-medium leading-none">
                  <span className="text-emerald-400 font-bold">{telemetry.tokenSavingsPercent}%</span> Tokens Saved
                </div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  {telemetry.keyframesAnalyzed} kf sent vs {telemetry.rawVideoEquivalentTokens.toLocaleString()} raw
                </div>
              </div>
            </div>
          )}

          {/* Token Mode Selector */}
          <div className="relative group">
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 hover:border-slate-600 px-3 py-1.5 rounded-lg text-xs text-slate-200 cursor-pointer transition-colors">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span className="font-medium hidden sm:inline">Budget:</span>
              <span className="text-emerald-400 font-semibold">{currentConfig.label.split(' ')[0]}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </div>

            {/* Dropdown menu */}
            <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
              <div className="text-[11px] font-semibold text-slate-400 px-2 py-1 uppercase tracking-wider">
                Token Optimization Mode
              </div>
              {(['eco', 'balanced', 'fidelity'] as TokenMode[]).map((mode) => {
                const cfg = TOKEN_CONFIGS[mode];
                const active = tokenMode === mode;
                return (
                  <button
                    key={mode}
                    id={`btn-token-mode-${mode}`}
                    onClick={() => onTokenModeChange(mode)}
                    className={`w-full text-left p-2 rounded-lg transition-colors text-xs ${
                      active 
                        ? 'bg-emerald-950/80 border border-emerald-700/60 text-emerald-200' 
                        : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{cfg.label}</span>
                      {active && <span className="text-[10px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.2 rounded">Active</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{cfg.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Workflow Graph Toggle */}
          {skillsCount > 0 && onOpenGraphView && (
            <button
              id="btn-open-graph-view"
              onClick={onOpenGraphView}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              title="View Visual Workflow Sequence Graph"
            >
              <Layers className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden md:inline">Workflow Graph</span>
            </button>
          )}

          {/* New Recording / Upload Button */}
          <button
            id="btn-new-recording-upload"
            onClick={onOpenNewSession}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold px-3.5 py-1.5 rounded-lg text-xs sm:text-sm shadow-md transition-all active:scale-95"
          >
            <Video className="h-4 w-4" />
            <span>Process Video</span>
          </button>
        </div>
      </div>
    </header>
  );
};
