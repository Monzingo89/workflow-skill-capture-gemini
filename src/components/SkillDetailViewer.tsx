import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Download, 
  Edit3, 
  Sparkles, 
  Clock, 
  Play, 
  Terminal, 
  AlertTriangle, 
  Wrench, 
  Code2, 
  Eye, 
  FileText,
  Send,
  Loader2,
  CheckCircle2,
  Share2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { SkillDocument } from '../types';
import { formatTime } from '../utils/videoProcessor';

interface SkillDetailViewerProps {
  skill: SkillDocument;
  onSeekToTimestamp: (timestamp: number) => void;
  onUpdateSkill: (updatedSkill: SkillDocument) => void;
}

export const SkillDetailViewer: React.FC<SkillDetailViewerProps> = ({
  skill,
  onSeekToTimestamp,
  onUpdateSkill,
}) => {
  const [viewMode, setViewMode] = useState<'checklist' | 'markdown' | 'raw'>('checklist');
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [rawText, setRawText] = useState<string>(skill.skillMdContent);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  
  // AI Refine state
  const [refinePrompt, setRefinePrompt] = useState<string>('');
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  // Sync rawText when skill changes
  React.useEffect(() => {
    setRawText(skill.skillMdContent);
    setIsEditing(false);
  }, [skill.id, skill.skillMdContent]);

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(skill.skillMdContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSkillMd = () => {
    const element = document.createElement('a');
    const file = new Blob([skill.skillMdContent], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${skill.id || 'skill'}.SKILL.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 1800);
  };

  const toggleStepCompleted = (stepNum: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNum]: !prev[stepNum],
    }));
  };

  const handleSaveRawEdit = () => {
    onUpdateSkill({
      ...skill,
      skillMdContent: rawText,
    });
    setIsEditing(false);
  };

  const handleAiRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinePrompt.trim() || isRefining) return;

    setIsRefining(true);
    setRefineError(null);

    try {
      const response = await fetch('/api/refine-skill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill,
          instruction: refinePrompt,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to refine skill with AI.');
      }

      onUpdateSkill({
        ...skill,
        skillMdContent: data.updatedSkillMd,
      });
      setRawText(data.updatedSkillMd);
      setRefinePrompt('');
    } catch (err: any) {
      setRefineError(err.message || 'Error refining skill.');
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <div id="skill-detail-viewer" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full">
      {/* Header bar */}
      <div className="p-4 sm:p-5 bg-slate-900/90 border-b border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-800">
                {skill.category || 'Procedural Skill'}
              </span>
              <span className="text-[11px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                {skill.difficulty || 'Intermediate'}
              </span>
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Clock className="h-3 w-3 text-emerald-400" />
                {skill.timeRange.startTime} - {skill.timeRange.endTime}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-100 tracking-tight">
              {skill.name}
            </h2>
            <p className="text-xs text-slate-400 line-clamp-2">
              {skill.description}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              id="btn-copy-skill-md"
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
              title="Copy raw SKILL.md to clipboard"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy .md'}</span>
            </button>

            <button
              id="btn-download-skill-md"
              onClick={handleDownloadSkillMd}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors shadow-md"
              title="Download standalone SKILL.md file"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center gap-1 mt-4 pt-3 border-t border-slate-800/80">
          <button
            id="tab-view-checklist"
            onClick={() => setViewMode('checklist')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              viewMode === 'checklist'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Interactive Procedure ({skill.steps.length} Steps)</span>
          </button>

          <button
            id="tab-view-markdown"
            onClick={() => setViewMode('markdown')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              viewMode === 'markdown'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Rendered Spec</span>
          </button>

          <button
            id="tab-view-raw"
            onClick={() => setViewMode('raw')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              viewMode === 'raw'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-inner'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Raw SKILL.md</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto max-h-[580px]">
        {/* Mode 1: Interactive Checklist Mode */}
        {viewMode === 'checklist' && (
          <div className="space-y-6">
            {/* Triggers & Prerequisites Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-2">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Activation Triggers</span>
                </div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {skill.triggers.map((trig, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{trig}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-2">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Observed Tools & Prerequisites</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skill.toolsRequired.map((tool, idx) => (
                    <span key={idx} className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Step-by-Step Procedural Cards */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Procedural Execution Steps</span>
                <span className="text-emerald-400 font-mono text-[11px]">
                  {Object.values(completedSteps).filter(Boolean).length} / {skill.steps.length} verified
                </span>
              </h4>

              {skill.steps.map((step, idx) => {
                const isChecked = !!completedSteps[step.stepNumber];
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border transition-all ${
                      isChecked
                        ? 'bg-slate-950/40 border-slate-800/50 opacity-80'
                        : 'bg-slate-950/90 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleStepCompleted(step.stepNumber)}
                          className={`h-5 w-5 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                            isChecked
                              ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                              : 'border-slate-600 hover:border-emerald-400'
                          }`}
                          title="Mark step verified"
                        >
                          {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              Step {step.stepNumber}:
                            </span>
                            <h5 className={`text-sm font-bold ${isChecked ? 'text-slate-400 line-through' : 'text-slate-100'}`}>
                              {step.title}
                            </h5>
                          </div>
                          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                            {step.actionDescription}
                          </p>
                        </div>
                      </div>

                      {/* Video Seek Jump Button */}
                      <button
                        onClick={() => onSeekToTimestamp(step.timestamp)}
                        className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:text-cyan-300 bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-800/60 px-2.5 py-1 rounded-md flex-shrink-0 transition-colors"
                        title={`Jump to video at ${step.timeFormatted}`}
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{step.timeFormatted}</span>
                      </button>
                    </div>

                    {/* Observed Command / Code Block */}
                    {step.commandOrCode && (
                      <div className="mt-3 bg-slate-900 rounded-lg p-2.5 border border-slate-800 flex items-center justify-between font-mono text-xs text-emerald-300">
                        <div className="flex items-center gap-2 overflow-x-auto">
                          <Terminal className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                          <code className="whitespace-pre">{step.commandOrCode}</code>
                        </div>
                        <button
                          onClick={() => handleCopyCode(step.commandOrCode!, idx)}
                          className="text-slate-400 hover:text-slate-200 p-1 hover:bg-slate-800 rounded transition-colors flex-shrink-0"
                          title="Copy command"
                        >
                          {copiedCodeIdx === idx ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    )}

                    {/* Observed UI Context */}
                    {step.observedUIElement && (
                      <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span className="text-slate-500 font-mono">UI Target:</span>
                        <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                          {step.observedUIElement}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Edge Cases & Best Practices */}
            {skill.edgeCasesAndTips && skill.edgeCasesAndTips.length > 0 && (
              <div className="bg-amber-950/20 border border-amber-800/40 rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-2">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Edge Cases & Pitfalls Observed</span>
                </div>
                <ul className="space-y-1.5 text-xs text-amber-200/90">
                  {skill.edgeCasesAndTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-amber-400 font-bold">⚠</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Mode 2: Rendered Markdown View */}
        {viewMode === 'markdown' && (
          <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 text-slate-200 text-xs sm:text-sm prose prose-invert max-w-none prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-800">
            <ReactMarkdown>{skill.skillMdContent}</ReactMarkdown>
          </div>
        )}

        {/* Mode 3: Raw SKILL.md Editor */}
        {viewMode === 'raw' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>Standard Agent Skill Specification File (YAML Frontmatter + Markdown)</span>
              {isEditing ? (
                <button
                  onClick={handleSaveRawEdit}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1 rounded-md font-bold text-xs"
                >
                  Save Changes
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded-md text-xs border border-slate-700 flex items-center gap-1"
                >
                  <Edit3 className="h-3 w-3" /> Edit Text
                </button>
              )}
            </div>
            <textarea
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setIsEditing(true);
              }}
              rows={18}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-emerald-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed resize-y"
            />
          </div>
        )}
      </div>

      {/* AI Skill Refinement Bar */}
      <div className="p-3 bg-slate-950/80 border-t border-slate-800">
        <form onSubmit={handleAiRefine} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={refinePrompt}
              onChange={(e) => setRefinePrompt(e.target.value)}
              placeholder="Refine with AI (e.g. 'Add Docker alternative command', 'Make steps more concise')..."
              disabled={isRefining}
              className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={!refinePrompt.trim() || isRefining}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            {isRefining ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Refining...</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Refine</span>
              </>
            )}
          </button>
        </form>
        {refineError && (
          <div className="text-[11px] text-rose-400 mt-1.5 px-1">{refineError}</div>
        )}
      </div>
    </div>
  );
};
