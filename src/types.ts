export type TokenMode = 'eco' | 'balanced' | 'fidelity';

export interface TokenEfficiencyConfig {
  mode: TokenMode;
  label: string;
  description: string;
  sampleIntervalSec: number;
  similarityThreshold: number; // 0.85 to 0.98
  maxKeyframes: number;
  targetWidth: number;
  jpegQuality: number;
  estimatedTokensPerMin: number;
}

export interface Keyframe {
  id: string;
  timestamp: number;
  formattedTime: string;
  imageBase64: string;
  changeScore: number;
  isKeyAction?: boolean;
}

export interface SkillStep {
  stepNumber: number;
  title: string;
  timestamp: number;
  timeFormatted: string;
  actionDescription: string;
  commandOrCode?: string;
  observedUIElement?: string;
}

export interface SkillDocument {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | string;
  timeRange: {
    startSeconds: number;
    endSeconds: number;
    startTime: string;
    endTime: string;
  };
  triggers: string[];
  toolsRequired: string[];
  steps: SkillStep[];
  edgeCasesAndTips: string[];
  skillMdContent: string;
}

export interface TokenTelemetry {
  keyframesAnalyzed: number;
  rawFramesExtracted: number;
  deduplicatedDiscarded: number;
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  totalTokensUsed: number;
  rawVideoEquivalentTokens: number;
  tokenSavingsPercent: number;
  estimatedCostUsd: number;
}

export type ProcessingStatus = 'idle' | 'loading_video' | 'extracting_frames' | 'deduplicating' | 'analyzing_ai' | 'completed' | 'error';

export interface WorkdaySession {
  id: string;
  title: string;
  videoUrl?: string;
  duration: number; // in seconds
  createdAt: string;
  status: ProcessingStatus;
  statusMessage?: string;
  progressPercent: number;
  tokenMode: TokenMode;
  keyframes: Keyframe[];
  skills: SkillDocument[];
  primaryTools: string[];
  sessionSummary?: string;
  telemetry?: TokenTelemetry;
  error?: string;
}

export interface SampleWorkday {
  id: string;
  title: string;
  category: string;
  duration: number;
  durationFormatted: string;
  tools: string[];
  description: string;
  thumbnailColor: string;
  presetKeyframes: {
    timestamp: number;
    formattedTime: string;
    actionSummary: string;
    screenTitle: string;
    appContext: string;
    svgContent: string;
  }[];
  expectedSkillsCount: number;
}
