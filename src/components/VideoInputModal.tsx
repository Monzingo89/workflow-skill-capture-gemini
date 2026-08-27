import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Video, 
  Monitor, 
  Radio, 
  Sparkles, 
  Layers, 
  Clock, 
  ShieldCheck,
  CheckCircle2,
  StopCircle,
  AlertCircle,
  Cpu,
  FileVideo
} from 'lucide-react';
import { TokenMode, SampleWorkday } from '../types';
import { TOKEN_CONFIGS, formatTime } from '../utils/videoProcessor';
import { SAMPLE_WORKDAYS } from '../data/sampleWorkdays';

interface VideoInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  tokenMode: TokenMode;
  onTokenModeChange: (mode: TokenMode) => void;
  onProcessVideoFile: (file: File | Blob, title: string, customFocus?: string) => void;
  onSelectSample: (sample: SampleWorkday, customFocus?: string) => void;
}

export const VideoInputModal: React.FC<VideoInputModalProps> = ({
  isOpen,
  onClose,
  tokenMode,
  onTokenModeChange,
  onProcessVideoFile,
  onSelectSample,
}) => {
  const [activeTab, setActiveTab] = useState<'sample' | 'record' | 'upload'>('sample');
  const [customFocus, setCustomFocus] = useState<string>('');
  
  // Screen recording states
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedSeconds, setRecordedSeconds] = useState<number>(0);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  // File upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Start in-browser screen share recording without audio
  const startScreenRecording = async () => {
    setRecordingError(null);
    try {
      // Specifically requesting video only, no audio
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor',
          frameRate: { max: 30 },
        },
        audio: false,
      });

      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        clearInterval(timerIntervalRef.current);
        const completeBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        // Stop all stream tracks
        stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);

        if (completeBlob.size > 0) {
          onProcessVideoFile(
            completeBlob,
            `Live Screen Recording (${new Date().toLocaleTimeString()})`,
            customFocus
          );
          onClose();
        }
      };

      // If user stops sharing via browser chrome UI banner
      stream.getVideoTracks()[0].onended = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      };

      recorder.start(1000); // 1s slice
      setIsRecording(true);
      setRecordedSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordedSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Error starting screen recording:', err);
      setRecordingError(err.message || 'Permission denied or browser does not support screen capture.');
    }
  };

  const stopScreenRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        setSelectedFile(file);
      } else {
        alert('Please drop a valid video file (.mp4, .webm, .mov).');
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = () => {
    if (selectedFile) {
      onProcessVideoFile(
        selectedFile,
        selectedFile.name.replace(/\.[^/.]+$/, ''),
        customFocus
      );
      onClose();
    }
  };

  const currentConfig = TOKEN_CONFIGS[tokenMode];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div 
        id="video-input-modal"
        className="bg-slate-900 border border-slate-700/80 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8"
      >
        {/* Modal Header */}
        <div className="p-5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <Video className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Load Workday Screen Recording
              </h3>
              <p className="text-xs text-slate-400">
                Analyzes visual procedures without audio using token-saving keyframe extraction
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

        {/* Tab selection */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 p-2 gap-2">
          <button
            id="tab-input-samples"
            onClick={() => setActiveTab('sample')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'sample'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Curated Workday Demos</span>
          </button>

          <button
            id="tab-input-record"
            onClick={() => setActiveTab('record')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'record'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Monitor className="h-4 w-4 text-cyan-400" />
            <span>Live Screen Share Record</span>
          </button>

          <button
            id="tab-input-upload"
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              activeTab === 'upload'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Upload className="h-4 w-4 text-indigo-400" />
            <span>Upload Video File</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5 overflow-y-auto max-h-[60vh]">
          {/* Tab 1: Curated Workday Demos */}
          {activeTab === 'sample' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400">
                Explore pre-recorded realistic workday screen sessions. Each demo is structured to demonstrate procedural extraction into standard <code className="text-emerald-400">SKILL.md</code> files.
              </div>

              <div className="grid grid-cols-1 gap-3">
                {SAMPLE_WORKDAYS.map((sample) => (
                  <div
                    key={sample.id}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-950/80 hover:border-slate-700 hover:bg-slate-800/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                          {sample.category}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-500" />
                          {sample.durationFormatted}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-100">
                        {sample.title}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {sample.description}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {sample.tools.map((t, idx) => (
                          <span key={idx} className="text-[10px] bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded border border-slate-800 font-mono">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      id={`btn-load-sample-${sample.id}`}
                      onClick={() => {
                        onSelectSample(sample, customFocus);
                        onClose();
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-md transition-all whitespace-nowrap self-end sm:self-center"
                    >
                      Analyze Demo →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Live Screen Share Recording */}
          {activeTab === 'record' && (
            <div className="space-y-4 text-center py-4">
              <div className="max-w-md mx-auto space-y-2">
                <div className="h-16 w-16 mx-auto rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-inner">
                  {isRecording ? (
                    <Radio className="h-8 w-8 text-rose-500 animate-pulse" />
                  ) : (
                    <Monitor className="h-8 w-8 text-cyan-400" />
                  )}
                </div>
                <h4 className="text-base font-bold text-slate-100">
                  {isRecording ? 'Screen Share Recording in Progress' : 'Record Your Workday Screen'}
                </h4>
                <p className="text-xs text-slate-400">
                  Select your monitor, application window, or IDE tab. Audio is disabled by design.
                </p>
              </div>

              {isRecording ? (
                <div className="space-y-4">
                  <div className="text-3xl font-mono font-bold text-rose-400 tracking-wider">
                    {formatTime(recordedSeconds)}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                    <span>Capturing video stream for keyframe deduplication...</span>
                  </div>
                  <button
                    id="btn-stop-screen-recording"
                    onClick={stopScreenRecording}
                    className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg inline-flex items-center gap-2"
                  >
                    <StopCircle className="h-5 w-5" />
                    <span>Stop & Extract Skills</span>
                  </button>
                </div>
              ) : (
                <button
                  id="btn-start-screen-recording"
                  onClick={startScreenRecording}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg inline-flex items-center gap-2 transition-all active:scale-95"
                >
                  <Monitor className="h-4 w-4" />
                  <span>Select Screen to Share</span>
                </button>
              )}

              {recordingError && (
                <div className="bg-rose-950/30 border border-rose-800/50 text-rose-300 p-3 rounded-xl text-xs flex items-center gap-2 max-w-md mx-auto">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{recordingError}</span>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Upload Video File */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-emerald-400 bg-emerald-950/20'
                    : selectedFile
                    ? 'border-emerald-500/60 bg-slate-950/80'
                    : 'border-slate-700 hover:border-slate-600 bg-slate-950/50'
                }`}
              >
                {selectedFile ? (
                  <div className="space-y-2">
                    <div className="h-12 w-12 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                      <FileVideo className="h-6 w-6" />
                    </div>
                    <div className="text-sm font-bold text-slate-100">{selectedFile.name}</div>
                    <div className="text-xs text-slate-400 font-mono">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for processing
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="h-12 w-12 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 mx-auto flex items-center justify-center">
                      <Upload className="h-6 w-6" />
                    </div>
                    <div className="text-sm font-bold text-slate-200">
                      Drop your screen recording file here, or click to browse
                    </div>
                    <div className="text-xs text-slate-500">
                      Supports MP4, WebM, MOV screen recordings of your workday
                    </div>
                  </div>
                )}
              </div>

              {selectedFile && (
                <button
                  id="btn-process-uploaded-video"
                  onClick={handleUploadSubmit}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Begin Deduplication & Analysis</span>
                </button>
              )}
            </div>
          )}

          {/* Token Budget Configuration Bar */}
          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                Token Budget Mode:
              </span>
              <span className="text-emerald-400 font-mono font-bold">
                {currentConfig.label} (~{currentConfig.estimatedTokensPerMin} tokens/min)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {(['eco', 'balanced', 'fidelity'] as TokenMode[]).map((mode) => {
                const cfg = TOKEN_CONFIGS[mode];
                const isSel = tokenMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onTokenModeChange(mode)}
                    className={`p-2 rounded-lg border text-left text-xs transition-all ${
                      isSel
                        ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold">{cfg.label.split(' ')[0]}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Sample: {cfg.sampleIntervalSec}s
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Focus Option */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Optional Workflow Guidance / Focus (e.g. "Focus on Git & Terminal actions")
            </label>
            <input
              type="text"
              value={customFocus}
              onChange={(e) => setCustomFocus(e.target.value)}
              placeholder="e.g. Extract database migration steps, ignore Slack messages..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
