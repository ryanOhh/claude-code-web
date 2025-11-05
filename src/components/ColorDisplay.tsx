import { useState } from 'react';
import type { ColorInfo } from '../utils/colorExtraction';
import ColorMixer from './ColorMixer';
import '../styles/ColorDisplay.css';

interface ColorDisplayProps {
  colors: ColorInfo[];
}

export default function ColorDisplay({ colors }: ColorDisplayProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`복사되었습니다: ${text}`);
  };

  const handleColorSelect = (index: number) => {
    setSelectedColorIndex(selectedColorIndex === index ? null : index);
  };

  if (colors.length === 0) {
    return null;
  }

  return (
    <div className="color-display">
      <h2>추출된 대표 컬러</h2>

      <div className="color-palette">
        {colors.map((color, index) => (
          <div key={index} className="color-card-wrapper">
            <div
              className={`color-card ${selectedColorIndex === index ? 'selected' : ''}`}
              onClick={() => handleColorSelect(index)}
            >
              <div
                className="color-swatch"
                style={{
                  backgroundColor: `rgb(${Math.round(color.rgb.r)}, ${Math.round(color.rgb.g)}, ${Math.round(color.rgb.b)})`
                }}
              />

              <div className="color-info">
                <div className="color-format">
                  <strong>HEX</strong>
                  <span onClick={(e) => { e.stopPropagation(); copyToClipboard(color.hex); }} className="copyable">
                    {color.hex}
                  </span>
                </div>

                <div className="color-format">
                  <strong>RGB</strong>
                  <span onClick={(e) => { e.stopPropagation(); copyToClipboard(`rgb(${Math.round(color.rgb.r)}, ${Math.round(color.rgb.g)}, ${Math.round(color.rgb.b)})`); }} className="copyable">
                    {Math.round(color.rgb.r)}, {Math.round(color.rgb.g)}, {Math.round(color.rgb.b)}
                  </span>
                </div>

                <div className="color-format">
                  <strong>CMYK</strong>
                  <span onClick={(e) => { e.stopPropagation(); copyToClipboard(`cmyk(${color.cmyk.c}%, ${color.cmyk.m}%, ${color.cmyk.y}%, ${color.cmyk.k}%)`); }} className="copyable">
                    C:{color.cmyk.c}% M:{color.cmyk.m}% Y:{color.cmyk.y}% K:{color.cmyk.k}%
                  </span>
                </div>

                <div className="color-format">
                  <strong>HSL</strong>
                  <span onClick={(e) => { e.stopPropagation(); copyToClipboard(`hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`); }} className="copyable">
                    H:{color.hsl.h}° S:{color.hsl.s}% L:{color.hsl.l}%
                  </span>
                </div>
              </div>

              <div className="view-recipe-hint">
                {selectedColorIndex === index ? '⬆️ 조합 레시피 닫기' : '⬇️ 조합 레시피 보기'}
              </div>
            </div>

            {selectedColorIndex === index && (
              <div className="color-mixer-container">
                <ColorMixer color={color} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="color-guide">
        <h3>컬러 만드는 방법</h3>
        <div className="guide-section">
          <h4>🎨 디지털 디자인 (웹/앱)</h4>
          <ul>
            <li><strong>HEX 코드:</strong> CSS에서 사용 - <code>color: #RRGGBB;</code></li>
            <li><strong>RGB 값:</strong> CSS/프로그래밍 - <code>color: rgb(r, g, b);</code></li>
            <li><strong>HSL 값:</strong> CSS - <code>color: hsl(h, s%, l%);</code></li>
          </ul>
        </div>

        <div className="guide-section">
          <h4>🖨️ 인쇄/출판</h4>
          <ul>
            <li><strong>CMYK 값:</strong> Photoshop, Illustrator 등에서 사용</li>
            <li>C(Cyan), M(Magenta), Y(Yellow), K(Black) 각각의 %로 컬러 조합</li>
            <li>인쇄소에 CMYK 값을 전달하면 정확한 컬러 재현 가능</li>
          </ul>
        </div>

        <div className="guide-section">
          <h4>🎭 물감/페인트</h4>
          <ul>
            <li><strong>RGB 비율:</strong> Red, Green, Blue 물감의 혼합 비율로 사용</li>
            <li>RGB 값을 0-255에서 비율로 환산 (예: RGB(255,128,0) → Red 100%, Green 50%, Blue 0%)</li>
          </ul>
        </div>

        <div className="guide-section">
          <h4>💡 팁</h4>
          <ul>
            <li>각 컬러 값을 클릭하면 클립보드에 복사됩니다</li>
            <li>모니터와 인쇄물의 컬러는 차이가 있을 수 있습니다</li>
            <li>정확한 컬러 매칭이 필요하면 CMYK 값을 사용하세요</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
