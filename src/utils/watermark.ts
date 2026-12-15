const COMPANY_LOGO_SRC = '/assets/aistudio/logo_cty_ac9227a4.jpg';

let cleanLogoPromise: Promise<HTMLCanvasElement | null> | null = null;
const watermarkedUrlCache = new Map<string, string>();
const inFlightWatermarkCache = new Map<string, Promise<string>>();

function loadImage(src: string, useCors = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function getCleanLogoCanvas(): Promise<HTMLCanvasElement | null> {
  if (cleanLogoPromise) return cleanLogoPromise;

  cleanLogoPromise = (async () => {
    try {
      const logoImg = await loadImage(COMPANY_LOGO_SRC);
      const size = Math.min(logoImg.naturalWidth || 400, logoImg.naturalHeight || 400);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.drawImage(logoImg, 0, 0, size, size);
      const imgData = ctx.getImageData(0, 0, size, size);
      const data = imgData.data;

      // Strip white background smoothly while keeping the crisp green LTT ring & text
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const minChannel = Math.min(r, g, b);

        if (minChannel >= 232) {
          data[i + 3] = 0;
        } else {
          const alphaNorm = Math.min(1, (232 - minChannel) / 110);
          data[i + 3] = Math.round(alphaNorm * 255);
          // Slightly deepen RGB on semi-transparent edge pixels to avoid white haloing
          if (alphaNorm < 1 && g > minChannel) {
            data[i] = Math.max(0, Math.round((r - 255 * (1 - alphaNorm)) / alphaNorm));
            data[i + 1] = Math.max(0, Math.round((g - 255 * (1 - alphaNorm)) / alphaNorm));
            data[i + 2] = Math.max(0, Math.round((b - 255 * (1 - alphaNorm)) / alphaNorm));
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      return canvas;
    } catch {
      cleanLogoPromise = null;
      return null;
    }
  })();

  return cleanLogoPromise;
}

export async function drawCompanyWatermarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): Promise<void> {
  const logoCanvas = await getCleanLogoCanvas();
  if (!logoCanvas || width <= 0 || height <= 0) return;

  const minDim = Math.min(width, height);
  const centerSize = Math.max(44, Math.round(minDim * 0.3));
  const cornerSize = Math.max(28, Math.round(minDim * 0.16));

  const stamps = [
    {
      x: width * 0.5,
      y: height * 0.53,
      size: centerSize,
      alpha: 0.27,
    },
    {
      x: width * 0.18,
      y: height * 0.2,
      size: cornerSize,
      alpha: 0.15,
    },
    {
      x: width * 0.82,
      y: height * 0.82,
      size: cornerSize,
      alpha: 0.15,
    },
  ];

  for (const stamp of stamps) {
    ctx.save();
    ctx.globalAlpha = stamp.alpha;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.7)';
    ctx.shadowBlur = Math.max(2, Math.round(stamp.size * 0.03));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.drawImage(
      logoCanvas,
      stamp.x - stamp.size / 2,
      stamp.y - stamp.size / 2,
      stamp.size,
      stamp.size,
    );
    ctx.restore();
  }
}

export async function getWatermarkedImageUrl(src: string): Promise<string> {
  if (!src || src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('botanical:')) {
    return src;
  }

  const cached = watermarkedUrlCache.get(src);
  if (cached) return cached;

  const inFlight = inFlightWatermarkCache.get(src);
  if (inFlight) return inFlight;

  const task = (async () => {
    try {
      const isExternal = /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin);
      const img = await loadImage(src, isExternal);
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) return src;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return src;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      await drawCompanyWatermarkOnCanvas(ctx, width, height);

      const blob = await new Promise<Blob | null>((resolve) => {
        try {
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9);
        } catch {
          resolve(null);
        }
      });

      if (!blob) return src;
      const objectUrl = URL.createObjectURL(blob);
      watermarkedUrlCache.set(src, objectUrl);
      return objectUrl;
    } catch {
      return src;
    } finally {
      inFlightWatermarkCache.delete(src);
    }
  })();

  inFlightWatermarkCache.set(src, task);
  return task;
}
