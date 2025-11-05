import { useState } from 'react';
import CameraCapture from './components/CameraCapture';
import ColorDisplay from './components/ColorDisplay';
import { extractDominantColors, type ColorInfo } from './utils/colorExtraction';
import './App.css';

function App() {
  const [colors, setColors] = useState<ColorInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageCapture = (imageData: ImageData) => {
    setIsProcessing(true);

    // 약간의 지연을 주어 UI 업데이트 표시
    setTimeout(() => {
      const dominantColors = extractDominantColors(imageData, 5, 15);
      setColors(dominantColors);
      setIsProcessing(false);
    }, 100);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎨 컬러 추출기</h1>
        <p>사진에서 대표 컬러를 추출하고 만드는 방법을 알아보세요</p>
      </header>

      <main className="app-main">
        <CameraCapture onImageCapture={handleImageCapture} />

        {isProcessing && (
          <div className="processing">
            <div className="spinner"></div>
            <p>컬러 추출 중...</p>
          </div>
        )}

        {!isProcessing && <ColorDisplay colors={colors} />}
      </main>

      <footer className="app-footer">
        <p>Tip: 컬러 값을 클릭하면 클립보드에 복사됩니다</p>
      </footer>
    </div>
  );
}

export default App;
