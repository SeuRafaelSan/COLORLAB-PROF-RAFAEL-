import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ImageFilters, CropArea } from '../types';
import Icon from './Icon';

interface EditorViewProps {
  imageSrc: string | null;
  filters: ImageFilters;
  zoom: number;
  onZoomChange: (newZoom: number) => void;
  watermark: { visible: boolean; x: number; y: number; size: number; opacity: number; };
  onWatermarkPositionChange: (position: { x: number; y: number; }) => void;
  onCompareChange: (isComparing: boolean) => void;
  isCropping: boolean;
  cropArea: CropArea | null;
  onCropAreaChange: (area: CropArea) => void;
  onApplyCrop: () => void;
  onCancelCrop: () => void;
  isErasing: boolean;
  onApplyErase: (maskDataUrl: string) => void;
  onCancelErase: () => void;
}

const WATERMARK_URL = 'https://i.ibb.co/LdWZpSwY/54dad3fa-0be7-48bc-9a80-e76dc54be84f.png';

type DragHandle = 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
type Point = { x: number; y: number };

const EditorView: React.FC<EditorViewProps> = ({ 
  imageSrc, filters, zoom, onZoomChange, 
  watermark, onWatermarkPositionChange, 
  onCompareChange, isCropping, cropArea, 
  onCropAreaChange, onApplyCrop, onCancelCrop,
  isErasing, onApplyErase, onCancelErase
}) => {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  
  // Crop state
  const [dragInfo, setDragInfo] = useState<{ handle: DragHandle; startX: number; startY: number; initialCrop: CropArea } | null>(null);
  
  // Eraser state
  const [brushSize, setBrushSize] = useState(30);
  const [isDrawing, setIsDrawing] = useState(false);
  const [maskStrokes, setMaskStrokes] = useState<Point[][]>([]);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
  const [mousePosition, setMousePosition] = useState<Point | null>(null);
  const [isMouseOverImage, setIsMouseOverImage] = useState(false);

  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setMaskStrokes([]);
  }, [imageSrc, zoom]);

  const getPointOnImage = (clientX: number, clientY: number): Point | null => {
    if (!imageRef.current) return null;
    const rect = imageRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width * 100;
    const y = (clientY - rect.top) / rect.height * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) return null;
    return { x, y };
  };

  const drawMask = useCallback(() => {
    const canvas = maskCanvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (maskStrokes.length === 0 && currentStroke.length === 0) return;

    ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)'; // red-500
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const allStrokes = [...maskStrokes, currentStroke];

    allStrokes.forEach(stroke => {
      if (stroke.length < 2) return;
      ctx.lineWidth = (brushSize / image.naturalWidth) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(
        stroke[0].x / 100 * canvas.width,
        stroke[0].y / 100 * canvas.height
      );
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(
          stroke[i].x / 100 * canvas.width,
          stroke[i].y / 100 * canvas.height
        );
      }
      ctx.stroke();
    });
  }, [maskStrokes, currentStroke, brushSize]);

  useEffect(() => {
    if (isErasing) {
      drawMask();
    }
  }, [isErasing, drawMask]);
  
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isErasing) {
      setIsDrawing(true);
      const point = getPointOnImage(e.clientX, e.clientY);
      if (point) setCurrentStroke([point]);
      return;
    }
    if (zoom <= 1 || !imageSrc || isCropping) return;
    e.preventDefault();
    setIsPanning(true);
    setStartPoint({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isErasing) {
      const point = getPointOnImage(e.clientX, e.clientY);
      setMousePosition(point); // Always update for cursor position

      if (!isDrawing) return;
      
      if (point) {
        setCurrentStroke(prev => [...prev, point]);
        drawMask();
      }
      return;
    }
    if (!isPanning || !imageSrc) return;
    e.preventDefault();
    const x = e.clientX - startPoint.x;
    const y = e.clientY - startPoint.y;
    setPan({ x, y });
  };
  
  const handleMouseUp = () => {
    if (isErasing) {
      setIsDrawing(false);
      if (currentStroke.length > 0) {
        setMaskStrokes(prev => [...prev, currentStroke]);
      }
      setCurrentStroke([]);
    }
    setIsPanning(false);
  };

  const handleMouseEnter = () => {
    if (isErasing) {
        setIsMouseOverImage(true);
    }
  }
  
  const handleMouseLeave = () => {
    if (isErasing) {
        setIsMouseOverImage(false);
        if(isDrawing) handleMouseUp();
    }
    setIsPanning(false);
  };
  
  const handleApplyErase = () => {
    if (maskStrokes.length === 0 || !imageRef.current) return;
    
    const tempCanvas = document.createElement('canvas');
    const image = imageRef.current;
    tempCanvas.width = image.naturalWidth;
    tempCanvas.height = image.naturalHeight;
    const ctx = tempCanvas.getContext('2d');
    if(!ctx) return;
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 1)'; // Use solid white for mask
    ctx.fillStyle = 'rgba(255, 255, 255, 1)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    maskStrokes.forEach(stroke => {
        if (stroke.length < 2) return;
        ctx.lineWidth = brushSize;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x / 100 * tempCanvas.width, stroke[0].y / 100 * tempCanvas.height);
        for (let i = 1; i < stroke.length; i++) {
            ctx.lineTo(stroke[i].x / 100 * tempCanvas.width, stroke[i].y / 100 * tempCanvas.height);
        }
        ctx.stroke();
    });

    const maskDataUrl = tempCanvas.toDataURL();
    onApplyErase(maskDataUrl);
    setMaskStrokes([]);
  };

  const handleCancelErase = () => {
    setMaskStrokes([]);
    setCurrentStroke([]);
    onCancelErase();
  };

  const handleWatermarkMouseDown = (e: React.MouseEvent<HTMLImageElement>) => {
    e.preventDefault();
    e.stopPropagation();
  
    const imageEl = imageRef.current;
    if (!imageEl) return;
  
    const startX = e.clientX;
    const startY = e.clientY;
    const startWatermarkX = watermark.x;
    const startWatermarkY = watermark.y;
  
    const handleDragMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
  
      const rect = imageEl.getBoundingClientRect();
      const newX = startWatermarkX + (dx / rect.width) * 100;
      const newY = startWatermarkY + (dy / rect.height) * 100;
      
      const clampedX = Math.max(0, Math.min(100, newX));
      const clampedY = Math.max(0, Math.min(100, newY));
  
      onWatermarkPositionChange({ x: clampedX, y: clampedY });
    };
  
    const handleDragUp = () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragUp);
    };
  
    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragUp);
  };

  useEffect(() => {
    const handleCropMouseMove = (e: MouseEvent) => {
      if (!dragInfo || !cropArea || !imageRef.current) return;
      e.preventDefault();

      const { handle, startX, startY, initialCrop } = dragInfo;
      const rect = imageRef.current.getBoundingClientRect();

      const dx = ((e.clientX - startX) / rect.width) * 100;
      const dy = ((e.clientY - startY) / rect.height) * 100;
      
      let newCrop = { ...initialCrop };

      if (handle.includes('e')) newCrop.width = Math.max(5, initialCrop.width + dx);
      if (handle.includes('w')) {
          newCrop.width = Math.max(5, initialCrop.width - dx);
          newCrop.x = initialCrop.x + dx;
      }
      if (handle.includes('s')) newCrop.height = Math.max(5, initialCrop.height + dy);
      if (handle.includes('n')) {
          newCrop.height = Math.max(5, initialCrop.height - dy);
          newCrop.y = initialCrop.y + dy;
      }

      if (newCrop.width + newCrop.x > 100) newCrop.width = 100 - newCrop.x;
      if (newCrop.height + newCrop.y > 100) newCrop.height = 100 - newCrop.y;
      if (newCrop.x < 0) { newCrop.width += newCrop.x; newCrop.x = 0; }
      if (newCrop.y < 0) { newCrop.height += newCrop.y; newCrop.y = 0; }

      if (handle === 'move') {
          newCrop.x = Math.max(0, Math.min(100 - initialCrop.width, initialCrop.x + dx));
          newCrop.y = Math.max(0, Math.min(100 - initialCrop.height, initialCrop.y + dy));
      }

      onCropAreaChange(newCrop);
    };
    
    const handleCropMouseUp = () => setDragInfo(null);

    if (dragInfo) {
      window.addEventListener('mousemove', handleCropMouseMove);
      window.addEventListener('mouseup', handleCropMouseUp);
    }
    
    return () => {
      window.removeEventListener('mousemove', handleCropMouseMove);
      window.removeEventListener('mouseup', handleCropMouseUp);
    }
  }, [dragInfo, cropArea, onCropAreaChange]);

  const handleCropMouseDown = (e: React.MouseEvent, handle: DragHandle) => {
    if (!cropArea) return;
    e.preventDefault();
    e.stopPropagation();
    setDragInfo({ handle, startX: e.clientX, startY: e.clientY, initialCrop: cropArea });
  };


  const filterStyle = `
    brightness(${filters.brightness}%) 
    contrast(${filters.contrast}%) 
    saturate(${filters.saturate}%) 
    grayscale(${filters.grayscale}%) 
    sepia(${filters.sepia}%) 
    hue-rotate(${filters.hueRotate}deg)
  `.trim();

  const transformStyle = `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`;
  const CROP_HANDLES: DragHandle[] = ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se'];

  return (
    <div 
      ref={containerRef}
      className="flex-1 bg-gray-900 flex items-center justify-center overflow-hidden relative select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
    >
      {imageSrc ? (
        <div
          className="relative inline-block transition-transform duration-150 ease-out"
          style={{ transform: transformStyle, transformOrigin: 'center center' }}
        >
          <img
            ref={imageRef}
            src={imageSrc}
            alt="Editable"
            className={`max-w-full max-h-full ${!isCropping && !isErasing && (isPanning || zoom > 1) ? 'cursor-grab' : ''} ${!isCropping && !isErasing && isPanning ? 'cursor-grabbing' : ''}`}
            style={{ 
              filter: filterStyle, 
              cursor: isErasing ? 'none' : 'auto' 
            }}
            draggable="false"
          />
          {watermark.visible && (
            <img
              src={WATERMARK_URL}
              alt="Watermark"
              onMouseDown={handleWatermarkMouseDown}
              className="absolute select-none"
              style={{
                left: `${watermark.x}%`,
                top: `${watermark.y}%`,
                width: `${watermark.size}%`,
                opacity: watermark.opacity,
                transform: 'translate(-50%, -50%)',
                cursor: 'move',
              }}
              draggable="false"
            />
          )}
           {isErasing && (
            <>
              <canvas
                ref={maskCanvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
                width={imageRef.current?.naturalWidth}
                height={imageRef.current?.naturalHeight}
              />
              {isMouseOverImage && mousePosition && (
                 <div
                    className="absolute bg-red-500/50 border-2 border-white rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${mousePosition.x}%`,
                      top: `${mousePosition.y}%`,
                      width: `${brushSize * zoom / (imageRef.current?.clientWidth || 1) * imageRef.current?.naturalWidth / 100}%`,
                      paddingBottom: `${brushSize * zoom / (imageRef.current?.clientWidth || 1) * imageRef.current?.naturalWidth / 100}%`,
                    }}
                  />
              )}
            </>
          )}
          {isCropping && cropArea && (
            <div 
              className="absolute top-0 left-0 w-full h-full"
            >
              <div 
                className="absolute border-2 border-white cursor-move"
                style={{
                  left: `${cropArea.x}%`,
                  top: `${cropArea.y}%`,
                  width: `${cropArea.width}%`,
                  height: `${cropArea.height}%`,
                  boxShadow: '0 0 0 9999px rgba(0,0,0,0.7)',
                }}
                onMouseDown={(e) => handleCropMouseDown(e, 'move')}
              >
                {CROP_HANDLES.map(handle => (
                   <div key={handle} onMouseDown={(e) => handleCropMouseDown(e, handle)} className={`absolute bg-white w-3 h-3 border border-gray-500 -m-1.5 ${handle}-handle-cursor`} />
                ))}
              </div>
              <style>{`
                .nw-handle-cursor, .se-handle-cursor { cursor: nwse-resize; }
                .ne-handle-cursor, .sw-handle-cursor { cursor: nesw-resize; }
                .n-handle-cursor, .s-handle-cursor { cursor: ns-resize; }
                .w-handle-cursor, .e-handle-cursor { cursor: ew-resize; }
                .nw-handle-cursor { top: 0; left: 0; }
                .n-handle-cursor { top: 0; left: 50%; }
                .ne-handle-cursor { top: 0; right: 0; }
                .w-handle-cursor { top: 50%; left: 0; }
                .e-handle-cursor { top: 50%; right: 0; }
                .sw-handle-cursor { bottom: 0; left: 0; }
                .s-handle-cursor { bottom: 0; left: 50%; }
                .se-handle-cursor { bottom: 0; right: 0; }
              `}</style>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center text-gray-500">
          <Icon name="upload" className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Upload an image to start editing</h2>
          <p>Use the controls on the left panel.</p>
        </div>
      )}

      {imageSrc && !isCropping && !isErasing && (
        <div className="absolute bottom-4 right-4 bg-gray-800/50 backdrop-blur-sm p-2 rounded-lg shadow-lg flex items-center gap-2">
          <button 
            onMouseDown={() => onCompareChange(true)}
            onMouseUp={() => onCompareChange(false)}
            onMouseLeave={() => onCompareChange(false)}
            onTouchStart={() => onCompareChange(true)}
            onTouchEnd={() => onCompareChange(false)}
            title="Pressione para comparar"
            className="p-2 hover:bg-gray-700 rounded-full transition-colors cursor-pointer"
          >
            <Icon name="compare" className="w-5 h-5" />
          </button>
          <div className="w-px h-6 bg-gray-600"></div>
          <button onClick={() => onZoomChange(zoom / 1.2)} className="p-2 hover:bg-gray-700 rounded-full transition-colors"><Icon name="zoomOut" className="w-5 h-5" /></button>
          <span className="font-mono text-sm w-16 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => onZoomChange(zoom * 1.2)} className="p-2 hover:bg-gray-700 rounded-full transition-colors"><Icon name="zoomIn" className="w-5 h-5" /></button>
        </div>
      )}
      {imageSrc && isCropping && (
         <div className="absolute bottom-4 right-4 bg-gray-800/50 backdrop-blur-sm p-2 rounded-lg shadow-lg flex items-center gap-2">
            <button onClick={onCancelCrop} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Cancelar</button>
            <button onClick={onApplyCrop} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Aplicar Corte</button>
         </div>
      )}
      {imageSrc && isErasing && (
         <div className="absolute bottom-4 right-4 bg-gray-800/50 backdrop-blur-sm p-2 rounded-lg shadow-lg flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm">Tamanho:</label>
              <input 
                type="range"
                min="5"
                max="100"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-32 accent-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleCancelErase} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Cancelar</button>
              <button onClick={handleApplyErase} disabled={maskStrokes.length === 0} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <Icon name="sparkles" className="w-5 h-5" />
                <span>Remover com IA</span>
              </button>
            </div>
         </div>
      )}
    </div>
  );
};

export default EditorView;