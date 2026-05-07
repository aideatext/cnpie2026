
import React from 'react';
import { Loader2, Upload, FileAudio } from 'lucide-react';

interface AudioRecorderProps {
  onMediaCaptured: (base64: string, mimeType: string) => void;
  isProcessing: boolean;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onMediaCaptured, isProcessing }) => {

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
            const result = reader.result as string;
            const base64Data = result.split(',')[1];
            onMediaCaptured(base64Data, file.type);
        };
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-12 bg-white rounded-[2.5rem] border-2 border-slate-100 border-dashed hover:border-[#0071bc] hover:bg-blue-50/30 transition-all group">
      <div className="flex flex-col items-center text-center max-w-sm">
        <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <FileAudio className="w-10 h-10 text-[#0071bc]" />
        </div>
        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-2">Cargar Presentación Técnica</h4>
        <p className="text-[11px] text-slate-400 font-medium leading-relaxed mb-8">
            Seleccione su archivo de audio (máx. 3 min) con la exposición de su proyecto. La IA verificará la coherencia entre su discurso y la postulación escrita.
        </p>

        <label className={`cursor-pointer flex items-center gap-3 px-10 py-4 bg-[#0071bc] text-white rounded-2xl hover:bg-[#005a96] transition-all shadow-xl shadow-blue-100 active:scale-95 ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
            <Upload className="w-5 h-5" />
            <span className="font-black uppercase tracking-widest text-[10px]">Seleccionar Archivo</span>
            <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {isProcessing && (
        <div className="flex items-center gap-3 text-[#0071bc] text-[10px] font-black uppercase tracking-widest mt-4 bg-white px-8 py-4 rounded-2xl border border-blue-100 shadow-sm animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Procesando archivo con Gemini IA...</span>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;
