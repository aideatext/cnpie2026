import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck,
  ChevronDown, BookOpen, ExternalLink, Clock, AlertCircle
} from 'lucide-react';

import { StudentSession } from './types.ts';
import { createNewSession, getSessions } from './services/storageService.ts';
import { DEFAULT_LOGO } from './assets/logo.ts';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

/**
 * v3.0.2 - ESTADO: MANTENIMIENTO POST-CONCURSO (FINAL) - BACKUP
 */

const trackEvent = (name: string, params: object = {}) => {
    if (window.gtag) {
        window.gtag('event', name, {
            ...params,
            send_to: 'G-FXML11V8N2',
            debug_mode: true 
        });
    }
};

const InstitutionalBanner: React.FC = () => {
    return (
        <div className="relative w-full aspect-[16/9] bg-white border border-slate-100 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col items-center justify-center p-12">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="graph-grid" width="100" height="100" patternUnits="userSpaceOnUse">
                            <circle cx="50" cy="50" r="2" fill="currentColor" />
                            <line x1="50" y1="50" x2="150" y2="150" stroke="currentColor" strokeWidth="0.5" />
                            <line x1="50" y1="50" x2="-50" y2="150" stroke="currentColor" strokeWidth="0.5" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#graph-grid)" />
                </svg>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-16 w-full max-w-5xl">
                <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-24 w-full">
                    <img 
                        src={DEFAULT_LOGO} 
                        alt="AIdeaText Logo" 
                        className="h-28 w-auto object-contain drop-shadow-md"
                    />
                    <div className="h-20 w-px bg-slate-200 hidden md:block"></div>
                    <div className="flex items-center gap-6 bg-white p-4 rounded-2xl border border-slate-50 shadow-sm">
                        <img 
                            src="https://huggingface.co/spaces/AIdeaText/v5Prod/resolve/main/assets/img/nvidia_inception.png" 
                            alt="NVIDIA Inception Program" 
                            className="h-20 w-auto object-contain"
                        />
                    </div>
                </div>

                <div className="text-center space-y-4">
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 leading-none">
                        Modeling How People Think
                    </h2>
                    <p className="text-2xl md:text-4xl font-bold text-[#0071bc] tracking-tight opacity-90">
                        Not Just What They Produce
                    </p>
                    
                    <div className="pt-10 flex flex-col items-center gap-4">
                        <div className="h-px w-32 bg-slate-200"></div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">
                            GPU-Accelerated Semantic Reasoning for Education
                        </p>
                        <p className="text-[11px] font-bold text-slate-600">
                            Manuel Vargas Alegría
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="absolute bottom-6 left-0 right-0 flex justify-center opacity-30">
                <p className="text-[8px] font-medium text-slate-400 uppercase tracking-widest px-12 text-center leading-relaxed">
                    © 2025 NVIDIA, the NVIDIA logo, and are trademarks and/or registered trademarks of NVIDIA Corporation.
                </p>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    const [session, setSession] = useState<StudentSession | null>(null);

    useEffect(() => {
        const sessions = getSessions();
        if (sessions.length > 0) {
            setSession(sessions[sessions.length - 1]);
        } else {
            setSession(createNewSession());
        }
    }, []);

    if (!session) return null;

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
            <header className="sticky top-0 z-40 bg-white border-b-4 border-slate-200 px-6 py-5 shadow-xl">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-6 w-full md:w-auto">
                        <div className="relative">
                            <img 
                                src={DEFAULT_LOGO} 
                                alt="AIdeaText Logo" 
                                className="h-20 w-auto object-contain grayscale opacity-40"
                            />
                            <span className="absolute -top-2 -right-8 bg-slate-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full">
                                V3.0.2
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-black tracking-tighter text-slate-400 uppercase">AIdeaText</h1>
                            <p className="text-[10px] font-black text-rose-600 uppercase">
                                CONCURSO FINALIZADO
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-[1600px] mx-auto px-4 py-8">
                <InstitutionalBanner />
            </main>
        </div>
    );
};

export default App;
