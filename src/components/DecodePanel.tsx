"use client";
import { useState } from "react";
import { Unlock, ImageIcon, AlertCircle, Eye, EyeOff } from "lucide-react";
import { decodeMessage, loadImageData, xorDecrypt } from "@/lib/steganography";

export default function DecodePanel() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [decodedMessage, setDecodedMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes("png")) {
      setErrorMsg("Solo se aceptan imagenes PNG. Una imagen JPEG no puede contener mensajes ocultos con este metodo.");
      setStatus("error");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setDecodedMessage(null);
    setStatus("idle");
    setErrorMsg("");
  };

  const handleDecode = async () => {
    if (!image) return;
    if (!password.trim()) {
      setErrorMsg("Introduce la contraseña para descifrar el mensaje.");
      setStatus("error");
      return;
    }

    setStatus("processing");
    setErrorMsg("");
    setDecodedMessage(null);

    try {
      const { imageData } = await loadImageData(image);
      const rawMessage = decodeMessage(imageData);

      if (!rawMessage || rawMessage.length === 0) {
        setErrorMsg("No se encontro ningun mensaje oculto en esta imagen. Asegurate de que fue procesada con StegoLab.");
        setStatus("error");
        return;
      }

      // Descifrar con la contraseña
      const decrypted = xorDecrypt(rawMessage, password);

      // Comprobar si el resultado parece texto legible
      const isPrintable = [...decrypted].every(
        (c) => c.charCodeAt(0) >= 32 && c.charCodeAt(0) <= 126
      );

      if (!isPrintable) {
        setErrorMsg("Contraseña incorrecta. El mensaje descifrado no es legible — verifica la clave con el emisor.");
        setStatus("error");
        return;
      }

      setDecodedMessage(decrypted);
      setStatus("success");

    } catch (err: any) {
      setErrorMsg(err.message);
      setStatus("error");
    }
  };

  return (
    <div className="space-y-6">

      {/* Upload zona */}
      <div>
        <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-2xl cursor-pointer bg-slate-900/50 transition-all ${
          image ? "border-purple-500/40" : "border-slate-700 hover:border-purple-500/50 hover:bg-slate-800/50"
        }`}>
          {preview ? (
            <div className="relative w-full h-full">
              <img src={preview} alt="preview" className="w-full h-full object-contain rounded-2xl p-2" />
              <div className="absolute top-2 right-2 bg-purple-500/20 border border-purple-500/40 rounded-lg px-2 py-1 text-xs text-purple-400 font-mono">
                {image?.name}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-500">
              <ImageIcon className="w-8 h-8" />
              <span className="text-sm font-medium text-slate-300">Sube una imagen PNG con mensaje oculto</span>
              <span className="text-xs text-slate-500 uppercase tracking-widest">Solo formato PNG</span>
            </div>
          )}
          <input type="file" accept=".png,image/png" className="hidden" onChange={handleImageUpload} />
        </label>
      </div>

      {/* Contraseña */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-300 uppercase tracking-widest">
          Contraseña de descifrado
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Introduce la contraseña que te compartió el emisor..."
            className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 pr-12 text-sm text-slate-200 placeholder-slate-600 focus:border-purple-500/50 outline-none font-mono transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Error */}
      {status === "error" && (
        <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{errorMsg}</p>
        </div>
      )}

      {/* Mensaje descifrado */}
      {status === "success" && decodedMessage && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Unlock className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-bold text-purple-400 uppercase tracking-widest">
              Mensaje descifrado
            </span>
          </div>
          <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
            <p className="text-sm text-slate-200 font-mono leading-relaxed whitespace-pre-wrap">
              {decodedMessage}
            </p>
          </div>
          <p className="text-xs text-slate-600 font-mono">
            {decodedMessage.length} caracteres extraidos y descifrados · LSB + XOR
          </p>
        </div>
      )}

      {/* Boton decode */}
      <button
        onClick={handleDecode}
        disabled={!image || status === "processing"}
        className="w-full flex items-center justify-center gap-2 py-3 bg-purple-600/20 border border-purple-500/40 text-purple-400 rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-purple-600/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Unlock className="w-4 h-4" />
        {status === "processing" ? "Descifrando..." : "Descifrar y extraer mensaje"}
      </button>

      {/* Aviso educativo */}
      <div className="p-4 bg-slate-900/60 border border-slate-700/50 rounded-xl">
        <p className="text-xs text-slate-400 leading-relaxed">
          <span className="text-slate-300 font-bold">Seguridad en dos capas:</span>
          <br />
          <span className="text-purple-400">Capa 1</span> — Esteganografía LSB: extrae los bits ocultos de los pixeles
          <br />
          <span className="text-purple-400">Capa 2</span> — Cifrado XOR: descifra el contenido con tu contraseña
        </p>
      </div>
    </div>
  );
}