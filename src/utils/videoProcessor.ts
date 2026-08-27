import { Keyframe, TokenEfficiencyConfig, TokenMode } from '../types';

export const TOKEN_CONFIGS: Record<TokenMode, TokenEfficiencyConfig> = {
  eco: {
    mode: 'eco',
    label: 'Ultra-Saver Mode',
    description: 'Aggressive deduplication. Samples every 8-12s, skips idle typing/reading. ~85-95% token savings.',
    sampleIntervalSec: 8,
    similarityThreshold: 0.92,
    maxKeyframes: 16,
    targetWidth: 640,
    jpegQuality: 0.65,
    estimatedTokensPerMin: 220,
  },
  balanced: {
    mode: 'balanced',
    label: 'Balanced Smart Mode',
    description: 'Adaptive scene change detection. Samples every 4-6s with sharp UI text downscaling. ~80-90% token savings.',
    sampleIntervalSec: 5,
    similarityThreshold: 0.95,
    maxKeyframes: 28,
    targetWidth: 800,
    jpegQuality: 0.75,
    estimatedTokensPerMin: 450,
  },
  fidelity: {
    mode: 'fidelity',
    label: 'High-Fidelity Mode',
    description: 'Dense frame tracking for complex multi-monitor IDE/terminal debugging. ~65-75% token savings.',
    sampleIntervalSec: 3,
    similarityThreshold: 0.98,
    maxKeyframes: 45,
    targetWidth: 960,
    jpegQuality: 0.85,
    estimatedTokensPerMin: 900,
  },
};

export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculates pixel-level similarity between two ImageData buffers
 * Uses downsampled grayscale comparison for rapid calculation (<1ms)
 */
function calculateImageSimilarity(imgA: ImageData, imgB: ImageData): number {
  const dataA = imgA.data;
  const dataB = imgB.data;
  const len = dataA.length;
  let diffSum = 0;
  // Sample every 4th pixel for high speed
  let sampleCount = 0;

  for (let i = 0; i < len; i += 16) {
    // Grayscale luminance formula: 0.299R + 0.587G + 0.114B
    const lumA = 0.299 * dataA[i] + 0.587 * dataA[i + 1] + 0.114 * dataA[i + 2];
    const lumB = 0.299 * dataB[i] + 0.587 * dataB[i + 1] + 0.114 * dataB[i + 2];
    diffSum += Math.abs(lumA - lumB);
    sampleCount++;
  }

  const avgDiff = diffSum / (sampleCount * 255);
  return 1 - avgDiff; // 1 = identical, 0 = completely different
}

/**
 * High-performance frame extraction & deduplication engine
 */
export async function extractKeyframesFromVideo(
  videoSource: File | Blob | string,
  config: TokenEfficiencyConfig,
  onProgress?: (progress: number, message: string) => void
): Promise<{
  keyframes: Keyframe[];
  duration: number;
  totalExtracted: number;
  deduplicatedCount: number;
  videoUrl: string;
}> {
  return new Promise((resolve, reject) => {
    let videoUrl = '';
    if (typeof videoSource === 'string') {
      videoUrl = videoSource;
    } else {
      videoUrl = URL.createObjectURL(videoSource);
    }

    const video = document.createElement('video');
    video.src = videoUrl;
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    video.onloadedmetadata = async () => {
      try {
        const duration = video.duration;
        if (!duration || duration <= 0) {
          throw new Error('Video duration could not be determined.');
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          throw new Error('Could not get canvas 2d context.');
        }

        // Set downscaled resolution while preserving aspect ratio
        const aspect = video.videoWidth / (video.videoHeight || 1);
        const width = config.targetWidth;
        const height = Math.round(width / aspect);
        canvas.width = width;
        canvas.height = height;

        const keyframes: Keyframe[] = [];
        let totalExtracted = 0;
        let deduplicatedCount = 0;
        let lastImageData: ImageData | null = null;

        // Calculate sample timestamps
        const step = Math.max(1, config.sampleIntervalSec);
        const timestamps: number[] = [];
        for (let t = 0; t < duration; t += step) {
          timestamps.push(t);
        }
        // Always include the ending frame
        if (duration > 2 && !timestamps.includes(Math.floor(duration - 0.5))) {
          timestamps.push(Math.floor(duration - 0.5));
        }

        const totalSteps = timestamps.length;

        for (let i = 0; i < totalSteps; i++) {
          const targetTime = timestamps[i];
          
          if (onProgress) {
            const pct = Math.round(((i + 1) / totalSteps) * 100);
            onProgress(pct, `Scanning & Deduplicating Frame ${i + 1}/${totalSteps} (${formatTime(targetTime)})...`);
          }

          // Seek to timestamp
          await new Promise<void>((seekResolve) => {
            const onSeeked = () => {
              video.removeEventListener('seeked', onSeeked);
              seekResolve();
            };
            video.addEventListener('seeked', onSeeked);
            video.currentTime = targetTime;
          });

          // Draw current frame to canvas
          ctx.drawImage(video, 0, 0, width, height);
          const currentImageData = ctx.getImageData(0, 0, width, height);
          totalExtracted++;

          let similarity = 0;
          let isDuplicate = false;

          if (lastImageData) {
            similarity = calculateImageSimilarity(lastImageData, currentImageData);
            if (similarity >= config.similarityThreshold && keyframes.length > 0) {
              isDuplicate = true;
              deduplicatedCount++;
            }
          }

          // If not duplicate or it's the first frame, keep it
          if (!isDuplicate || keyframes.length === 0) {
            const imageBase64 = canvas.toDataURL('image/jpeg', config.jpegQuality);
            keyframes.push({
              id: `kf_${targetTime}_${i}`,
              timestamp: Math.round(targetTime * 10) / 10,
              formattedTime: formatTime(targetTime),
              imageBase64,
              changeScore: Math.round((1 - similarity) * 100),
              isKeyAction: similarity < 0.85,
            });
            lastImageData = currentImageData;
          }

          // If we reached maxKeyframes, keep only the highest-variance frames
          if (keyframes.length > config.maxKeyframes) {
            // Sort by changeScore and keep top keyframes while keeping time order
            const sorted = [...keyframes].sort((a, b) => b.changeScore - a.changeScore);
            const preserved = sorted.slice(0, config.maxKeyframes);
            keyframes.length = 0;
            keyframes.push(...preserved.sort((a, b) => a.timestamp - b.timestamp));
          }
        }

        resolve({
          keyframes,
          duration,
          totalExtracted,
          deduplicatedCount,
          videoUrl,
        });
      } catch (err) {
        reject(err);
      }
    };

    video.onerror = (e) => {
      reject(new Error('Failed to load video file. Please ensure it is a valid MP4 or WebM video.'));
    };
  });
}
