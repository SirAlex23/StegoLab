"use client";
import { useState, useRef } from "react";
import { Lock, Download, AlertCircle, CheckCircle2, ImageIcon, Eye, EyeOff } from "lucide-react";
import { encodeMessage, loadImageData, downloadEncodedImage, getMaxMessageLength, xorEncrypt } from "@/lib/steganography";

export default function EncodePanel() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [maxChars, setMaxChars] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [wasConverted, setWasConverted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const convertToPngIfNeeded = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      if (file.type === "image/png") {
        resolve(file);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (blob) {
            const pngFile = new File(
              [blob],
              file.name.replace(/\.[^/.]+$/, "") + ".png",
              { type: "image/png" }
            );
            resolve(pngFile);
          } else {
            resolve(file);
          }
        }, "image/png");
      };
      img.src = url;
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Solo se aceptan archivos de imagen.");
      setStatus("error");
      return;
    }

    setStatus("idle");
    setErrorMsg("");
    setWasConverted(false);

    const wasJpg = file.type !== "image/png";
    const processedFile = await convertToPngIfNeeded(file);

    setImage(processedFile);
    setPreview(URL.createObjectURL(processedFile));
    setWasConverted(wasJpg);

    const { imageData } = await loadImageData(processedFile);
    setMaxChars(getMaxMessageLength(imageData));
  };

  const handleEncode = async () => {
    if (!image || !message.trim()) return;
    if (!password.trim()) {
      setErrorMsg("La contraseña es obligatoria para proteger el mensaje.");
      setStatus("error");
      return;
    }
    if (password.length < 4) {
      setErrorMsg("La contraseña debe tener al menos 4 caracteres.");
      setStatus("error");
      return;
    }

    setStatus("processing");
    setErrorMsg("");

    try {
      const { imageData, canvas } = await loadImageData(image);

      // Cifrar el mensaje con XOR antes de ocultarlo
      const encryptedMessage = xorEncrypt(message, password);

      const encodedData = encodeMessage(imageData, encryptedMessage);

      canvas.width = encodedData.width;
      canvas.height = encodedData.height;
      const ctx = canvas.getContext("2d")!;
      ctx.putImageData(encodedData, 0, 0);

      canvasRef.current = canvas;
      setStatus("success");

    } catch (err: any) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current || !image) return;
    downloadEncodedImage(canvasRef.current, image.name);
  };

  const charsUsed = message.length;
  const charsPercent = maxChars ? Math.min((charsUsed / maxChars) * 100, 100) : 0;

  return (
    <div className="space-y-6">

      {/* Upload zona */}
      <div>
        <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-2xl cursor-pointer bg-slate-900/50 transition-all ${
          image ? "border-green-500/40" : "border-slate-700 hover:border-green-500/50 hover:bg-slate-800/50"
        }`}>
          {preview ? (
            <div className="relative w-full h-full">
              <img src={preview} alt="preview" className="w-full h-full object-contain rounded-2xl p-2" />
              <div className="absolute top-2 right-2 bg-green-500/20 border border-green-500/40 rounded-lg px-2 py-1 text-xs text-green-400 font-mono">
                {image?.name}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-500">
              <ImageIcon className="w-8 h-8" />
              <span className="text-sm font-medium text-slate-300">Sube una imagen</span>
              <span className="text-xs text-slate-500 uppercase tracking-widest">PNG, JPG, WEBP — se convierte a PNG automaticamente</span>
            </div>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </label>

        {wasConverted && (
          <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-xl">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
            <p className="text-xs text-blue-300">Imagen convertida a PNG automaticamente para preservar los pixeles exactos.</p>
          </div>
        )}
      </div>

      {/* Mensaje secreto */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-300 uppercase tracking-widest">
            Mensaje secreto
          </label>
          {maxChars && (
            <span className={`text-xs font-mono ${charsPercent > 80 ? "text-red-400" : "text-slate-400"}`}>
              {charsUsed} / {maxChars} chars
            </span>
          )}
        </div>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Escribe el mensaje que quieres ocultar en la imagen..."
          rows={4}
          className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 placeholder-slate-600 focus:border-green-500/50 outline-none resize-none font-mono transition-all"
        />
        {maxChars && (
          <div className="w-full bg-slate-800 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all duration-300 ${
                charsPercent > 80 ? "bg-red-500" : charsPercent > 50 ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${charsPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Contraseña */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-300 uppercase tracking-widest">
          Contraseña de cifrado
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 4 caracteres — compartela con el destinatario"
            className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 pr-12 text-sm text-slate-200 placeholder-slate-600 focus:border-green-500/50 outline-none font-mono transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <div className="flex items-start gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-300">
            El destinatario necesitará esta misma contraseña para descifrar el mensaje. Compártela por un canal seguro separado.
          </p>
        </div>
      </div>

      {/* Error */}
      {status === "error" && (
        <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{errorMsg}</p>
        </div>
      )}

      {/* Success */}
      {status === "success" && (
        <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
          <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
          <p className="text-sm text-green-300">
            Mensaje cifrado y oculto correctamente. Descarga la imagen y enviala por email o Drive —{" "}
            <span className="font-bold">nunca por WhatsApp</span>.
          </p>
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-3">
        <button
          onClick={handleEncode}
          disabled={!image || !message.trim() || status === "processing"}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-600/20 border border-green-500/40 text-green-400 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-green-600/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Lock className="w-4 h-4" />
          {status === "processing" ? "Procesando..." : "Cifrar y ocultar"}
        </button>

        {status === "success" && (
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600/20 border border-blue-500/40 text-blue-400 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-blue-600/30 transition-all"
          >
            <Download className="w-4 h-4" />
            Descargar PNG
          </button>
        )}
      </div>

      {/* Aviso educativo */}
      <div className="p-4 bg-slate-900/60 border border-slate-700/50 rounded-xl">
        <p className="text-xs text-slate-400 leading-relaxed">
          <span className="text-slate-300 font-bold">Doble capa de seguridad:</span>
          <br />
          <span className="text-green-400">Capa 1</span> — Esteganografia LSB: el mensaje es invisible en la imagen
          <br />
          <span className="text-green-400">Capa 2</span> — Cifrado XOR: aunque detecten el mensaje, no pueden leerlo sin la clave
        </p>
      </div>
    </div>
  );
}