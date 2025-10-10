import React from 'react';
import type { ImageFilters } from '../types';
import Slider from './Slider';
import Icon from './Icon';

interface SidebarProps {
  filters: ImageFilters;
  aiPrompt: string;
  isAiLoading: boolean;
  imageLoaded: boolean;
  isCropping: boolean;
  isErasing: boolean;
  aiAction: 'edit' | 'colorize' | 'erase' | 'upscale' | 'realism' | 'bobbie' | null;
  watermark: {
    visible: boolean;
    size: number;
    opacity: number;
  };
  onFilterChange: (filter: keyof ImageFilters, value: number) => void;
  onAiPromptChange: (prompt: string) => void;
  onGeneratePrompt: () => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDownload: () => void;
  onReset: () => void;
  onAiEdit: () => void;
  onAiColorize: () => void;
  onAiUpscale: () => void;
  onAiRealism: () => void;
  onAiBobbieGoods: () => void;
  onWatermarkChange: (prop: 'visible' | 'size' | 'opacity', value: any) => void;
  onToggleCrop: () => void;
  onToggleEraser: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  filters,
  aiPrompt,
  isAiLoading,
  imageLoaded,
  isCropping,
  isErasing,
  aiAction,
  watermark,
  onFilterChange,
  onAiPromptChange,
  onGeneratePrompt,
  onImageUpload,
  onDownload,
  onReset,
  onAiEdit,
  onAiColorize,
  onAiUpscale,
  onAiRealism,
  onAiBobbieGoods,
  onWatermarkChange,
  onToggleCrop,
  onToggleEraser
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const filterConfigs = [
    { name: 'brightness', label: 'Brilho', min: 0, max: 200, unit: '%' },
    { name: 'contrast', label: 'Contraste', min: 0, max: 200, unit: '%' },
    { name: 'saturate', label: 'Saturação', min: 0, max: 200, unit: '%' },
    { name: 'grayscale', label: 'Escala de Cinza', min: 0, max: 100, unit: '%' },
    { name: 'sepia', label: 'Sépia', min: 0, max: 100, unit: '%' },
    { name: 'hueRotate', label: 'Matiz', min: 0, max: 360, unit: 'deg' },
  ] as const;
  
  const isDisabled = isCropping || isErasing;

  return (
    <aside className={`w-80 bg-gray-800 p-4 flex flex-col space-y-6 overflow-y-auto transition-opacity duration-300 ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* File Operations */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-white">Arquivo</h3>
        <div className="grid grid-cols-2 gap-2">
          <input type="file" accept="image/*" ref={fileInputRef} onChange={onImageUpload} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition-colors w-full col-span-2">
            <Icon name="upload" className="w-5 h-5" />
            <span>Upload</span>
          </button>
          <button onClick={onDownload} disabled={!imageLoaded} className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <Icon name="download" className="w-5 h-5" />
            <span>Baixar</span>
          </button>
          <button onClick={onReset} disabled={!imageLoaded} className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <Icon name="reset" className="w-5 h-5" />
            <span>Resetar</span>
          </button>
          <button onClick={onToggleCrop} disabled={!imageLoaded} className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <Icon name="crop" className="w-5 h-5" />
            <span>Cortar</span>
          </button>
          <button onClick={onToggleEraser} disabled={!imageLoaded} className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <Icon name="eraser" className="w-5 h-5" />
            <span>Borracha</span>
          </button>

        </div>
      </div>

      {/* Adjustments */}
      <div className={`${!imageLoaded && 'opacity-50 pointer-events-none'}`}>
        <h3 className="text-lg font-semibold mb-3 text-white">Ajustes Básicos</h3>
        <div className="space-y-4">
          {filterConfigs.map(config => (
            <Slider
              key={config.name}
              label={config.label}
              min={config.min}
              max={config.max}
              value={filters[config.name]}
              unit={config.unit}
              onChange={(e) => onFilterChange(config.name, Number(e.target.value))}
              onDoubleClick={() => onFilterChange(config.name, config.name === 'hueRotate' ? 0 : (config.name === 'grayscale' || config.name === 'sepia' ? 0 : 100))}
            />
          ))}
        </div>
      </div>
      
      {/* Watermark */}
      <div className={`pt-4 border-t border-gray-700 ${!imageLoaded && 'opacity-50 pointer-events-none'}`}>
        <h3 className="text-lg font-semibold mb-3 text-white">Marca d'água</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="watermark-toggle" className="text-sm font-medium text-gray-300 select-none">Mostrar marca d'água</label>
            <label htmlFor="watermark-toggle" className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" id="watermark-toggle" className="sr-only peer"
                checked={watermark.visible}
                onChange={(e) => onWatermarkChange('visible', e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-indigo-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
          <div className={`space-y-4 ${!watermark.visible ? 'opacity-50 pointer-events-none' : 'transition-opacity'}`}>
            <Slider
              label="Tamanho"
              min={1} max={100} value={watermark.size} unit="%"
              onChange={(e) => onWatermarkChange('size', Number(e.target.value))}
              onDoubleClick={() => onWatermarkChange('size', 20)}
            />
            <Slider
              label="Opacidade"
              min={0} max={100} value={Math.round(watermark.opacity * 100)} unit="%"
              onChange={(e) => onWatermarkChange('opacity', Number(e.target.value) / 100)}
              onDoubleClick={() => onWatermarkChange('opacity', 0.7)}
            />
          </div>
        </div>
      </div>

      {/* AI Edit */}
      <div className={`pt-4 border-t border-gray-700 ${!imageLoaded && 'opacity-50 pointer-events-none'}`}>
        <h3 className="text-lg font-semibold mb-3 text-white">Edição com IA</h3>
        <div className="space-y-3">
          <textarea
            value={aiPrompt}
            onChange={(e) => onAiPromptChange(e.target.value)}
            placeholder="Ex: adicione um visual vintage, torne o céu mais dramático..."
            className="w-full h-24 bg-gray-900 border border-gray-700 rounded-md p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            disabled={!imageLoaded || isAiLoading}
          />
          <div className="grid grid-cols-2 gap-2">
            <button 
                onClick={onGeneratePrompt}
                disabled={!imageLoaded || isAiLoading}
                className="col-span-2 flex items-center justify-center gap-2 w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-md transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon name="lightbulb" className="w-5 h-5" />
                <span>Gerador de Prompt</span>
            </button>
            <button
                onClick={onAiUpscale}
                disabled={!imageLoaded || isAiLoading}
                className="col-span-2 flex items-center justify-center gap-2 w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAiLoading && aiAction === 'upscale' ? <Icon name="loading" className="w-5 h-5" /> : <Icon name="upscale" className="w-5 h-5" />}
                <span>{isAiLoading && aiAction === 'upscale' ? 'Ampliando...' : "Upscale com IA"}</span>
            </button>
            <button
                onClick={onAiRealism}
                disabled={!imageLoaded || isAiLoading}
                className="col-span-2 flex items-center justify-center gap-2 w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAiLoading && aiAction === 'realism' ? <Icon name="loading" className="w-5 h-5" /> : <Icon name="camera" className="w-5 h-5" />}
                <span>{isAiLoading && aiAction === 'realism' ? 'Transformando...' : "Foto Realista"}</span>
            </button>
            <button
                onClick={onAiBobbieGoods}
                disabled={!imageLoaded || isAiLoading}
                className="col-span-2 flex items-center justify-center gap-2 w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAiLoading && aiAction === 'bobbie' ? <Icon name="loading" className="w-5 h-5" /> : <Icon name="pencil" className="w-5 h-5" />}
                <span>{isAiLoading && aiAction === 'bobbie' ? 'Criando...' : "Bobbie Goods"}</span>
            </button>
            <button onClick={onAiColorize} disabled={!imageLoaded || isAiLoading} className="flex items-center justify-center gap-2 w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {isAiLoading && aiAction === 'colorize' ? <Icon name="loading" className="w-5 h-5" /> : <Icon name="palette" className="w-5 h-5" />}
                <span>{isAiLoading && aiAction === 'colorize' ? 'Colorindo...' : 'Colorir'}</span>
            </button>
            <button onClick={onAiEdit} disabled={!imageLoaded || isAiLoading || !aiPrompt} className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {isAiLoading && aiAction === 'edit' ? <Icon name="loading" className="w-5 h-5" /> : <Icon name="sparkles" className="w-5 h-5" />}
              <span>{isAiLoading && aiAction === 'edit' ? 'Aplicando...' : 'Aplicar'}</span>
            </button>
          </div>
           {isAiLoading && aiAction === 'erase' && (
             <div className="col-span-2 flex items-center justify-center gap-2 text-white font-bold py-2 px-4 rounded-md bg-indigo-600/50">
                <Icon name="loading" className="w-5 h-5" />
                <span>Removendo...</span>
            </div>
           )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
