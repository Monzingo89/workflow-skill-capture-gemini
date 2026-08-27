import React, { useState } from 'react';
import { 
  FolderDown, 
  Search, 
  Filter, 
  FileCode, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Layers,
  Sparkles,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { SkillDocument } from '../types';

interface SkillsLibraryProps {
  skills: SkillDocument[];
  activeSkillId?: string;
  onSelectSkill: (skillId: string) => void;
  onBatchExport: () => void;
}

export const SkillsLibrary: React.FC<SkillsLibraryProps> = ({
  skills,
  activeSkillId,
  onSelectSkill,
  onBatchExport,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(skills.map((s) => s.category).filter(Boolean)))];

  const filteredSkills = skills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.toolsRequired.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="skills-library-container" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full">
      {/* Top Header */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
              <FileCode className="h-4 w-4 text-emerald-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">
              Extracted Skills Library ({skills.length})
            </h3>
          </div>

          {/* Batch ZIP Export */}
          <button
            id="btn-batch-export-zip"
            onClick={onBatchExport}
            disabled={skills.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
            title="Download all SKILL.md files in a ZIP archive"
          >
            <FolderDown className="h-3.5 w-3.5 text-emerald-400" />
            <span>Export Bundle (.zip)</span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by skill name, command, or tool..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
          />
        </div>

        {/* Category Pills */}
        {categories.length > 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-0.5 rounded-full capitalize whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Skills List */}
      <div className="flex-1 p-3 overflow-y-auto space-y-2.5 max-h-[580px]">
        {filteredSkills.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No skills match your search query.
          </div>
        ) : (
          filteredSkills.map((skill, idx) => {
            const isActive = activeSkillId === skill.id;
            return (
              <button
                key={skill.id || idx}
                onClick={() => onSelectSkill(skill.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-2 ${
                  isActive
                    ? 'bg-slate-800/90 border-emerald-500/70 shadow-lg ring-1 ring-emerald-500/50'
                    : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                        {skill.category || 'Skill'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-500" />
                        {skill.timeRange.startTime} - {skill.timeRange.endTime}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-100 line-clamp-1">
                      {skill.name}
                    </h4>
                  </div>
                  <ChevronRight className={`h-4 w-4 transition-transform flex-shrink-0 ${isActive ? 'text-emerald-400 translate-x-0.5' : 'text-slate-600'}`} />
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {skill.description}
                </p>

                {/* Footer metadata badges */}
                <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-800/60 font-mono text-slate-400">
                  <span>{skill.steps.length} Procedural Steps</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <FileCode className="h-3 w-3" />
                    {skill.id}.SKILL.md
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
