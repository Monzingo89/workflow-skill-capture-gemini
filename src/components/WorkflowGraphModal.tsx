import React from 'react';
import { X, Layers, ArrowRight, Clock, Wrench, FileCode, Sparkles } from 'lucide-react';
import { SkillDocument } from '../types';

interface WorkflowGraphModalProps {
  isOpen: boolean;
  onClose: () => void;
  skills: SkillDocument[];
  onSelectSkill: (skillId: string) => void;
}

export const WorkflowGraphModal: React.FC<WorkflowGraphModalProps> = ({
  isOpen,
  onClose,
  skills,
  onSelectSkill,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div 
        id="workflow-graph-modal"
        className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8"
      >
        <div className="p-5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Layers className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Workday Procedural Sequence & Skill Flow
              </h3>
              <p className="text-xs text-slate-400">
                Chronological chain of skills extracted from the screen share
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
          <div className="relative border-l-2 border-slate-800 ml-4 pl-6 space-y-8">
            {skills.map((skill, idx) => (
              <div key={skill.id || idx} className="relative group">
                {/* Node indicator on the timeline line */}
                <div className="absolute -left-[33px] top-1.5 h-6 w-6 rounded-full bg-slate-950 border-2 border-emerald-500 flex items-center justify-center text-[10px] font-bold text-emerald-400 font-mono shadow-md">
                  {idx + 1}
                </div>

                <div 
                  onClick={() => {
                    onSelectSkill(skill.id);
                    onClose();
                  }}
                  className="bg-slate-950/80 hover:bg-slate-800/60 border border-slate-800 hover:border-slate-700 p-4 rounded-xl cursor-pointer transition-all shadow-md group-hover:scale-[1.01]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                        {skill.category || 'Workflow'}
                      </span>
                      <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-500" />
                        {skill.timeRange.startTime} - {skill.timeRange.endTime}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                      <FileCode className="h-3.5 w-3.5" />
                      {skill.id}.SKILL.md
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-100 mb-1">
                    {skill.name}
                  </h4>
                  <p className="text-xs text-slate-400 mb-3">
                    {skill.description}
                  </p>

                  {/* Steps preview */}
                  <div className="space-y-1 bg-slate-900/90 rounded-lg p-3 border border-slate-800 text-xs">
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">
                      Procedural Steps ({skill.steps.length}):
                    </div>
                    {skill.steps.map((st) => (
                      <div key={st.stepNumber} className="flex items-center gap-2 text-slate-300">
                        <span className="text-emerald-400 font-mono text-[10px]">{st.timeFormatted}</span>
                        <span className="text-slate-500">→</span>
                        <span className="truncate">{st.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
