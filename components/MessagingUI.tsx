import React, { useState, useMemo } from 'react';
import type { ClientUser, Professional, Message } from '../types';

interface MessagingUIProps {
    currentUser: ClientUser;
    professionals: Professional[];
    messages: Message[];
}

const MessagingUI: React.FC<MessagingUIProps> = ({ currentUser, professionals, messages }) => {
    const conversations = useMemo(() => {
        const convos = new Map<string, { professional: Professional, lastMessage: Message }>();
        messages.forEach(msg => {
            const professionalIdStr = msg.conversationId.replace(`client-${currentUser.id}_prof-`, '');
            const professional = professionals.find(p => p.id === Number(professionalIdStr));
            if (professional) {
                const existing = convos.get(msg.conversationId);
                if (!existing || new Date(msg.timestamp) > new Date(existing.lastMessage.timestamp)) {
                    convos.set(msg.conversationId, { professional, lastMessage: msg });
                }
            }
        });
        return Array.from(convos.values()).sort((a,b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime());
    }, [messages, professionals, currentUser.id]);
    
    const [activeConversationId, setActiveConversationId] = useState<string | null>(conversations.length > 0 ? conversations[0].lastMessage.conversationId : null);

    const activeMessages = useMemo(() => {
        return messages
            .filter(m => m.conversationId === activeConversationId)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }, [messages, activeConversationId]);
    
    const activeProfessional = useMemo(() => {
        if (!activeConversationId) return null;
        const convo = conversations.find(c => c.lastMessage.conversationId === activeConversationId);
        return convo?.professional;
    }, [activeConversationId, conversations]);

    return (
        <div className="bg-white rounded-lg shadow-md h-[70vh] flex">
            {/* Conversation List */}
            <aside className="w-1/3 border-r flex flex-col">
                <header className="p-4 border-b">
                    <h2 className="text-xl font-bold text-slate-800">メッセージ</h2>
                </header>
                <div className="overflow-y-auto">
                    {conversations.map(({ professional, lastMessage }) => (
                        <div
                            key={lastMessage.conversationId}
                            onClick={() => setActiveConversationId(lastMessage.conversationId)}
                            className={`p-4 flex items-center cursor-pointer ${activeConversationId === lastMessage.conversationId ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                        >
                            <img src={professional.imageUrl} alt={professional.name} className="w-12 h-12 rounded-full mr-3" />
                            <div className="flex-grow overflow-hidden">
                                <p className="font-bold text-slate-800 truncate">{professional.name}</p>
                                <p className="text-sm text-slate-500 truncate">{lastMessage.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </aside>

            {/* Chat Window */}
            <main className="w-2/3 flex flex-col">
                {activeProfessional ? (
                    <>
                        <header className="p-4 border-b flex items-center">
                             <img src={activeProfessional.imageUrl} alt={activeProfessional.name} className="w-10 h-10 rounded-full mr-3" />
                             <div>
                                <h3 className="font-bold text-slate-800">{activeProfessional.name}</h3>
                                <p className="text-xs text-slate-500">{activeProfessional.headline}</p>
                            </div>
                        </header>
                        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
                            {activeMessages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.senderId.startsWith('client') ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.senderId.startsWith('client') ? 'bg-indigo-500 text-white rounded-br-lg' : 'bg-white text-slate-700 rounded-bl-lg border'}`}>
                                        <p className="text-sm">{msg.text}</p>
                                        <p className={`text-xs mt-1 opacity-70 ${msg.senderId.startsWith('client') ? 'text-right' : 'text-left'}`}>
                                            {new Date(msg.timestamp).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <footer className="p-4 border-t bg-white">
                            <div className="relative">
                                <input 
                                    type="text" 
                                    placeholder="メッセージを入力..."
                                    className="w-full px-4 py-2 border rounded-full bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 text-white rounded-full p-2 hover:bg-indigo-700">
                                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                        <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.949a.75.75 0 00.95.826L11.25 9.25v1.5L4.643 12.01a.75.75 0 00-.826.95l1.414 4.949a.75.75 0 00.95.826L16.25 12.25a.75.75 0 000-1.5L3.105 2.289z" />
                                    </svg>
                                </button>
                            </div>
                        </footer>
                    </>
                ) : (
                    <div className="flex-grow flex justify-center items-center text-slate-400">
                        <p>会話を選択してください</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MessagingUI;
