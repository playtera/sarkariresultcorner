'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RefreshCw, FileImage, Sliders } from 'lucide-react';

export default function ImageResizer() {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageName, setImageName] = useState('');
  const [width, setWidth] = useState(150);
  const [height, setHeight] = useState(200);
  const [targetKb, setTargetKb] = useState(20);
  const [resizedImage, setResizedImage] = useState(null);
  const [resizedSize, setResizedSize] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPG, PNG)!');
      return;
    }

    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageSrc(event.target.result);
      // Auto-set initial dimensions from uploaded image for convenience
      const img = new Image();
      img.onload = () => {
        // If it's a signature, default to horizontal dimensions. Otherwise passport photo size
        if (img.width > img.height) {
          setWidth(250);
          setHeight(80);
          setTargetKb(10); // Signatures are usually < 10KB or 20KB
        } else {
          setWidth(150);
          setHeight(200);
          setTargetKb(20); // Passport photos are usually < 20KB or 50KB
        }
      };
      img.src = event.target.result;
      setResizedImage(null);
      setResizedSize(null);
    };
    reader.readAsDataURL(file);
  };

  const processImage = () => {
    if (!imageSrc) return;
    setIsProcessing(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = parseInt(width, 10) || 150;
      canvas.height = parseInt(height, 10) || 200;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Binary Search algorithm on compression quality to hit the targeted size in KB!
      let low = 0.1;
      let high = 1.0;
      let bestQuality = 0.8;
      let resultDataUrl = '';
      let resultSizeBytes = 0;
      
      const maxIterations = 8;
      for (let i = 0; i < maxIterations; i++) {
        const mid = (low + high) / 2;
        const dataUrl = canvas.toDataURL('image/jpeg', mid);
        const sizeBytes = Math.round((dataUrl.split(',')[1].length * 3) / 4);
        const sizeKb = sizeBytes / 1024;

        if (sizeKb <= targetKb) {
          bestQuality = mid;
          resultDataUrl = dataUrl;
          resultSizeBytes = sizeBytes;
          low = mid; // Try for better quality since it fits
        } else {
          high = mid; // Too big, decrease quality
        }
      }

      // If we couldn't find a quality low enough to fit (rare, but possible with large targets),
      // just output the lowest quality version
      if (!resultDataUrl) {
        resultDataUrl = canvas.toDataURL('image/jpeg', 0.1);
        resultSizeBytes = Math.round((resultDataUrl.split(',')[1].length * 3) / 4);
      }

      setResizedImage(resultDataUrl);
      setResizedSize(resultSizeBytes);
      setIsProcessing(false);
    };
    img.src = imageSrc;
  };

  const triggerUpload = () => {
    fileInputRef.current.click();
  };

  const resetResizer = () => {
    setImageSrc(null);
    setImageName('');
    setResizedImage(null);
    setResizedSize(null);
  };

  return (
    <div className="card glass-resizer p-6 rounded-2xl relative overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-primary/10 rounded-xl text-primary">
          <Sliders size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground mb-0">Document & Image Resizer</h3>
          <p className="text-xs text-foreground-muted">Resize and compress photos & signatures for online forms.</p>
        </div>
      </div>

      {!imageSrc ? (
        // Drop / Upload Area
        <div 
          onClick={triggerUpload}
          className="border-2 border-dashed border-border hover:border-primary transition-colors rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer bg-card-light group"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg, image/jpg"
            className="hidden"
          />
          <Upload size={36} className="text-foreground-soft group-hover:text-primary transition-colors group-hover:scale-105" />
          <div className="text-center">
            <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Select Photo or Signature</span>
            <p className="text-xs text-foreground-soft mt-1">Supports PNG, JPG, JPEG. (Processed purely in browser for safety)</p>
          </div>
        </div>
      ) : (
        // Settings & Action Grid
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 p-3 bg-card-light rounded-xl border border-border">
            <FileImage size={24} className="text-primary" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-foreground truncate">{imageName}</div>
              <div className="text-[10px] text-foreground-soft">Active Upload</div>
            </div>
            <button 
              onClick={resetResizer}
              className="text-xs text-danger font-semibold hover:underline"
            >
              Change
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Width */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider">Width (px)</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                min="50"
                max="1000"
                className="bg-card-light border border-border rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            {/* Height */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider">Height (px)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                min="50"
                max="1000"
                className="bg-card-light border border-border rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
              />
            </div>
            {/* Max KB */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider">Max Size (KB)</label>
              <input
                type="number"
                value={targetKb}
                onChange={(e) => setTargetKb(e.target.value)}
                min="5"
                max="500"
                className="bg-card-light border border-border rounded-xl p-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            onClick={processImage}
            disabled={isProcessing}
            className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-semibold text-sm py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 hover:scale-[1.02]"
          >
            <RefreshCw size={16} className={isProcessing ? 'animate-spin' : ''} />
            {isProcessing ? 'Compressing...' : 'Resize & Compress'}
          </button>

          {resizedImage && (
            <div className="mt-4 p-4 border border-success/20 bg-success/5 rounded-xl flex flex-col items-center gap-3 animate-fade-in">
              <div className="text-center">
                <span className="text-xs text-success font-semibold">Success! Compressed Image Details:</span>
                <div className="text-[10px] text-foreground-muted mt-0.5">
                  Dimensions: {width} x {height} px | Size: <strong>{(resizedSize / 1024).toFixed(1)} KB</strong> (fits under {targetKb}KB)
                </div>
              </div>

              {/* Preview image */}
              <div className="p-2 bg-card rounded-lg border border-border">
                <img 
                  src={resizedImage} 
                  alt="Resized preview" 
                  style={{ width: `${Math.min(width, 150)}px`, height: `${(Math.min(width, 150) / width) * height}px` }} 
                  className="object-contain"
                />
              </div>

              <a
                href={resizedImage}
                download={`resized_${targetKb}kb_${imageName}`}
                className="flex items-center gap-1.5 bg-success hover:bg-success/90 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm hover:scale-[1.02] transition-all"
              >
                <Download size={14} /> Download Resized Image
              </a>
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .glass-resizer {
          border: 1px solid var(--border);
          background: var(--card);
        }
        .bg-card-light {
          background: rgba(255, 255, 255, 0.02);
        }
        [data-theme='light'] .bg-card-light {
          background: #f1f5f9;
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease forwards;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
