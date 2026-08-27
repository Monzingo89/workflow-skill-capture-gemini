import { SampleWorkday, Keyframe } from '../types';

/**
 * Converts sample SVG string into a data URL JPEG for realistic keyframe payload
 */
export async function generateSampleKeyframes(sample: SampleWorkday): Promise<Keyframe[]> {
  const keyframes: Keyframe[] = [];

  for (let i = 0; i < sample.presetKeyframes.length; i++) {
    const pkf = sample.presetKeyframes[i];
    
    // Create an image from SVG
    const svgBlob = new Blob([pkf.svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 450;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, 800, 450);
      const imageBase64 = canvas.toDataURL('image/jpeg', 0.8);
      keyframes.push({
        id: `sample_kf_${i}`,
        timestamp: pkf.timestamp,
        formattedTime: pkf.formattedTime,
        imageBase64,
        changeScore: 40 + i * 15,
        isKeyAction: true,
      });
    }
    URL.revokeObjectURL(url);
  }

  return keyframes;
}
