// src/components/PixelVisualizer.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { Microscope } from "lucide-react";

interface PixelVisualizerProps {
  imageData: ImageData | null;
  encodedImageData: ImageData | null;
  width: number;
  height: number;
}

const ZOOM_SIZE = 8; // píxeles a mostrar en cada dirección
const PIXEL_SIZE = 28; // tamaño visual de cada píxel en px

export default function PixelVisualizer({
  imageData,
  encodedImageData,
  width,
  height,
}: PixelVisualizerProps) {
  const [mousePos, setMousePos] = useState({ x: Math.floor(width / 2), y: Math.floor(height / 2) });
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!previewCanvasRef.current || !imageData) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext("2d")!;
    ctx.putImageData(imageData, 0, 0);
  }, [imageData]);

  const getPixels = (data: ImageData | null, cx: number, cy: number) => {
    if (!data) return [];
    const pixels = [];
    for (let dy = -ZOOM_SIZE; dy <= ZOOM_SIZE; dy++) {
      for (let dx = -ZOOM_SIZE; dx <= ZOOM_SIZE; dx++) {
        const px = Math.max(0, Math.min(data.width - 1, cx + dx));
        const py = Math.max(0, Math.min(data.height - 1, cy + dy));
        const idx = (py * data.width + px) * 4;
        pixels.push({
          r: data.data[idx],
          g: data.data[idx + 1],
          b: data.data[idx + 2],
          // LSB de cada canal
          rLSB: data.data[idx] & 1,
          gLSB: data.data[idx + 1] & 1,
          bLSB: data.data[idx + 2] & 1,
        });
      }
    }
    return pixels;
  };

  const originalPixels = getPixels(imageData, mousePos.x, mousePos.y);
  const encodedPixels = getPixels(encodedImageData, mousePos.x, mousePos.y);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!previewCanvasRef.current || !imageData) return;
    const rect = previewCanvasRef.current.getBoundingClientRect();
    const scaleX = imageData.width / rect.width;
    const scaleY = imageData.height / rect.height;
    setMousePos({
      x: Math.floor((e.clientX - rect.left) * scaleX),
      y: Math.floor((e.clientY - rect.top) * scaleY),
    });
  };

  const gridSize = ZOOM_SIZE * 2 + 1;

  if (!imageData) return null;

  return (
    <div className="space-y-6 p-6 bg-slate-900/40 border border-slate-700/50 rounded-2xl">
      <div className="flex items-center gap-2">
        <Microscope className="w-4 h-4 text-yellow-400" />
        <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
          Pixel Inspector — Haz click en la imagen para inspeccionar
        </span>
      </div>

      {/* Preview clickeable */}
      <div className="space-y-1">
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">
          Click para seleccionar zona
        </p>
        <canvas
          ref={previewCanvasRef}
          width={width}
          height={height}
          onClick={handleCanvasClick}
          className="w-full max-h-40 object-contain rounded-xl border border-slate-700 cursor-crosshair"
        />
        <p className="text-[10px] text-slate-600 font-mono">
          Posición: ({mousePos.x}, {mousePos.y})
        </p>
      </div>

      {/* Grid comparador */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Original */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Original — LSBs
          </p>
          <div
            className="grid gap-0.5 mx-auto"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, ${PIXEL_SIZE}px)`,
              width: `${gridSize * (PIXEL_SIZE + 2)}px`,
            }}
          >
            {originalPixels.map((px, i) => (
              <div
                key={i}
                className="relative rounded-sm flex items-end justify-end"
                style={{
                  width: PIXEL_SIZE,
                  height: PIXEL_SIZE,
                  backgroundColor: `rgb(${px.r},${px.g},${px.b})`,
                }}
              >
                <span className="text-[6px] font-mono leading-none p-0.5 bg-black/40 text-white rounded-sm">
                  {px.rLSB}{px.gLSB}{px.bLSB}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Encoded */}
        {encodedImageData && (
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-green-400 uppercase tracking-widest">
              Con mensaje oculto — LSBs modificados
            </p>
            <div
              className="grid gap-0.5 mx-auto"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, ${PIXEL_SIZE}px)`,
                width: `${gridSize * (PIXEL_SIZE + 2)}px`,
              }}
            >
              {encodedPixels.map((px, i) => {
                const orig = originalPixels[i];
                const changed =
                  orig &&
                  (px.rLSB !== orig.rLSB ||
                    px.gLSB !== orig.gLSB ||
                    px.bLSB !== orig.bLSB);
                return (
                  <div
                    key={i}
                    className={`relative rounded-sm flex items-end justify-end ${
                      changed ? "ring-1 ring-green-400/60" : ""
                    }`}
                    style={{
                      width: PIXEL_SIZE,
                      height: PIXEL_SIZE,
                      backgroundColor: `rgb(${px.r},${px.g},${px.b})`,
                    }}
                  >
                    <span
                      className={`text-[6px] font-mono leading-none p-0.5 rounded-sm ${
                        changed
                          ? "bg-green-500/60 text-white"
                          : "bg-black/40 text-white"
                      }`}
                    >
                      {px.rLSB}{px.gLSB}{px.bLSB}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Leyenda */}
      <div className="flex items-center gap-4 text-[10px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm ring-1 ring-green-400/60 bg-slate-700" />
          <span>LSB modificado</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-slate-700" />
          <span>LSB sin cambios</span>
        </div>
        <span className="ml-auto font-mono">RGB LSB = {"{r}{g}{b}"}</span>
      </div>
    </div>
  );
}