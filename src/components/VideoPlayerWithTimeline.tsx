import React, { useRef, useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  VolumeX, 
  Maximize2, 
  Bookmark, 
  Clock, 
  Sparkles, 
  Zap,
  Info
} from 'lucide-react';
import { Keyframe, SkillDocument } from '../types';
import { formatTime } from '../utils/videoProcessor';

interface VideoPlayerWithTimelineProps {
  videoUrl?: string;
  keyframes: Keyframe[];
  skills: SkillDocument[];
  activeSkillId?: string;
  onSelectSkill: (skillId: string) => void;
  onSeekToTime?: (time: number) => void;
  seekTrigger?: { time: number; id: number } | null;
  duration: number;
}

export const VideoPlayerWithTimeline: React.FC<VideoPlayerWithTimelineProps> = ({
  videoUrl,
  keyframes,
  skills,
  activeSkillId,
  onSelectSkill,
  seekTrigger,
  duration: initialDuration,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(initialDuration || 60);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [hoveredTime, setHoveredTime] = useState<number | null>(null);
  const [hoveredKeyframe, setHoveredKeyframe] = useState<Keyframe | null>(null);

  // Sync external seek triggers (e.g. user clicked a skill step)
  useEffect(() => {
    if (seekTrigger && videoRef.current) {
      videoRef.current.currentTime = seekTrigger.time;
      setCurrentTime(seekTrigger.time);
      if (!isPlaying) {
        // optionally play or pause
      }
    }
  }, [seekTrigger]);

  useEffect(() => {
    if (initialDuration && initialDuration > 0) {
      setDuration(initialDuration);
    }
  }, [initialDuration]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = ratio * duration;
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleTimelineMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetTime = ratio * duration;
    setHoveredTime(targetTime);

    // Find nearest keyframe within 4 seconds
    const nearest = keyframes.find((kf) => Math.abs(kf.timestamp - targetTime) < 4);
    setHoveredKeyframe(nearest || null);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.5, 2, 0.5];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    const nextSpeed = speeds[nextIdx];
    setPlaybackRate(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
  };

  // Determine current active skill based on playback timestamp
  const currentActiveSkill = skills.find(
    (s) => currentTime >= s.timeRange.startSeconds && currentTime <= s.timeRange.endSeconds
  );

  // Active step if any
  const currentActiveStep = currentActiveSkill?.steps.find(
    (st, idx, arr) => {
      const nextStep = arr[idx + 1];
      if (nextStep) {
        return currentTime >= st.timestamp && currentTime < nextStep.timestamp;
      }
      return currentTime >= st.timestamp;
    }
  );

  return (
    <div id="video-player-container" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
      {/* Video Screen Area */}
      <div className="relative aspect-video bg-black flex items-center justify-center group overflow-hidden">
        {videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
            muted
            playsInline
            onClick={togglePlay}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400 bg-slate-950">
            <Zap className="h-10 w-10 text-emerald-400 mb-3 animate-pulse" />
            <p className="font-semibold text-slate-200 text-sm">Screen Share Video Loaded</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Visual frames extracted & deduplicated for token-optimized SKILL.md analysis.
            </p>
          </div>
        )}

        {/* Current Active Action Banner (Floating Overlay) */}
        {currentActiveSkill && (
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between bg-slate-950/85 backdrop-blur border border-slate-700/80 px-3.5 py-2 rounded-xl text-xs shadow-lg transition-all">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping flex-shrink-0" />
              <span className="font-bold text-slate-200 truncate">{currentActiveSkill.name}</span>
              {currentActiveStep && (
                <span className="hidden sm:inline-block text-emerald-400 font-mono text-[11px] truncate">
                  → Step {currentActiveStep.stepNumber}: {currentActiveStep.title}
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono text-slate-400 flex-shrink-0 ml-2">
              {currentActiveSkill.timeRange.startTime} - {currentActiveSkill.timeRange.endTime}
            </span>
          </div>
        )}

        {/* Big Center Play/Pause Button on Hover */}
        <button
          onClick={togglePlay}
          className="absolute inset-0 m-auto h-16 w-16 rounded-full bg-slate-950/70 hover:bg-slate-900/90 border border-slate-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm shadow-2xl"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-1" />}
        </button>

        {/* Audio Muted Indicator */}
        <div className="absolute bottom-3 right-3 bg-slate-950/70 text-slate-400 px-2.5 py-1 rounded-md text-[11px] flex items-center gap-1.5 border border-slate-800">
          <VolumeX className="h-3 w-3 text-slate-400" />
          <span>Screen Only • No Audio</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-3 sm:p-4 bg-slate-900 border-t border-slate-800 flex flex-col gap-3">
        {/* Playback Controls Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              id="btn-video-play-pause"
              onClick={togglePlay}
              className="h-9 w-9 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center font-bold shadow-md transition-colors"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </button>

            <button
              id="btn-video-restart"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  setCurrentTime(0);
                }
              }}
              className="h-9 w-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
              title="Restart Video"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Time readout */}
            <div className="text-xs font-mono text-slate-300 ml-1">
              <span className="text-emerald-400 font-bold">{formatTime(currentTime)}</span>
              <span className="text-slate-500"> / {formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Speed selector */}
            <button
              id="btn-video-speed"
              onClick={cycleSpeed}
              className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              {playbackRate}x Speed
            </button>
          </div>
        </div>

        {/* Interactive Multi-Skill Timeline Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Bookmark className="h-3 w-3 text-emerald-400" />
              Detected Skill Workflows ({skills.length})
            </span>
            <span className="text-[10px] text-slate-500">
              Click timeline or skill block to jump
            </span>
          </div>

          {/* Skill Blocks Track */}
          <div className="relative h-6 w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex">
            {skills.map((s, idx) => {
              const startPct = (s.timeRange.startSeconds / duration) * 100;
              const widthPct = Math.max(
                3,
                ((s.timeRange.endSeconds - s.timeRange.startSeconds) / duration) * 100
              );
              const isActive = activeSkillId === s.id;
              const isCurrentlyPlaying =
                currentTime >= s.timeRange.startSeconds && currentTime <= s.timeRange.endSeconds;

              const colors = [
                'bg-emerald-600/30 hover:bg-emerald-600/50 border-emerald-500/60 text-emerald-300',
                'bg-cyan-600/30 hover:bg-cyan-600/50 border-cyan-500/60 text-cyan-300',
                'bg-indigo-600/30 hover:bg-indigo-600/50 border-indigo-500/60 text-indigo-300',
                'bg-amber-600/30 hover:bg-amber-600/50 border-amber-500/60 text-amber-300',
              ];
              const colorClass = colors[idx % colors.length];

              return (
                <button
                  key={s.id}
                  onClick={() => {
                    onSelectSkill(s.id);
                    if (videoRef.current) {
                      videoRef.current.currentTime = s.timeRange.startSeconds;
                      setCurrentTime(s.timeRange.startSeconds);
                    }
                  }}
                  style={{ left: `${startPct}%`, width: `${widthPct}%` }}
                  className={`absolute top-0 bottom-0 px-2 flex items-center border-l border-r text-[10px] font-medium truncate transition-all ${colorClass} ${
                    isActive ? 'ring-2 ring-emerald-400 z-10 brightness-125' : ''
                  }`}
                  title={`${s.name} (${s.timeRange.startTime} - ${s.timeRange.endTime})`}
                >
                  <span className="truncate">{s.name}</span>
                </button>
              );
            })}
          </div>

          {/* Precision Scrubber Track with Keyframe Pins */}
          <div
            id="timeline-scrubber"
            onClick={handleSeek}
            onMouseMove={handleTimelineMouseMove}
            onMouseLeave={() => {
              setHoveredTime(null);
              setHoveredKeyframe(null);
            }}
            className="relative h-4 w-full bg-slate-950 rounded cursor-pointer group flex items-center border border-slate-800"
          >
            {/* Progress Fill */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-emerald-500/40 rounded-l"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />

            {/* Scrubber Playhead Handle */}
            <div
              className="absolute top-1/2 -translate-y-1/2 -ml-2 h-4 w-4 rounded-full bg-emerald-400 border-2 border-slate-950 shadow-md z-20 transition-transform group-hover:scale-125"
              style={{ left: `${(currentTime / duration) * 100}%` }}
            />

            {/* Keyframe tick marks */}
            {keyframes.map((kf) => {
              const pct = (kf.timestamp / duration) * 100;
              return (
                <div
                  key={kf.id}
                  style={{ left: `${pct}%` }}
                  className={`absolute top-0 bottom-0 w-0.5 pointer-events-none ${
                    kf.isKeyAction ? 'bg-cyan-400 z-10 w-1' : 'bg-slate-700'
                  }`}
                />
              );
            })}

            {/* Hover Tooltip with Keyframe Preview */}
            {hoveredTime !== null && (
              <div
                className="absolute bottom-6 -translate-x-1/2 bg-slate-950 border border-slate-700 rounded-lg p-2 shadow-2xl z-30 pointer-events-none min-w-[140px]"
                style={{ left: `${(hoveredTime / duration) * 100}%` }}
              >
                {hoveredKeyframe && (
                  <img
                    src={hoveredKeyframe.imageBase64}
                    alt="Keyframe preview"
                    className="w-32 h-20 object-cover rounded mb-1 border border-slate-800"
                  />
                )}
                <div className="text-[11px] font-mono text-center text-slate-200">
                  {formatTime(hoveredTime)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
