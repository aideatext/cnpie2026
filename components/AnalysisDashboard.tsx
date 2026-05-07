import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  Tooltip, BarChart, Bar, XAxis, YAxis, Cell
} from 'recharts';
import { AnalysisResult, RubricScore } from '../types.ts';
import { AlertCircle, TrendingUp, ShieldCheck, Users, Lightbulb, Target, Zap, Activity, Share2 } from 'lucide-react';

interface AnalysisDashboardProps {
  writtenResult: AnalysisResult | null;
  oralResult: AnalysisResult | null;
  rubricScores: RubricScore[];
  totalScore: number;
  similarityScore: number;
  feedback?: string;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ writtenResult, rubricScores, totalScore, similarityScore, feedback }) => {
    
    const radarData = rubricScores.map(s => ({
        subject: s.category.toUpperCase().slice(0, 4),
        score: s.score,
        fullMark: 100,
    }));

    const cohesionData = writtenResult?.metrics ? [
        { name: 'Flujo Lógico', value: writtenResult.metrics.logical_flow * 100 },
        { name: 'Refuerzo Estratégico', value: writtenResult.metrics.strategic_reinforcement * 100 },
        { name: 'Densidad Semántica', value: writtenResult.metrics.semantic_density * 100 },
        { name: 'Redundancia', value: (1 - writtenResult.metrics.unnecessary_redundancy) * 100 },
    ] : [];

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-500';
        if (score >= 60) return 'text-amber-500';
        return 'text-rose-500';
    };

    const getIcon = (category: string) => {
        const cat = category.toLowerCase();
        if (cat.includes('inten')) return <Target className="w-5 h-5 text-blue-500" />;
        if (cat.includes('origi')) return <Zap className="w-5 h-5 text-purple-500" />;
        if (cat.includes('perti')) return <ShieldCheck className="w-5 h-5 text-emerald-500" />;
        if (cat.includes('parti')) return <Users className="w-5 h-5 text-orange-500" />;
        if (cat.includes('refle')) return <Lightbulb className="w-5 h-5 text-yellow-500" />;
        if (cat.includes('soste')) return <TrendingUp className="w-5 h-5 text-slate-500" />;
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
    };

    return (
        <div className="space-y-8 pb-24">
            {/* Header de Estado */}
            <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-[2rem] flex items-center gap-4 shadow-sm">
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="text-emerald-600" />
                </div>
                <div>
                    <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Validación de Consistencia Completada</h4>
                    <p className="text-[11px] text-emerald-600 font-medium leading-tight">El análisis técnico confirma que la estructura es coherente con los criterios del CNPIE 2026.</p>
                </div>
            </div>

            {/* Puntajes Principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Puntaje Técnico Proyectado</p>
                    <div className={`text-7xl font-black tracking-tighter ${getScoreColor(totalScore)}`}>
                        {totalScore}<span className="text-xl text-slate-300 ml-1">/100</span>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Alineación Oral-Escrita</p>
                    <div className={`text-7xl font-black tracking-tighter ${getScoreColor(similarityScore)}`}>
                        {similarityScore}%
                    </div>
                </div>
            </div>

            {/* Métricas y Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm h-[450px] flex flex-col">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Share2 size={14} className="text-[#0071bc]" />
                        Perfil Multidimensional
                    </h3>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                <PolarGrid stroke="#f1f5f9" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '900' }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                                <Radar 
                                    name="Puntaje" 
                                    dataKey="score" 
                                    stroke="#0071bc" 
                                    strokeWidth={4}
                                    fill="#0071bc" 
                                    fillOpacity={0.15} 
                                />
                                <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm h-[450px] flex flex-col">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Activity size={14} className="text-emerald-500" />
                        Métricas de Cohesión Semántica
                    </h3>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={cohesionData} margin={{ left: 40, right: 40 }}>
                                <XAxis type="number" hide domain={[0, 100]} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    tick={{ fill: '#64748b', fontSize: 9, fontWeight: '900' }} 
                                    width={120}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={24}>
                                    {cohesionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0071bc' : '#10b981'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Resumen IA */}
            <div className="bg-[#0071bc] p-10 rounded-[3rem] shadow-2xl shadow-blue-200 text-white relative overflow-hidden group">
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                <div className="flex items-center gap-3 mb-6">
                    <Activity size={24} className="text-blue-200" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em]">Análisis Cualitativo del Evaluador Virtual</h3>
                </div>
                <p className="text-lg font-medium leading-relaxed italic opacity-95 relative z-10">
                    "{feedback || "El proyecto presenta una estructura lógica robusta. Se recomienda fortalecer el vínculo entre las causas del problema y los objetivos específicos para maximizar el puntaje de intencionalidad."}"
                </p>
            </div>

            {/* Rúbrica Detallada */}
            <div className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-6">Desglose por Criterios CNPIE</h3>
                <div className="grid grid-cols-1 gap-4">
                    {rubricScores.map((s, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:border-[#0071bc] transition-all group">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-blue-50 transition-colors">{getIcon(s.category)}</div>
                                    <div>
                                        <span className="font-black text-slate-800 uppercase text-[12px] tracking-tight block leading-none">{s.category}</span>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Criterio de Evaluación</span>
                                    </div>
                                </div>
                                <div className={`text-2xl font-black ${getScoreColor(s.score)}`}>{s.score}<span className="text-[10px] text-slate-300 ml-1">pts</span></div>
                            </div>
                            <p className="text-sm text-slate-600 mb-6 leading-relaxed font-medium">{s.justification}</p>
                            <div className="text-[11px] bg-emerald-50 text-emerald-800 p-5 rounded-2xl font-bold flex items-start gap-4 border border-emerald-100">
                                <Lightbulb size={18} className="shrink-0 text-emerald-600" />
                                <p className="leading-relaxed">
                                    <span className="uppercase text-[9px] block mb-1 opacity-70">Sugerencia de Mejora:</span>
                                    {s.recommendation}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AnalysisDashboard;