// K-means 클러스터링을 사용한 대표 컬러 추출

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ColorInfo {
  rgb: RGB;
  hex: string;
  cmyk: { c: number; m: number; y: number; k: number };
  hsl: { h: number; s: number; l: number };
}

// RGB를 HEX로 변환
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(n).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

// RGB를 CMYK로 변환
export function rgbToCmyk(rgb: RGB): { c: number; m: number; y: number; k: number } {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const k = 1 - Math.max(r, g, b);

  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = (1 - r - k) / (1 - k);
  const m = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100)
  };
}

// RGB를 HSL로 변환
export function rgbToHsl(rgb: RGB): { h: number; s: number; l: number } {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (diff !== 0) {
    s = l > 0.5 ? diff / (2 - max - min) : diff / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / diff + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / diff + 2) / 6;
        break;
      case b:
        h = ((r - g) / diff + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

// 두 컬러 사이의 거리 계산
function colorDistance(c1: RGB, c2: RGB): number {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) +
    Math.pow(c1.g - c2.g, 2) +
    Math.pow(c1.b - c2.b, 2)
  );
}

// K-means 클러스터링으로 대표 컬러 추출
export function extractDominantColors(
  imageData: ImageData,
  numColors: number = 5,
  maxIterations: number = 10
): ColorInfo[] {
  const pixels: RGB[] = [];

  // 이미지에서 픽셀 샘플링 (성능을 위해 일부만 사용)
  const step = 10; // 10픽셀마다 샘플링
  for (let i = 0; i < imageData.data.length; i += 4 * step) {
    pixels.push({
      r: imageData.data[i],
      g: imageData.data[i + 1],
      b: imageData.data[i + 2]
    });
  }

  if (pixels.length < numColors) {
    numColors = pixels.length;
  }

  // 초기 중심점 랜덤 선택
  let centroids: RGB[] = [];
  const usedIndices = new Set<number>();

  while (centroids.length < numColors) {
    const randomIndex = Math.floor(Math.random() * pixels.length);
    if (!usedIndices.has(randomIndex)) {
      centroids.push({ ...pixels[randomIndex] });
      usedIndices.add(randomIndex);
    }
  }

  // K-means 반복
  for (let iter = 0; iter < maxIterations; iter++) {
    // 각 픽셀을 가장 가까운 중심점에 할당
    const clusters: RGB[][] = Array.from({ length: numColors }, () => []);

    for (const pixel of pixels) {
      let minDistance = Infinity;
      let closestCentroid = 0;

      for (let i = 0; i < centroids.length; i++) {
        const distance = colorDistance(pixel, centroids[i]);
        if (distance < minDistance) {
          minDistance = distance;
          closestCentroid = i;
        }
      }

      clusters[closestCentroid].push(pixel);
    }

    // 새로운 중심점 계산
    const newCentroids: RGB[] = [];
    for (const cluster of clusters) {
      if (cluster.length === 0) {
        // 빈 클러스터는 랜덤 픽셀로 재할당
        newCentroids.push({ ...pixels[Math.floor(Math.random() * pixels.length)] });
      } else {
        const avgR = cluster.reduce((sum, p) => sum + p.r, 0) / cluster.length;
        const avgG = cluster.reduce((sum, p) => sum + p.g, 0) / cluster.length;
        const avgB = cluster.reduce((sum, p) => sum + p.b, 0) / cluster.length;
        newCentroids.push({ r: avgR, g: avgG, b: avgB });
      }
    }

    centroids = newCentroids;
  }

  // 중심점을 컬러 정보로 변환
  return centroids.map(rgb => ({
    rgb,
    hex: rgbToHex(rgb),
    cmyk: rgbToCmyk(rgb),
    hsl: rgbToHsl(rgb)
  }));
}
