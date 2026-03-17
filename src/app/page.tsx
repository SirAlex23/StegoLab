"use client";
import { useState } from "react";
import { Shield, Lock, Unlock, Github, FlaskConical } from "lucide-react";
import EncodePanel from "@/components/EncodePanel";
import DecodePanel from "@/components/DecodePanel";

type Tab = "encode" | "decode";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("encode");

  return (
    <main className="min-h-screen bg-black text-slate-200 overflow-x-hidden">

      <div
        className="fixed inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-green-500/10 blur-[120px] rounded-full z-0 pointer-events-none" />

      <header className="relative z-10 border-b border-slate-800/60 backdrop-blur-md bg-black/40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-green-500/20 border border-green-500/30 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-white">
                Stego<span className="text-green-400">Lab</span>
              </h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest">LSB Steganography Tool</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400 font-bold uppercase tracking-widest">Operativo</span>
            </div>
            <a href="https://github.com/SirAlex23" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border border-slate-700 hover:border-slate-500 transition-all">
              <Github className="w-5 h-5 text-slate-400" />
            </a>
            <a href="https://www.linkedin.com/in/alejandro-crespo-574958388" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg border border-slate-700 hover:border-slate-500 transition-all">
  <svg className="w-5 h-5 text-slate-400" fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
</a>
          </div>
        </div>
      </header>

      <section className="relative z-10 py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-700 text-slate-300 text-xs font-bold tracking-widest uppercase">
            <Shield className="w-4 h-4" />
            Laboratorio de Esteganografía - Técnica LSB
          </div>

          <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white leading-tight">
            Oculta mensajes
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
              dentro de imágenes
            </span>
          </h2>

          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
            StegoLab utiliza la técnica LSB (Least Significant Bit) para ocultar
            información secreta en los píxeles de una imagen sin alterar su
            apariencia visual. La misma técnica usada por actores maliciosos
            para exfiltrar datos sin ser detectados.
          </p>

          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-4">
            {[
              { label: "Técnica", value: "LSB" },
              { label: "Formato", value: "PNG" },
              { label: "Proceso", value: "Local" },
            ].map((stat) => (
              <div key={stat.label} className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl">
                <p className="text-2xl font-black text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2 mb-6 p-1 bg-slate-900/60 border border-slate-800 rounded-2xl">
            <button
              onClick={() => setActiveTab("encode")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-all ${activeTab === "encode" ? "bg-green-600/20 border border-green-500/40 text-green-400" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Lock className="w-4 h-4" />
              Ocultar mensaje
            </button>
            <button
              onClick={() => setActiveTab("decode")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-all ${activeTab === "decode" ? "bg-purple-600/20 border border-purple-500/40 text-purple-400" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Unlock className="w-4 h-4" />
              Extraer mensaje
            </button>
          </div>

          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl">
            {activeTab === "encode" ? <EncodePanel /> : <DecodePanel />}
          </div>
        </div>
      </section>

      <section className="relative z-10 pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 space-y-8">
            <h3 className="text-lg font-black text-white uppercase tracking-widest">
              ¿Cómo funciona la técnica LSB?
            </h3>

            <div className="space-y-6">
              {[
                {
                  step: "01",
                  title: "Cada pixel tiene 3 canales",
                  desc: "Una imagen PNG almacena cada pixel con 3 valores: Rojo, Verde y Azul (RGB). Cada valor va de 0 a 255, representado en 8 bits.",
                  color: "text-green-400",
                },
                {
                  step: "02",
                  title: "El bit menos significativo",
                  desc: "El último bit de cada canal (LSB) apenas afecta al color. Cambiar 254 por 255 es imperceptible al ojo humano, solo varía 1 en 255.",
                  color: "text-blue-400",
                },
                {
                  step: "03",
                  title: "El mensaje se codifica en los LSBs",
                  desc: "StegoLab convierte tu mensaje a binario y reemplaza el LSB de cada canal con los bits del mensaje. 3 bits por pixel, invisible visualmente.",
                  color: "text-purple-400",
                },
                {
                  step: "04",
                  title: "¿Por qué solo PNG?",
                  desc: "JPEG usa compresión con pérdida que altera los pixeles al guardar, destruyendo los LSBs modificados. PNG conserva los píxeles exactos.",
                  color: "text-yellow-400",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-5">
                  <span className={`text-sm font-black font-mono ${item.color} flex-shrink-0 mt-0.5`}>
                    {item.step}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white mb-2">{item.title}</p>
                    <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800">
              <p className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">
                Compatibilidad al enviar
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: "Email adjunto", ok: true },
                  { name: "Google Drive", ok: true },
                  { name: "Telegram (archivo)", ok: true },
                  { name: "WeTransfer", ok: true },
                  { name: "WhatsApp", ok: false },
                  { name: "Instagram", ok: false },
                  { name: "Twitter/X", ok: false },
                  { name: "Telegram (foto)", ok: false },
                ].map((item) => (
                  <div
                    key={item.name}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${item.ok ? "bg-green-500/10 border border-green-500/20 text-green-300" : "bg-red-500/10 border border-red-500/20 text-red-300"}`}
                  >
                    <span className="text-base">{item.ok ? "✓" : "✗"}</span>
                    {item.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-slate-800/60 py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500 uppercase tracking-widest">
            StegoLab - Proyecto educativo de ciberseguridad
          </p>
          <p className="text-sm text-slate-500 uppercase tracking-widest">
            By <a href="https://github.com/SirAlex23" className="text-slate-300 hover:text-white transition-colors">SirAlex23</a> · LSB Steganography · 2026
          </p>
        </div>
      </footer>

    </main>
  );
}