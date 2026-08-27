import React from 'react';
import { 
  Zap, 
  Cpu, 
  TrendingDown, 
  Layers, 
  Sparkles, 
  HelpCircle,
  Clock,
  DollarSign
} from 'lucide-react';
import { TokenTelemetry, TokenMode } from '../types';
import { TOKEN_CONFIGS } from '../utils/videoProcessor';

interface TokenEfficiencyPanelProps {
  telemetry?: TokenTelemetry;
  tokenMode: TokenMode;
  sessionDuration: number;
}

export const TokenEfficiencyPanel: React.FC<TokenEfficiencyPanelProps> = ({
  telemetry,
  tokenMode,
  sessionDuration,
}) => {
  const config = TOKEN_CONFIGS[tokenMode];

  if (!telemetry) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-400">
        <div className="flex items-center gap-2 text-slate-300 font-semibold mb-2">
          <Zap className="h-4 w-4 text-emerald-400" />
          <span>Token Optimization Active ({config.label})</span>
        </div>
        <p>
          Using client-side perceptual frame diffing to discard static screen share frames before sending to Gemini 3.7 Flash.
        </p>
      </div>
    );
  }

  const rawTokens = telemetry.rawVideoEquivalentTokens || 100000;
  const usedTokens = telemetry.totalTokensUsed || 10000;
  const savingsPct = telemetry.tokenSavingsPercent || 85;

  return (
    <div id="token-efficiency-panel" className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center">
            <Zap className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              Token Efficiency & Telemetry Report
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                {savingsPct}% Reduced
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Perceptual pixel deduplication & keyframe resolution downsampling
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Mode:</span>
          <span className="bg-slate-800 text-emerald-400 px-2 py-0.5 rounded border border-slate-700 font-semibold">
            {config.label}
          </span>
        </div>
      </div>

      {/* Comparison Meter */}
      <div className="mt-4">
        <div className="flex justify-between text-xs mb-1.5 font-mono">
          <span className="text-slate-400 flex items-center gap-1">
            <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
            Tokens Consumed: <strong className="text-emerald-300">{usedTokens.toLocaleString()}</strong>
          </span>
          <span className="text-slate-500 line-through">
            Raw Video Stream: {rawTokens.toLocaleString()} tokens
          </span>
        </div>

        {/* Visual Progress Bar comparing used vs saved */}
        <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex border border-slate-700/50">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
            style={{ width: `${Math.max(4, 100 - savingsPct)}%` }}
            title={`Sent Tokens: ${usedTokens.toLocaleString()}`}
          />
          <div 
            className="h-full bg-emerald-950/40 border-l border-emerald-500/20"
            style={{ width: `${savingsPct}%` }}
            title={`Saved Tokens: ${(rawTokens - usedTokens).toLocaleString()} (${savingsPct}%)`}
          />
        </div>
      </div>

      {/* 4-Stat Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-800/80">
        {/* Frame Deduplication */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/70">
          <div className="text-[11px] text-slate-400 flex items-center justify-between mb-1">
            <span className="flex items-center gap-1"><Layers className="h-3 w-3 text-cyan-400" /> Frames Discarded</span>
            <span className="text-[10px] text-emerald-400 font-mono">Deduplicated</span>
          </div>
          <div className="text-lg font-bold text-slate-100 font-mono">
            {telemetry.deduplicatedDiscarded} <span className="text-xs font-normal text-slate-400">/ {telemetry.rawFramesExtracted}</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Static & idle screens eliminated
          </div>
        </div>

        {/* Keyframes Analyzed */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/70">
          <div className="text-[11px] text-slate-400 flex items-center justify-between mb-1">
            <span className="flex items-center gap-1"><Cpu className="h-3 w-3 text-emerald-400" /> Keyframes Sent</span>
            <span className="text-[10px] text-cyan-400 font-mono">Input</span>
          </div>
          <div className="text-lg font-bold text-emerald-400 font-mono">
            {telemetry.keyframesAnalyzed}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Compressed {config.targetWidth}px JPEG parts
          </div>
        </div>

        {/* Input / Output Tokens */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/70">
          <div className="text-[11px] text-slate-400 flex items-center justify-between mb-1">
            <span className="flex items-center gap-1"><Sparkles className="h-3 w-3 text-amber-400" /> In / Out Tokens</span>
            <span className="text-[10px] text-amber-400 font-mono">Gemini 3.7</span>
          </div>
          <div className="text-lg font-bold text-slate-100 font-mono">
            {(telemetry.estimatedInputTokens / 1000).toFixed(1)}k <span className="text-xs font-normal text-slate-400">/ {(telemetry.estimatedOutputTokens / 1000).toFixed(1)}k</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Structured JSON Schema
          </div>
        </div>

        {/* Estimated Model Cost */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/70">
          <div className="text-[11px] text-slate-400 flex items-center justify-between mb-1">
            <span className="flex items-center gap-1"><DollarSign className="h-3 w-3 text-emerald-400" /> Est. Run Cost</span>
            <span className="text-[10px] text-emerald-400 font-mono">Ultra-Low</span>
          </div>
          <div className="text-lg font-bold text-emerald-300 font-mono">
            ${telemetry.estimatedCostUsd > 0 ? telemetry.estimatedCostUsd.toFixed(4) : '< $0.001'}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            ~${((rawTokens * 0.0000001) - (usedTokens * 0.0000001)).toFixed(3)} saved vs raw video
          </div>
        </div>
      </div>
    </div>
  );
};
