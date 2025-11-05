import { useRef, useState } from 'react';
import '../styles/CameraCapture.css';

interface CameraCaptureProps {
  onImageCapture: (imageData: ImageData) => void;
}

export default function CameraCapture({ onImageCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
        setPreviewUrl(null);
      }
    } catch (error) {
      console.error('카메라 접근 오류:', error);
      alert('카메라에 접근할 수 없습니다. 파일 업로드를 사용해주세요.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');

        setPreviewUrl(dataUrl);
        stopCamera();
        onImageCapture(imageData);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        if (canvasRef.current) {
          const canvas = canvasRef.current;
          const context = canvas.getContext('2d');

          if (context) {
            canvas.width = img.width;
            canvas.height = img.height;
            context.drawImage(img, 0, 0);

            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            setPreviewUrl(e.target?.result as string);
            onImageCapture(imageData);
          }
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const resetCapture = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="camera-capture">
      <div className="camera-container">
        {!previewUrl ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className={isStreaming ? 'active' : 'hidden'}
            />
            {!isStreaming && (
              <div className="placeholder">
                <p>카메라를 시작하거나 이미지를 업로드하세요</p>
              </div>
            )}
          </>
        ) : (
          <img src={previewUrl} alt="Captured" className="preview-image" />
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="controls">
        {!previewUrl ? (
          <>
            {!isStreaming ? (
              <>
                <button onClick={startCamera} className="btn btn-primary">
                  📷 카메라 시작
                </button>
                <label className="btn btn-secondary">
                  📁 이미지 업로드
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </>
            ) : (
              <>
                <button onClick={capturePhoto} className="btn btn-primary">
                  📸 사진 촬영
                </button>
                <button onClick={stopCamera} className="btn btn-secondary">
                  ✕ 취소
                </button>
              </>
            )}
          </>
        ) : (
          <button onClick={resetCapture} className="btn btn-primary">
            🔄 다시 찍기
          </button>
        )}
      </div>
    </div>
  );
}
