import { StudentSession, FondepForm } from "../types.ts";

const STORAGE_KEY = 'aideatext_sessions';
const LOGO_KEY = 'aideatext_custom_logo';

const initialForm: FondepForm = {
    // Categoría 9.1
    "9.1-1.1": "", "9.1-1.2": "", 
    "9.1-2.1": "", "9.1-2.2": "", 
    "9.1-3.1": "", "9.1-3.2": "",
    "9.1-4.1": "", "9.1-4.2": "", "9.1-4.3": "",
    // Categoría 9.2
    "9.2-1.1": "", "9.2-1.2": "",
    "9.2-2.1": "", "9.2-2.2": "",
    "9.2-3.1": "", "9.2-3.2": "",
    "9.2-4.1": "", "9.2-4.2": "",
    "9.2-5.1": "", "9.2-5.2": "",
    // Categoría 9.3
    "9.3-1.1": "", "9.3-1.2": "",
    "9.3-2.1": "", "9.3-2.2": "",
    "9.3-3.1": "", "9.3-3.2": "",
    "9.3-4.1": "",
    "9.3-5.1": "",
    "9.3-6.1": "", "9.3-6.2": "",
    // Categoría 9.4
    "9.4-1.1": "", "9.4-1.2": "", "9.4-1.3": "", "9.4-1.4": "",
    "9.4-2.1": "",
    "9.4-3.1": "",
    "9.4-4.1": "", "9.4-4.2": "", "9.4-4.3": "", "9.4-4.4": ""
};

export const saveSession = (session: StudentSession): void => {
    const sessions = getSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    if (existingIndex >= 0) sessions[existingIndex] = session;
    else sessions.push(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
};

export const getSessions = (): StudentSession[] => {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return [];
    try { 
        const parsed = JSON.parse(json); 
        return parsed.map((s: StudentSession) => ({
            ...s,
            form: { ...initialForm, ...s.form }
        }));
    } catch (e) { return []; }
};

export const createNewSession = (): StudentSession => {
    const newSession: StudentSession = {
        id: crypto.randomUUID(),
        studentId: 'docente_fondep',
        timestamp: new Date().toISOString(),
        topic: 'Nueva Postulación AIdeaText',
        activeCategory: '9.1',
        form: { ...initialForm },
        writtenText: '',
        oralTranscript: '',
        writtenGraph: null,
        oralGraph: null,
        socraticGraph: null,
        totalScore: 0,
        similarityScore: 0,
        chatHistory: [],
        rubricScores: []
    };
    saveSession(newSession);
    return newSession;
};

export const getCustomLogo = (): string | null => localStorage.getItem(LOGO_KEY);

export const setCustomLogo = (base64: string): void => {
    localStorage.setItem(LOGO_KEY, base64);
};

export const exportToJSONL = () => {
    const sessions = getSessions();
    const jsonl = sessions.map(s => JSON.stringify(s)).join('\n');
    const blob = new Blob([jsonl], { type: 'application/x-jsonlines' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AIdeaText_Postulaciones_${new Date().toISOString()}.jsonl`;
    a.click();
};