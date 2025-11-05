import type { RGB } from './colorExtraction';

export interface ColorComponent {
  name: string;
  color: string;
  percentage: number;
}

export interface MixingRecipe {
  type: 'RGB' | 'CMYK' | 'RYB';
  components: ColorComponent[];
  description: string;
}

// RGB 디지털 혼합 레시피
export function getRGBMixingRecipe(rgb: RGB): MixingRecipe {
  const total = rgb.r + rgb.g + rgb.b;

  // 검은색인 경우
  if (total < 10) {
    return {
      type: 'RGB',
      components: [
        { name: 'Black', color: '#000000', percentage: 100 }
      ],
      description: '완전한 검은색 (모든 빛 차단)'
    };
  }

  // 흰색인 경우
  if (rgb.r > 250 && rgb.g > 250 && rgb.b > 250) {
    return {
      type: 'RGB',
      components: [
        { name: 'White', color: '#FFFFFF', percentage: 100 }
      ],
      description: '완전한 흰색 (모든 빛 혼합)'
    };
  }

  const components: ColorComponent[] = [];

  if (rgb.r > 0) {
    components.push({
      name: 'Red',
      color: '#FF0000',
      percentage: Math.round((rgb.r / 255) * 100)
    });
  }

  if (rgb.g > 0) {
    components.push({
      name: 'Green',
      color: '#00FF00',
      percentage: Math.round((rgb.g / 255) * 100)
    });
  }

  if (rgb.b > 0) {
    components.push({
      name: 'Blue',
      color: '#0000FF',
      percentage: Math.round((rgb.b / 255) * 100)
    });
  }

  return {
    type: 'RGB',
    components,
    description: '디지털 화면에서 빛의 3원색 혼합 (가산 혼합)'
  };
}

// CMYK 인쇄 혼합 레시피
export function getCMYKMixingRecipe(cmyk: { c: number; m: number; y: number; k: number }): MixingRecipe {
  const components: ColorComponent[] = [];

  if (cmyk.c > 0) {
    components.push({
      name: 'Cyan',
      color: '#00FFFF',
      percentage: cmyk.c
    });
  }

  if (cmyk.m > 0) {
    components.push({
      name: 'Magenta',
      color: '#FF00FF',
      percentage: cmyk.m
    });
  }

  if (cmyk.y > 0) {
    components.push({
      name: 'Yellow',
      color: '#FFFF00',
      percentage: cmyk.y
    });
  }

  if (cmyk.k > 0) {
    components.push({
      name: 'Black',
      color: '#000000',
      percentage: cmyk.k
    });
  }

  // 모두 0인 경우 (흰색)
  if (components.length === 0) {
    components.push({
      name: 'White',
      color: '#FFFFFF',
      percentage: 100
    });
  }

  return {
    type: 'CMYK',
    components,
    description: '인쇄에서 잉크의 4원색 혼합 (감산 혼합)'
  };
}

// RYB 물감 혼합 레시피 (근사값)
export function getRYBMixingRecipe(rgb: RGB): MixingRecipe {
  // RGB를 RYB로 근사 변환
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  // RYB 근사 계산
  let red = r;
  let yellow = g;
  let blue = b;

  // RGB -> RYB 근사 변환
  // 주황색 계열 감지
  if (r > g && r > b && g > b) {
    yellow = Math.min(g * 1.5, 1);
    red = r;
  }
  // 보라색 계열 감지
  else if (r > g && b > g) {
    red = r;
    blue = b;
  }
  // 초록색 계열 감지 (노랑 + 파랑)
  else if (g > r && g > b) {
    yellow = Math.min(g, 1);
    blue = Math.min((b + r) * 0.5, 1);
  }

  const components: ColorComponent[] = [];

  if (red > 0.1) {
    components.push({
      name: 'Red',
      color: '#FF0000',
      percentage: Math.round(red * 100)
    });
  }

  if (yellow > 0.1) {
    components.push({
      name: 'Yellow',
      color: '#FFFF00',
      percentage: Math.round(yellow * 100)
    });
  }

  if (blue > 0.1) {
    components.push({
      name: 'Blue',
      color: '#0000FF',
      percentage: Math.round(blue * 100)
    });
  }

  // 어두운 색인 경우 검은색 추가
  const brightness = (r + g + b) / 3;
  if (brightness < 0.3 && components.length > 0) {
    components.push({
      name: 'Black',
      color: '#000000',
      percentage: Math.round((1 - brightness) * 50)
    });
  }

  // 밝은 색인 경우 흰색 추가
  if (brightness > 0.8 && components.length > 0) {
    components.push({
      name: 'White',
      color: '#FFFFFF',
      percentage: Math.round(brightness * 30)
    });
  }

  if (components.length === 0) {
    components.push({
      name: 'Black',
      color: '#000000',
      percentage: 100
    });
  }

  return {
    type: 'RYB',
    components,
    description: '물감/페인트의 전통적인 3원색 혼합'
  };
}

// 모든 혼합 레시피 가져오기
export function getAllMixingRecipes(
  rgb: RGB,
  cmyk: { c: number; m: number; y: number; k: number }
): MixingRecipe[] {
  return [
    getRGBMixingRecipe(rgb),
    getCMYKMixingRecipe(cmyk),
    getRYBMixingRecipe(rgb)
  ];
}
