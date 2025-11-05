import type { ColorInfo } from '../utils/colorExtraction';
import { getAllMixingRecipes, type MixingRecipe } from '../utils/colorMixer';
import '../styles/ColorMixer.css';

interface ColorMixerProps {
  color: ColorInfo;
}

function MixingRecipeCard({ recipe, resultColor }: { recipe: MixingRecipe; resultColor: string }) {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'RGB': return '💻';
      case 'CMYK': return '🖨️';
      case 'RYB': return '🎨';
      default: return '🎨';
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case 'RGB': return 'RGB (디지털)';
      case 'CMYK': return 'CMYK (인쇄)';
      case 'RYB': return 'RYB (물감)';
      default: return type;
    }
  };

  return (
    <div className="mixing-recipe-card">
      <div className="recipe-header">
        <h4>
          {getTypeIcon(recipe.type)} {getTypeName(recipe.type)}
        </h4>
        <p className="recipe-description">{recipe.description}</p>
      </div>

      <div className="mixing-visualization">
        <div className="color-components">
          {recipe.components.map((component, idx) => (
            <div key={idx} className="component-item">
              <div className="component-info">
                <div
                  className="component-color-dot"
                  style={{ backgroundColor: component.color }}
                />
                <span className="component-name">{component.name}</span>
                <span className="component-percentage">{component.percentage}%</span>
              </div>
              <div className="component-bar-container">
                <div
                  className="component-bar"
                  style={{
                    width: `${component.percentage}%`,
                    backgroundColor: component.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mixing-arrows">
          {recipe.components.length > 1 && (
            <div className="arrow-container">
              {recipe.components.map((_, idx) => (
                <div key={idx} className="arrow">↓</div>
              ))}
            </div>
          )}
        </div>

        <div className="mixing-result">
          <div className="result-label">혼합 결과</div>
          <div className="result-container">
            <div
              className="result-color"
              style={{ backgroundColor: resultColor }}
            />
            <div className="result-formula">
              {recipe.components.map((c, idx) => (
                <span key={idx}>
                  {c.name} {c.percentage}%
                  {idx < recipe.components.length - 1 ? ' + ' : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 실제 혼합 과정 시각화 */}
      <div className="visual-mixing">
        <div className="mixing-demo">
          {recipe.components.map((component, idx) => (
            <div
              key={idx}
              className="mixing-layer"
              style={{
                backgroundColor: component.color,
                opacity: component.percentage / 100,
                flex: component.percentage
              }}
            />
          ))}
        </div>
        <div className="mixing-demo-label">시각적 혼합</div>
      </div>
    </div>
  );
}

export default function ColorMixer({ color }: ColorMixerProps) {
  const recipes = getAllMixingRecipes(color.rgb, color.cmyk);
  const resultColor = `rgb(${Math.round(color.rgb.r)}, ${Math.round(color.rgb.g)}, ${Math.round(color.rgb.b)})`;

  return (
    <div className="color-mixer">
      <h3 className="mixer-title">🎨 컬러 조합 레시피</h3>
      <p className="mixer-subtitle">이 색상을 만들기 위한 다양한 혼합 방법</p>

      <div className="recipes-grid">
        {recipes.map((recipe, idx) => (
          <MixingRecipeCard
            key={idx}
            recipe={recipe}
            resultColor={resultColor}
          />
        ))}
      </div>

      <div className="mixing-tips">
        <h4>💡 혼합 팁</h4>
        <ul>
          <li><strong>RGB (디지털):</strong> 빛을 더할수록 밝아집니다 (가산 혼합). 모니터, TV, 스마트폰 화면에서 사용</li>
          <li><strong>CMYK (인쇄):</strong> 잉크를 더할수록 어두워집니다 (감산 혼합). 프린터, 인쇄물에서 사용</li>
          <li><strong>RYB (물감):</strong> 전통적인 미술 교육에서 사용하는 3원색. 물감, 아크릴, 유화 등에 적용</li>
        </ul>
      </div>
    </div>
  );
}
