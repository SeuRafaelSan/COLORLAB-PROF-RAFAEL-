import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import EditorView from './components/EditorView';
import { editImageWithAI } from './services/geminiService';
import type { ImageFilters, CropArea } from './types';

const initialFilters: ImageFilters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
};

const WATERMARK_URL = 'https://i.ibb.co/LdWZpSwY/54dad3fa-0be7-48bc-9a80-e76dc54be84f.png';

const initialWatermarkState = {
  visible: false,
  x: 50,
  y: 50,
  size: 20,
  opacity: 0.7,
};

const PROMPT_SUGGESTION = `Remaster and colorize an old black-and-white photograph with exceptional attention to historical accuracy and facial preservation. Restore ultra-fine facial details such as skin texture, pores, wrinkles, hair strands, and eye reflections, ensuring each person’s unique features and expressions remain authentic and lifelike. Apply realistic and balanced colorization to skin tones, hair, eyes, teeth, and clothing, using historically appropriate palettes based on the era suggested by the photo.

Enhance the overall resolution and clarity to ultra-high definition, making the image look as if it were taken today with a modern professional camera, while preserving the original proportions and geometry of the faces. Remove scratches, stains, tears, film grain, and any visual artifacts, but maintain the natural softness and depth of the original. Reconstruct missing or blurred areas carefully to avoid an artificial appearance.

Adjust lighting, contrast, and shadows to bring out depth, volume, and sharpness, simulating the look of contemporary digital photography while preserving the historical atmosphere. Keep the original background, framing, and composition intact. The final result should look like a modern, high-resolution color photograph that perpetuates the faces of the people for future generations.`;

const BOBBIE_GOODS_PROMPT = `Transform the uploaded photo into a clean, high-fidelity black and white line drawing, preserving the likeness and proportions of the people exactly as in the photo. 
Keep every facial feature, expression, and clothing detail accurate, with precise contour lines. 
Use smooth vector-like outlines, consistent stroke width, and subtle thin details for hair and texture. 
Remove all color, shading, grayscale, or gradients—only pure black lines on a clean white background. 
Do not stylize or distort the face or proportions; maintain photo accuracy. 
The result should look like a professional digital lineart illustration prepared for coloring, faithful to the original photograph, similar to educational or historical portrait line drawings. 
Resolution: 4K or A4 300 DPI, centered composition.
Negative Prompt

color, grayscale, shading, blur, soft edges, sketchy lines, cartoon style, distortion, gradient, halftone, texture, pencil grain, painting, unrealistic proportions, shadows, low detail`;


function App() {
  const [originalImage, setOriginalImage] = useState<{ src: string, type: string } | null>(null);
  const [currentImageSrc, setCurrentImageSrc] = useState<string | null>(null);
  const [filters, setFilters] = useState<ImageFilters>(initialFilters);
  const [zoom, setZoom] = useState(1);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watermark, setWatermark] = useState(initialWatermarkState);
  const [isComparing, setIsComparing] = useState(false);
  const [aiAction, setAiAction] = useState<'edit' | 'colorize' | 'erase' | 'upscale' | 'realism' | 'bobbie' | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [cropArea, setCropArea] = useState<CropArea | null>(null);
  const [isErasing, setIsErasing] = useState(false);

  const getFinalImageBlob = useCallback(async (
    sourceSrc: string,
    applyFilters: ImageFilters,
    applyWatermark: typeof watermark
  ): Promise<{ blob: Blob, type: string }> => {
    return new Promise((resolve, reject) => {
      const mainImg = new Image();
      mainImg.crossOrigin = 'anonymous';
      mainImg.src = sourceSrc;
  
      mainImg.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = mainImg.naturalWidth;
        canvas.height = mainImg.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }
  
        ctx.filter = `brightness(${applyFilters.brightness}%) contrast(${applyFilters.contrast}%) saturate(${applyFilters.saturate}%) grayscale(${applyFilters.grayscale}%) sepia(${applyFilters.sepia}%) hue-rotate(${applyFilters.hueRotate}deg)`;
        ctx.drawImage(mainImg, 0, 0);
  
        if (!applyWatermark.visible) {
          canvas.toBlob((blob) => {
            if (blob) resolve({ blob, type: blob.type || 'image/png' });
            else reject(new Error('Canvas to Blob conversion failed'));
          }, 'image/png');
          return;
        }
  
        const watermarkImg = new Image();
        watermarkImg.crossOrigin = 'anonymous';
        watermarkImg.src = WATERMARK_URL;
  
        watermarkImg.onload = () => {
          const wmWidth = canvas.width * (applyWatermark.size / 100);
          const wmHeight = wmWidth * (watermarkImg.naturalHeight / watermarkImg.naturalWidth);
          const wmX = canvas.width * (applyWatermark.x / 100) - (wmWidth / 2);
          const wmY = canvas.height * (applyWatermark.y / 100) - (wmHeight / 2);
  
          ctx.globalAlpha = applyWatermark.opacity;
          ctx.drawImage(watermarkImg, wmX, wmY, wmWidth, wmHeight);
  
          canvas.toBlob((blob) => {
            if (blob) resolve({ blob, type: blob.type || 'image/png' });
            else reject(new Error('Canvas to Blob conversion failed'));
          }, 'image/png');
        };
        watermarkImg.onerror = (err) => reject(err);
      };
      mainImg.onerror = (err) => reject(err);
    });
  }, []);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result as string;
        setOriginalImage({ src, type: file.type });
        setCurrentImageSrc(src);
        setFilters(initialFilters);
        setZoom(1);
        setAiPrompt('');
        setWatermark(initialWatermarkState);
        setError(null);
        setIsCropping(false);
        setIsErasing(false);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleFilterChange = (filter: keyof ImageFilters, value: number) => {
    setFilters(prev => ({ ...prev, [filter]: value }));
  };

  const handleWatermarkChange = (prop: keyof typeof watermark, value: any) => {
    setWatermark(prev => ({ ...prev, [prop]: value }));
  };

  const handleWatermarkPositionChange = (position: { x: number, y: number }) => {
    setWatermark(prev => ({ ...prev, ...position }));
  };

  const handleZoomChange = (newZoom: number) => {
    setZoom(Math.max(0.1, Math.min(newZoom, 10)));
  };

  const handleReset = () => {
    setOriginalImage(null);
    setCurrentImageSrc(null);
    setFilters(initialFilters);
    setZoom(1);
    setAiPrompt('');
    setWatermark(initialWatermarkState);
    setError(null);
    setIsCropping(false);
    setCropArea(null);
    setIsErasing(false);
  };

  const handleDownload = async () => {
    if (!currentImageSrc) return;
    setIsLoading(true);
    setError(null);
    try {
      const { blob } = await getFinalImageBlob(currentImageSrc, filters, watermark);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited-image.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download image.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiEdit = async () => {
    if (!currentImageSrc || !aiPrompt) return;
    setIsLoading(true);
    setAiAction('edit');
    setError(null);
    try {
      const { blob, type } = await getFinalImageBlob(currentImageSrc, filters, watermark);
      const base64Data = await blobToBase64(blob);

      const newImageBase64 = await editImageWithAI(base64Data, type, aiPrompt);
      const newImageSrc = `data:image/png;base64,${newImageBase64}`;
      
      setCurrentImageSrc(newImageSrc);
      setFilters(initialFilters);
      setWatermark(initialWatermarkState);
      setAiPrompt('');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown AI error occurred.';
      setError(errorMessage);
      console.error(err);
    } finally {
      setIsLoading(false);
      setAiAction(null);
    }
  };

  const handleAiColorize = async () => {
    if (!currentImageSrc) return;
    setIsLoading(true);
    setAiAction('colorize');
    setError(null);
    try {
      const { blob, type } = await getFinalImageBlob(currentImageSrc, filters, watermark);
      const base64Data = await blobToBase64(blob);

      const colorizePrompt = "Colorize this black and white image with natural, vibrant, and realistic colors. Pay attention to details and textures.";
      const newImageBase64 = await editImageWithAI(base64Data, type, colorizePrompt);
      const newImageSrc = `data:image/png;base64,${newImageBase64}`;
      
      setCurrentImageSrc(newImageSrc);
      setFilters(initialFilters);
      setWatermark(initialWatermarkState);
      setAiPrompt('');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown AI error occurred.';
      setError(errorMessage);
      console.error(err);
    } finally {
      setIsLoading(false);
      setAiAction(null);
    }
  };

  const handleAiUpscale = async () => {
    if (!currentImageSrc) return;
    setIsLoading(true);
    setAiAction('upscale');
    setError(null);
    try {
      const { blob, type } = await getFinalImageBlob(currentImageSrc, filters, watermark);
      const base64Data = await blobToBase64(blob);

      const upscalePrompt = "Upscale this image, significantly increasing its resolution and enhancing details, sharpness, and clarity. Make it look like a high-quality photograph without adding artificial elements or changing the content.";
      const newImageBase64 = await editImageWithAI(base64Data, type, upscalePrompt);
      const newImageSrc = `data:image/png;base64,${newImageBase64}`;
      
      setCurrentImageSrc(newImageSrc);
      setFilters(initialFilters);
      setWatermark(initialWatermarkState);
      setAiPrompt('');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown AI error occurred.';
      setError(errorMessage);
      console.error(err);
    } finally {
      setIsLoading(false);
      setAiAction(null);
    }
  };

  const handleAiRealism = async () => {
    if (!currentImageSrc) return;
    setIsLoading(true);
    setAiAction('realism');
    setError(null);
    try {
      const { blob, type } = await getFinalImageBlob(currentImageSrc, filters, watermark);
      const base64Data = await blobToBase64(blob);

      const realismPrompt = "Transform this hand-drawn illustration into a realistic, high-resolution photograph. Maintain the original composition, proportions, and style of the drawing, but render it with lifelike lighting, textures, and depth. The final image should look as if it were captured with a modern DSLR camera using natural light and shallow depth of field. Skin tones, materials, and background elements must appear photorealistic and detailed. Ensure smooth transitions, realistic shadows, and accurate color grading. Preserve the emotional tone and artistic intention of the original drawing.";
      const newImageBase64 = await editImageWithAI(base64Data, type, realismPrompt);
      const newImageSrc = `data:image/png;base64,${newImageBase64}`;
      
      setCurrentImageSrc(newImageSrc);
      setFilters(initialFilters);
      setWatermark(initialWatermarkState);
      setAiPrompt('');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown AI error occurred.';
      setError(errorMessage);
      console.error(err);
    } finally {
      setIsLoading(false);
      setAiAction(null);
    }
  };

  const handleAiBobbieGoods = async () => {
    if (!originalImage) return;
    setIsLoading(true);
    setAiAction('bobbie');
    setError(null);
    try {
      // Use original image to get a clean base, without filters/watermark
      const response = await fetch(originalImage.src);
      const blob = await response.blob();
      const base64Data = await blobToBase64(blob);

      const newImageBase64 = await editImageWithAI(base64Data, originalImage.type, BOBBIE_GOODS_PROMPT);
      const newImageSrc = `data:image/png;base64,${newImageBase64}`;
      
      setCurrentImageSrc(newImageSrc);
      setFilters(initialFilters);
      setWatermark(initialWatermarkState);
      setAiPrompt('');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown AI error occurred.';
      setError(errorMessage);
      console.error(err);
    } finally {
      setIsLoading(false);
      setAiAction(null);
    }
  };

  const handleGeneratePrompt = () => {
    setAiPrompt(PROMPT_SUGGESTION);
  };

  const handleToggleCrop = () => {
    setIsErasing(false);
    if (!isCropping) {
        setIsCropping(true);
        setCropArea({ x: 10, y: 10, width: 80, height: 80 });
    } else {
        setIsCropping(false);
        setCropArea(null);
    }
  };

  const handleToggleEraser = () => {
    setIsCropping(false);
    setCropArea(null);
    setIsErasing(prev => !prev);
  };

  const handleApplyCrop = useCallback(() => {
    if (!currentImageSrc || !cropArea) return;

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = currentImageSrc;

    image.onload = () => {
        const canvas = document.createElement('canvas');
        
        const cropX = image.naturalWidth * (cropArea.x / 100);
        const cropY = image.naturalHeight * (cropArea.y / 100);
        const cropWidth = image.naturalWidth * (cropArea.width / 100);
        const cropHeight = image.naturalHeight * (cropArea.height / 100);

        canvas.width = cropWidth;
        canvas.height = cropHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            setError("Could not start crop operation.");
            return;
        }
        
        ctx.drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

        const newImageSrc = canvas.toDataURL(originalImage?.type || 'image/png');
        setCurrentImageSrc(newImageSrc);
        
        setZoom(1);
        setCropArea(null);
        setIsCropping(false);
    };
    image.onerror = () => {
        setError("Failed to load image for cropping.");
    }
  }, [currentImageSrc, cropArea, originalImage?.type]);
  
  const handleAiErase = useCallback(async (maskDataUrl: string) => {
    if (!currentImageSrc) return;
    setIsLoading(true);
    setAiAction('erase');
    setError(null);

    try {
        const mainImage = new Image();
        mainImage.crossOrigin = 'anonymous';
        mainImage.src = currentImageSrc;

        const maskImage = new Image();
        maskImage.crossOrigin = 'anonymous';
        maskImage.src = maskDataUrl;

        await Promise.all([
            new Promise(resolve => mainImage.onload = resolve),
            new Promise(resolve => maskImage.onload = resolve)
        ]);

        const canvas = document.createElement('canvas');
        canvas.width = mainImage.naturalWidth;
        canvas.height = mainImage.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Could not create canvas context for erasing.");

        ctx.drawImage(mainImage, 0, 0);
        ctx.drawImage(maskImage, 0, 0, mainImage.naturalWidth, mainImage.naturalHeight);

        const compositeBlob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, originalImage?.type || 'image/png'));
        if (!compositeBlob) throw new Error("Could not create composite image blob.");

        const base64Data = await blobToBase64(compositeBlob);
        const erasePrompt = "Remove the object or area marked in semi-transparent red and fill it in with a realistic background that matches the surroundings.";

        const newImageBase64 = await editImageWithAI(base64Data, originalImage?.type || 'image/png', erasePrompt);
        const newImageSrc = `data:image/png;base64,${newImageBase64}`;

        setCurrentImageSrc(newImageSrc);
        setFilters(initialFilters);
        setIsErasing(false);

    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown AI error occurred during erase.';
        setError(errorMessage);
        console.error(err);
    } finally {
        setIsLoading(false);
        setAiAction(null);
    }
}, [currentImageSrc, originalImage?.type]);

  return (
    <div className="h-screen w-screen flex flex-col antialiased">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          filters={filters}
          aiPrompt={aiPrompt}
          isAiLoading={isLoading}
          imageLoaded={!!currentImageSrc}
          isCropping={isCropping}
          isErasing={isErasing}
          aiAction={aiAction}
          watermark={watermark}
          onFilterChange={handleFilterChange}
          onAiPromptChange={setAiPrompt}
          onGeneratePrompt={handleGeneratePrompt}
          onImageUpload={handleImageUpload}
          onDownload={handleDownload}
          onReset={handleReset}
          onAiEdit={handleAiEdit}
          onAiColorize={handleAiColorize}
          onAiUpscale={handleAiUpscale}
          onAiRealism={handleAiRealism}
          onAiBobbieGoods={handleAiBobbieGoods}
          onWatermarkChange={handleWatermarkChange}
          onToggleCrop={handleToggleCrop}
          onToggleEraser={handleToggleEraser}
        />
        <EditorView
          imageSrc={isComparing ? originalImage?.src ?? null : currentImageSrc}
          filters={isComparing ? initialFilters : filters}
          zoom={zoom}
          onZoomChange={handleZoomChange}
          watermark={isComparing || isCropping || isErasing ? { ...initialWatermarkState, visible: false } : watermark}
          onWatermarkPositionChange={handleWatermarkPositionChange}
          onCompareChange={setIsComparing}
          isCropping={isCropping}
          cropArea={cropArea}
          onCropAreaChange={setCropArea}
          onApplyCrop={handleApplyCrop}
          onCancelCrop={handleToggleCrop}
          isErasing={isErasing}
          onApplyErase={handleAiErase}
          onCancelErase={handleToggleEraser}
        />
      </div>
      {error && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-30">
          <p>Error: {error}</p>
          <button onClick={() => setError(null)} className="absolute top-0 right-1 font-bold">×</button>
        </div>
      )}
    </div>
  );
}

export default App;
