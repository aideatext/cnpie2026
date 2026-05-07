
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types.ts';
import { generateSocraticQuestion } from '../services/geminiService.ts';

interface SocraticChatProps {
    contextText: string;
    history: ChatMessage[];
    onUpdateHistory: (newHistory: ChatMessage[]) => void;
}

const SocraticChat: React.FC<SocraticChatProps> = ({ contextText, history, onUpdateHistory }) => {
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            text: input,
            timestamp: Date.now()
        };
        const updatedHistory = [...history, userMsg];
        onUpdateHistory(updatedHistory);
        setInput('');
        setIsLoading(true);
        try {
            const geminiResponse = await generateSocraticQuestion(contextText, updatedHistory);
            const botMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: 'model',
                text: geminiResponse,
                timestamp: Date.now()
            };
            onUpdateHistory([...updatedHistory, botMsg]);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (history.length === 0 && contextText.length > 20) {
            handleSendInitial();
        }
    }, []); 

    const handleSendInitial = async () => {
        setIsLoading(true);
        try {
            const geminiResponse = await generateSocraticQuestion(contextText, []);
            const botMsg: ChatMessage = {
                id: crypto.randomUUID(),
                role: 'model',
                text: geminiResponse,
                timestamp: Date.now()
            };
            onUpdateHistory([botMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white shadow-none overflow-hidden">
            <div className="bg-[#0071bc] h-14 px-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-white" />
                    <h3 className="text-xs font-black uppercase tracking-widest">Mentor Socrático</h3>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar" ref={scrollRef}>
                {history.length === 0 && !isLoading && (
                    <div className="text-center text-slate-400 text-[10px] font-bold py-10 px-4 uppercase tracking-widest">
                        Analizando tu propuesta...
                    </div>
                )}
                {history.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex items-start gap-2 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${msg.role === 'user' ? 'bg-indigo-100 text-[#0071bc]' : 'bg-emerald-100 text-emerald-600'}`}>
                                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                            </div>
                            <div className={`p-2 text-xs rounded-xl ${msg.role === 'user' ? 'bg-[#0071bc] text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
                                {msg.text}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-xl rounded-tl-none">
                            <div className="flex gap-1">
                                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce"></span>
                                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="h-[60px] px-3 bg-white border-t border-slate-200 flex items-center shrink-0">
                <div className="flex gap-2 w-full">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Responde al mentor..."
                        className="flex-1 px-4 h-9 text-[11px] bg-slate-100 border-transparent rounded-lg focus:bg-white focus:ring-1 focus:ring-[#0071bc] focus:outline-none transition-all"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="w-9 h-9 flex items-center justify-center bg-[#0071bc] text-white rounded-lg hover:bg-[#005a96] disabled:opacity-50 transition-colors shadow-sm"
                    >
                        <Send size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SocraticChat;
