import React, { useState } from 'react';
import type { ClientUser, Project, Application, Professional, Message } from '../types';
import DocumentTextIcon from './icons/DocumentTextIcon';
import ChartPieIcon from './icons/ChartPieIcon';
import ChatBubbleLeftRightIcon from './icons/ChatBubbleLeftRightIcon';
import ProjectManagement from './ProjectManagement';
import ProgressDashboard from './ProgressDashboard';
import MessagingUI from './MessagingUI';


interface ClientMyPageProps {
    clientUser: ClientUser;
    projects: Project[];
    applications: Application[];
    professionals: Professional[];
    messages: Message[];
    onBack: () => void;
}

type Tab = 'projects' | 'progress' | 'messages';

const ClientMyPage: React.FC<ClientMyPageProps> = ({ clientUser, projects, applications, professionals, messages, onBack }) => {
    const [activeTab, setActiveTab] = useState<Tab>('progress');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'projects':
                return <ProjectManagement projects={projects} />;
            case 'progress':
                return <ProgressDashboard 
                    projects={projects} 
                    applications={applications} 
                    professionals={professionals}
                />;
            case 'messages':
                return <MessagingUI
                    currentUser={clientUser}
                    professionals={professionals}
                    messages={messages}
                />;
            default:
                return null;
        }
    };

    const TabButton: React.FC<{ tab: Tab, icon: React.ReactNode, label: string, subtext: string }> = ({ tab, icon, label, subtext }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex items-center w-full text-left p-3 rounded-md transition-colors ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
        >
            <span className="mr-4 text-xl">{icon}</span>
            <div>
                <p className="font-semibold">{label}</p>
                <p className={`text-xs ${activeTab === tab ? 'text-indigo-200' : 'text-slate-500'}`}>{subtext}</p>
            </div>
        </button>
    );

    return (
        <div>
            <div className="mb-6">
                <button onClick={onBack} className="inline-flex items-center text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                    ダッシュボードに戻る
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-start">
                <aside className="w-full md:w-72 flex-shrink-0">
                    <div className="bg-white p-4 rounded-lg shadow-md space-y-2">
                         <div className="p-3 text-center border-b mb-2">
                            <img src={clientUser.company.logoUrl} alt={clientUser.company.name} className="w-16 h-16 rounded-full mx-auto mb-2" />
                            <h2 className="font-bold text-slate-800">{clientUser.company.name}</h2>
                            <p className="text-sm text-slate-500">{clientUser.name}</p>
                        </div>
                        <TabButton 
                            tab="projects" 
                            icon={<DocumentTextIcon className="w-6 h-6" />} 
                            label="プロジェクト管理"
                            subtext="求人の作成・編集"
                        />
                        <TabButton 
                            tab="progress" 
                            icon={<ChartPieIcon className="w-6 h-6" />} 
                            label="進捗管理" 
                            subtext="応募状況とコスト管理"
                        />
                        <TabButton 
                            tab="messages" 
                            icon={<ChatBubbleLeftRightIcon className="w-6 h-6" />} 
                            label="メッセージ" 
                            subtext="候補者とのやり取り"
                        />
                    </div>
                </aside>
                <main className="flex-grow w-full">
                    {renderTabContent()}
                </main>
            </div>
        </div>
    );
};

export default ClientMyPage;
