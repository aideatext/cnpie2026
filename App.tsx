import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, Sparkles, Info,
  Mic2, FileText,
  ShieldCheck,
  CheckCircle2, HelpCircle,
  PlayCircle, ChevronDown, Layout, Scale, Send, AlertTriangle, ShieldAlert, BookOpen, ExternalLink
} from 'lucide-react';

import { StudentSession, ProjectCategory } from './types.ts';
import { analyzeProjectComprehensive, transcribeAudio, calculateAlignment } from './services/geminiService.ts';
import { createNewSession, saveSession, getSessions } from './services/storageService.ts';

import AudioRecorder from './components/AudioRecorder.tsx';
import AnalysisDashboard from './components/AnalysisDashboard.tsx';
import SocraticChat from './components/SocraticChat.tsx';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

// Helper para Google Analytics 4
const trackEvent = (name: string, params: object = {}) => {
    if (window.gtag) {
        window.gtag('event', name, {
            ...params,
            send_to: 'G-FXML11V8N2',
            debug_mode: true 
        });
        console.debug(`[GA4 Event] ${name}:`, params);
    } else {
        console.warn(`[GA4 Warning] Gtag no detectado para el evento: ${name}`);
    }
};

interface FieldConfig {
    id: string;
    label: string;
    limit: number;
    tip?: string;
}

interface SectionConfig {
    title: string;
    fields: FieldConfig[];
}

const CATEGORIES: { id: ProjectCategory, name: string }[] = [
    { id: '9.1', name: 'Proyecto Consolidado' },
    { id: '9.2', name: 'Proyecto en Proceso' },
    { id: '9.3', name: 'Proyecto Promisorio' },
    { id: '9.4', name: 'Investigación Acción' },
];

const FICHA_CONFIGS: Record<ProjectCategory, SectionConfig[]> = {
    '9.1': [
        { 
            title: "1. IDENTIFICACIÓN DEL PROBLEMA y DESCRIPCIÓN DE OBJETIVOS", 
            fields: [
                { id: "9.1-1.1", label: "1.1 Caracterización del Problema Central o Desafío (Causas, consecuencias y evidencias)", limit: 5000 },
                { id: "9.1-1.2", label: "1.2 Objetivos General y Específicos (Atributos SMART)", limit: 1500 }
            ]
        },
        { 
            title: "2. SOLUCIÓN INNOVADORA", 
            fields: [
                { id: "9.1-2.1", label: "2.1 Metodología o Estrategia Innovadora (Tratamiento y vínculo con objetivo)", limit: 3000 },
                { id: "9.1-2.2", label: "2.2 Procedimiento Metodológico (Herramientas, técnicas y video)", limit: 5000 }
            ]
        },
        { 
            title: "3. IMPACTO DE LA IMPLEMENTACIÓN", 
            fields: [
                { id: "9.1-3.1", label: "3.1 Sustento de Resultados con Evidencias (Vínculo con objetivos y competencias)", limit: 3500 },
                { id: "9.1-3.2", label: "3.2 Cambios o Efectos Logrados (Docente, gestión y comunidad)", limit: 3000 }
            ]
        },
        { 
            title: "4. SOSTENIBILIDAD", 
            fields: [
                { id: "9.1-4.1", label: "4.1 Estrategias de Continuidad y Cultura de Innovación (Desde inicio a la actualidad)", limit: 3000 },
                { id: "9.1-4.2", label: "4.2 Estrategias de Viabilidad y Permanencia (Orientadas a aprendizajes)", limit: 3000 },
                { id: "9.1-4.3", label: "4.3 Utilidad de Bienes y Servicios (Pertinencia para sostenibilidad)", limit: 5000 }
            ]
        }
    ],
    '9.2': [
        { 
            title: "1. IDENTIFICACIÓN DEL PROBLEMA y DESCRIPCIÓN DE OBJETIVOS", 
            fields: [
                { id: "9.2-1.1", label: "1.1 Caracterización del Problema Central o Desafío (Causas, consecuencias y evidencias)", limit: 5000 },
                { id: "9.2-1.2", label: "1.2 Objetivos General y Específicos (Atributos SMART)", limit: 1500 }
            ]
        },
        { 
            title: "2. SOLUCIÓN INNOVADORA", 
            fields: [
                { id: "9.2-2.1", label: "2.1 Metodología o Estrategia Innovadora (Vínculo con objetivo principal)", limit: 3500 },
                { id: "9.2-2.2", label: "2.2 Procedimiento Metodológico (Originalidad, técnicas y video)", limit: 5000 }
            ]
        },
        { 
            title: "3. PERTINENCIA", 
            fields: [
                { id: "9.2-3.1", label: "3.1 Respuesta a Intereses y Necesidades (CNEB, docente y gestión)", limit: 3000 },
                { id: "9.2-3.2", label: "3.2 Adaptación al Contexto (Cultural, social, lingüístico y equidad)", limit: 3000 }
            ]
        },
        { 
            title: "4. IMPACTO DE LA IMPLEMENTACIÓN", 
            fields: [
                { id: "9.2-4.1", label: "4.1 Sustento de Resultados con Evidencias (Vínculo con objetivo y competencias)", limit: 3500 },
                { id: "9.2-4.2", label: "4.2 Cambios o Efectos Logrados (Desde el inicio hasta la actualidad)", limit: 3000 }
            ]
        },
        { 
            title: "5. SOSTENIBILIDAD", 
            fields: [
                { id: "9.2-5.1", label: "5.1 Estrategias de Viabilidad y Permanencia", limit: 3000 },
                { id: "9.2-5.2", label: "5.2 Pertinencia de Bienes y Servicios (Matriz de utilidad)", limit: 5000 }
            ]
        }
    ],
    '9.3': [
        { 
            title: "1. IDENTIFICACIÓN DEL PROBLEMA Y DESCRIPCIÓN DE OBJETIVOS", 
            fields: [
                { id: "9.3-1.1", label: "1.1 Caracterización del Problema Central o Desafío (Causas y consecuencias)", limit: 3500 },
                { id: "9.3-1.2", label: "1.2 Objetivos General y Específicos (Atributos SMART)", limit: 1500 }
            ]
        },
        { 
            title: "2. SOLUCIÓN INNOVADORA", 
            fields: [
                { id: "9.3-2.1", label: "2.1 Metodología o Estrategia Innovadora (Vínculo con objetivo)", limit: 3500 },
                { id: "9.3-2.2", label: "2.2 Procedimiento Metodológico (Originalidad y técnicas)", limit: 5000 }
            ]
        },
        { 
            title: "3. PERTINENCIA", 
            fields: [
                { id: "9.3-3.1", label: "3.1 Respuesta a Intereses y Necesidades (Comunidad educativa)", limit: 3000 },
                { id: "9.3-3.2", label: "3.2 Adaptación al Contexto (Sociocultural y equidad)", limit: 3000 }
            ]
        },
        { 
            title: "4. PARTICIPACIÓN", 
            fields: [
                { id: "9.3-4.1", label: "Roles y Responsabilidades de Actores Clave (Vínculo con acciones)", limit: 3000 }
            ]
        },
        { 
            title: "5. REFLEXIÓN", 
            fields: [
                { id: "9.3-5.1", label: "5.1 Mecanismos de Reflexión y Toma de Decisiones (Mejora continua)", limit: 3000 }
            ]
        },
        { 
            title: "6. SOSTENIBILIDAD", 
            fields: [
                { id: "9.3-6.1", label: "6.1 Estrategias de Viabilidad y Permanencia", limit: 3000 },
                { id: "9.3-6.2", label: "6.2 Pertinencia de Bienes y Servicios (Detalle y utilidad)", limit: 3000 }
            ]
        }
    ],
    '9.4': [
        { 
            title: "1. FORMULACIÓN DEL PROBLEMA Y OBJETIVO DE LA INVESTIGACIÓN", 
            fields: [
                { id: "9.4-1.1", label: "1.1 Identificación del Problema (Causas, consecuencias y evidencias)", limit: 5000 },
                { id: "9.4-1.2", label: "1.2 Justificación de la Investigación (Necesidad, utilidad social y transformación)", limit: 3000 },
                { id: "9.4-1.3", label: "1.3 Preguntas de Investigación (Principal y específicas)", limit: 1500 },
                { id: "9.4-1.4", label: "1.4 Objetivos de la Investigación (General y específicos)", limit: 1500 }
            ]
        },
        { 
            title: "2. PARTICIPACIÓN DE LOS ACTORES EN LA COMUNIDAD EDUCATIVA", 
            fields: [
                { id: "9.4-2.1", label: "2.1 Roles del Equipo de Investigación (Metodología IAPE)", limit: 3000 }
            ]
        },
        { 
            title: "3. REFLEXIÓN DE LOS ACTORES EN LA COMUNIDAD EDUCATIVA", 
            fields: [
                { id: "9.4-3.1", label: "3.1 Estrategias de Participación y Reflexión Dialógica (Marco IAPE)", limit: 3000 }
            ]
        },
        { 
            title: "4. CONSISTENCIA DE LA INVESTIGACIÓN", 
            fields: [
                { id: "9.4-4.1", label: "4.1 Procedimiento Metodológico Cíclico (Marco IAPE)", limit: 6000 },
                { id: "9.4-4.2", label: "4.2 Técnicas e Instrumentos de Recolección (Análisis de datos)", limit: 5000 },
                { id: "9.4-4.3", label: "4.3 Plan de Acciones y Responsabilidades (Matriz de cronograma)", limit: 5000 },
                { id: "9.4-4.4", label: "4.4 Pertinencia de Bienes y Servicios (Sostenibilidad a largo plazo)", limit: 5000 }
            ]
        }
    ]
};

const App: React.FC = () => {
    const [session, setSession] = useState<StudentSession | null>(null);
    const [activeTab, setActiveTab] = useState<'form' | 'presentation' | 'analysis'>('form');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [categoryMismatch, setCategoryMismatch] = useState<{ suggested: string, reason: string } | null>(null);

    useEffect(() => {
        const sessions = getSessions();
        if (sessions.length > 0) {
            setSession(sessions[sessions.length - 1]);
        } else {
            setSession(createNewSession());
        }
        trackEvent('app_ready', { version: '2.2.4' });
    }, []);

    const handleFieldChange = (id: string, value: string) => {
        if (!session) return;
        const updatedSession = {
            ...session,
            form: { ...session.form, [id]: value }
        };
        setSession(updatedSession);
        saveSession(updatedSession);
    };

    const handleCategoryChange = (cat: ProjectCategory) => {
        if (!session) return;
        const updatedSession = { ...session, activeCategory: cat };
        setSession(updatedSession);
        saveSession(updatedSession);
        setCategoryMismatch(null);
        
        trackEvent('select_content', { 
            content_type: 'project_category',
            item_id: cat,
            item_name: CATEGORIES.find(c => c.id === cat)?.name 
        });
    };

    const handleAnalyze = async () => {
        if (!session) return;
        const totalLength = Object.values(session.form).join('').length;
        if (totalLength < 100) {
            alert("Información insuficiente para validar. Desarrolle más sus respuestas para un análisis preciso.");
            return;
        }

        setIsAnalyzing(true);
        setCategoryMismatch(null);
        
        trackEvent('search', { 
            search_term: 'comprehensive_analysis',
            category: session.activeCategory 
        });
        
        const categoryConfig = FICHA_CONFIGS[session.activeCategory] || [];
        const textToAnalyze = categoryConfig
            .flatMap(s => s.fields)
            .map(f => `${f.label}:\n${session.form[f.id] || '(Sin completar)'}`)
            .join('\n\n');

        const result = await analyzeProjectComprehensive(textToAnalyze, session.activeCategory);
        
        if (result) {
            if (!result.categoryValidation.isCorrectCategory) {
                setCategoryMismatch({
                    suggested: result.categoryValidation.suggestedCategory || "Otra categoría",
                    reason: result.categoryValidation.explanation
                });
                setActiveTab('analysis');
                
                trackEvent('exception', { 
                    description: 'category_mismatch',
                    fatal: false,
                    suggested: result.categoryValidation.suggestedCategory 
                });
            } else {
                const totalScore = result.rubric.reduce((acc: number, curr: any) => acc + curr.score, 0);
                const updatedSession: StudentSession = {
                    ...session,
                    writtenGraph: result.graph,
                    rubricScores: result.rubric,
                    totalScore,
                    alignmentFeedback: result.overallFeedback
                };
                setSession(updatedSession);
                saveSession(updatedSession);
                setActiveTab('analysis');
                
                trackEvent('view_search_results', { 
                    search_term: 'analysis_complete',
                    score: totalScore,
                    category: session.activeCategory
                });
            }
        } else {
             trackEvent('exception', { description: 'analysis_api_failure' });
        }
        setIsAnalyzing(false);
    };

    const handleMediaCaptured = async (base64: string, mimeType: string) => {
        if (!session) return;
        setIsTranscribing(true);
        
        trackEvent('share', { 
            method: 'audio_upload',
            content_type: mimeType 
        });

        const transcript = await transcribeAudio(base64, mimeType);
        if (transcript && !transcript.startsWith('Error')) {
            const alignment = await calculateAlignment(session.writtenGraph, transcript);
            const updatedSession: StudentSession = {
                ...session,
                oralTranscript: transcript,
                similarityScore: alignment.score,
                alignmentFeedback: alignment.feedback
            };
            setSession(updatedSession);
            saveSession(updatedSession);
            
            trackEvent('generate_lead', { 
                value: alignment.score,
                currency: 'PCT',
                transaction_id: session.id 
            });
        } else {
            trackEvent('exception', { description: 'transcription_failed' });
        }
        setIsTranscribing(false);
    };

    if (!session) return null;
    const sections = FICHA_CONFIGS[session.activeCategory] || [];

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
            <header className="sticky top-0 z-40 bg-white border-b-4 border-emerald-500 px-6 py-5 shadow-xl">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-6 w-full md:w-auto">
                        <div className="relative">
                            <img 
                                src="https://huggingface.co/spaces/AIdeaText/v5Prod/resolve/main/assets/img/AIdeaText_Logo_vectores.png" 
                                alt="AIdeaText Logo" 
                                className="h-20 w-auto object-contain shrink-0"
                            />
                            <span className="absolute -top-2 -right-8 bg-emerald-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full shadow-lg animate-pulse border-2 border-white">
                                V2.2.4
                            </span>
                        </div>
                        <div className="h-16 w-px bg-slate-200 hidden md:block shrink-0"></div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-black tracking-tighter text-[#0071bc] uppercase leading-tight">AIdeaText</h1>
                            <p className="text-[11px] font-bold text-slate-700 mt-1 max-w-2xl italic leading-relaxed">
                                "La verdadera transformación educativa ocurre cuando dejamos de calificar lo que producen los estudiantes y empezamos a evaluar cómo piensan."
                            </p>
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">
                                Módulo de Revisión Rápida para Proyectos de Innovación del CNPIE 2026 — FONDEP Perú
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-[1600px] mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <aside className="lg:col-span-3 sticky top-32 h-[calc(100vh-160px)]">
                        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
                            <SocraticChat 
                                contextText={Object.values(session.form).join(' ')}
                                history={session.chatHistory}
                                onUpdateHistory={(newHistory) => {
                                    const updated = { ...session, chatHistory: newHistory };
                                    setSession(updated);
                                    saveSession(updated);
                                }}
                            />
                        </div>
                    </aside>

                    <section className="lg:col-span-6 space-y-6">
                        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col gap-4">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2 flex items-center gap-2">
                                <Layout size={12} />
                                Categoría del Proyecto (Configuración v2.2.4)
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {CATEGORIES.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => handleCategoryChange(cat.id)}
                                        className={`px-4 py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${
                                            session.activeCategory === cat.id 
                                            ? 'bg-[#0071bc] text-white border-[#0071bc] shadow-lg shadow-blue-100' 
                                            : 'text-slate-400 border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex border-b border-slate-200 bg-white/50 backdrop-blur rounded-t-[2.5rem] px-4 pt-2 overflow-x-auto gap-2">
                            <button onClick={() => setActiveTab('form')} className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest border-b-4 transition-colors ${activeTab === 'form' ? 'border-[#0071bc] text-[#0071bc]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>FICHA TÉCNICA</button>
                            <button onClick={() => setActiveTab('presentation')} className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest border-b-4 transition-colors ${activeTab === 'presentation' ? 'border-[#0071bc] text-[#0071bc]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>SUSTENTACIÓN</button>
                            <button onClick={() => setActiveTab('analysis')} className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest border-b-4 transition-colors ${activeTab === 'analysis' ? 'border-[#0071bc] text-[#0071bc]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>VALIDACIÓN IA</button>
                        </div>

                        <div className="min-h-[600px] pb-12">
                            {activeTab === 'form' && (
                                <div className="space-y-8 animate-in fade-in duration-500">
                                    {sections.map((section, sIdx) => (
                                        <div key={sIdx} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                            <div className="bg-slate-50/50 px-8 py-5 border-b border-slate-100">
                                                <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-3">
                                                    <span className="w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[9px]">{sIdx + 1}</span>
                                                    {section.title}
                                                </h2>
                                            </div>
                                            <div className="p-8 space-y-12">
                                                {section.fields.map(field => (
                                                    <div key={field.id} className="space-y-4">
                                                        <label className="text-[11px] font-black text-slate-700 uppercase tracking-tight flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                            {field.label}
                                                        </label>
                                                        <textarea
                                                            value={session.form[field.id] || ''}
                                                            onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                                            placeholder={`Máx ${field.limit} caracteres...`}
                                                            className="w-full min-h-[180px] p-7 text-sm bg-slate-50/50 border-2 border-slate-100 rounded-[2rem] focus:bg-white focus:border-[#0071bc] outline-none transition-all resize-none shadow-inner"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                    <div className="flex justify-center pt-8">
                                        <button
                                            onClick={handleAnalyze}
                                            disabled={isAnalyzing}
                                            className="px-16 py-6 bg-[#0071bc] text-white rounded-full font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-3"
                                        >
                                            {isAnalyzing ? (
                                                <>
                                                    <Activity className="w-4 h-4 animate-spin" />
                                                    Validando Información...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4" />
                                                    Analizar con Gemini 3 IA
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'presentation' && (
                                <div className="space-y-6 animate-in slide-in-from-bottom-4">
                                    <AudioRecorder onMediaCaptured={handleMediaCaptured} isProcessing={isTranscribing} />
                                    {session.oralTranscript && (
                                        <div className="p-10 bg-white rounded-[3rem] border border-slate-200 shadow-sm italic text-sm text-slate-600 leading-relaxed">
                                            <span className="text-[#0071bc] font-black not-italic block mb-4 uppercase tracking-widest text-[9px]">Texto Transcrito:</span>
                                            "{session.oralTranscript}"
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'analysis' && (
                                <div className="animate-in fade-in duration-500">
                                    {categoryMismatch ? (
                                        <div className="bg-amber-50 border-2 border-amber-200 p-10 rounded-[2.5rem] flex flex-col items-center text-center gap-6 shadow-lg shadow-amber-50 animate-bounce-short">
                                            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center">
                                                <AlertTriangle size={40} className="text-amber-600" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-xl font-black text-amber-900 uppercase tracking-tighter">Inconsistencia Categórica Detectada</h3>
                                                <p className="text-sm text-amber-700 font-medium">La información parece no corresponder a un <strong>{CATEGORIES.find(c => c.id === session.activeCategory)?.name}</strong>.</p>
                                            </div>
                                            <div className="bg-white p-6 rounded-3xl border border-amber-100 text-left w-full shadow-inner">
                                                <p className="text-[11px] font-black text-amber-800 uppercase tracking-widest mb-2">Sugerencia del Evaluador IA:</p>
                                                <p className="text-xs text-slate-600 leading-relaxed font-bold italic">{categoryMismatch.reason}</p>
                                            </div>
                                            <button 
                                                onClick={() => {
                                                    setActiveTab('form');
                                                    trackEvent('click', { element_id: 'fix_category_button' });
                                                }}
                                                className="px-8 py-3 bg-amber-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-100"
                                            >
                                                Corregir Categoría o Contenido
                                            </button>
                                        </div>
                                    ) : (
                                        <AnalysisDashboard 
                                            writtenResult={session.writtenGraph}
                                            oralResult={null}
                                            rubricScores={session.rubricScores}
                                            totalScore={session.totalScore}
                                            similarityScore={session.similarityScore}
                                            feedback={session.alignmentFeedback}
                                        />
                                    )}
                                </div>
                            )}
                        </div>

                        <footer className="mt-24 border-t-2 border-slate-100 pt-16 pb-20 text-center">
                            <div className="flex flex-col items-center gap-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
                                    © 2024 AIdeaText Brand — Todos los derechos reservados
                                </p>
                                <div className="flex items-center gap-3">
                                    <span className="px-5 py-2 bg-emerald-600 text-white text-[10px] font-black rounded-xl uppercase tracking-widest shadow-lg shadow-emerald-100">
                                        SERVICE: AIDEATEXT - PROD
                                    </span>
                                    <span className="px-5 py-2 bg-slate-900 text-white text-[10px] font-black rounded-xl uppercase tracking-widest">
                                        BUILD VER: 2.2.4
                                    </span>
                                </div>
                            </div>
                        </footer>
                    </section>

                    <aside className="lg:col-span-3 space-y-6 sticky top-32 h-[calc(100vh-160px)] overflow-y-auto custom-scrollbar pr-1">
                        {/* Dropdown Disclaimer Section */}
                        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden p-6 transition-all hover:border-emerald-200">
                            <details className="group">
                                <summary className="flex items-center justify-between cursor-pointer list-none outline-none">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-emerald-50 rounded-xl">
                                            <ShieldCheck size={18} className="text-emerald-600" />
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 block">Términos de Uso</span>
                                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tight block">Declaración de Responsabilidad</span>
                                        </div>
                                    </div>
                                    <ChevronDown size={14} className="text-slate-400 group-open:rotate-180 transition-transform duration-300" />
                                </summary>
                                <div className="mt-6 space-y-5 text-[10px] text-slate-500 font-medium leading-relaxed border-t border-slate-50 pt-6 animate-in fade-in slide-in-from-top-2">
                                    <p className="font-bold text-slate-600 italic">Módulo de Revisión Rápida de Proyectos para el concurso CNPIE 2026</p>
                                    
                                    <div className="space-y-3">
                                        <div className="flex gap-3">
                                            <span className="font-black text-emerald-600 shrink-0">[1]</span>
                                            <p><strong className="text-slate-700">Independencia Institucional:</strong> Este módulo ha sido conceptualizado exclusivamente por AIdeaText. No guarda relación técnica ni patrocinio oficial con MINEDU o FONDEP.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="font-black text-emerald-600 shrink-0">[2]</span>
                                            <p><strong className="text-slate-700">Alcance del Análisis:</strong> Es un recurso de referencia para analizar la coherencia semántica. No valida la veracidad de la implementación pedagógica real.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="font-black text-emerald-600 shrink-0">[3]</span>
                                            <p><strong className="text-slate-700">Limitaciones:</strong> El jurado oficial evaluará evidencias fuera del alcance de esta IA (presupuestos, veracidad de medios probatorios, impacto real).</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="font-black text-emerald-600 shrink-0">[4]</span>
                                            <p><strong className="text-slate-700">Exención de Resultados:</strong> Una retroalimentación favorable no garantiza ser "Ganador". La decisión final es exclusiva del jurado del FONDEP.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="font-black text-emerald-600 shrink-0">[5]</span>
                                            <p><strong className="text-slate-700">Carácter Orientativo:</strong> El reporte es una guía de mejora continua. Verifique siempre las bases impresas oficiales.</p>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between group/link">
                                        <span className="text-[8px] font-black uppercase text-slate-400">Sitio Oficial Fondep</span>
                                        <a href="https://www.fondep.gob.pe" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:text-emerald-700 transition-colors">
                                            <ExternalLink size={12} />
                                        </a>
                                    </div>
                                </div>
                            </details>
                        </div>

                        {/* Appointment/Calendar Section */}
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden h-[500px] flex flex-col relative group transition-all hover:border-[#0071bc]">
                            <div className="bg-slate-900 text-white text-[9px] font-black py-4 px-4 uppercase tracking-[0.2em] text-center flex items-center justify-center gap-2">
                                <BookOpen size={12} className="text-blue-400" />
                                Asesoría Directa FONDEP
                            </div>
                            <iframe src="https://meet.brevo.com/manuel-vargas/reunion-de-30-minutos" className="flex-1 w-full border-0" />
                            <div className="absolute bottom-4 left-0 right-0 px-8 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-100 text-center">
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Servicio de Mentoría Externa</p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
};

export default App;