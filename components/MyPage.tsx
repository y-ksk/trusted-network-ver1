import React, { useState } from 'react';
import type { Professional, Application, Project } from '../types';
import ProfessionalProfile from './ProfessionalProfile';
import PencilIcon from './icons/PencilIcon';
import BriefcaseIcon from './icons/BriefcaseIcon';
import BanknotesIcon from './icons/BanknotesIcon';
import EyeSlashIcon from './icons/EyeSlashIcon';
import Cog6ToothIcon from './icons/Cog6ToothIcon';
import CurrencyYenIcon from './icons/CurrencyYenIcon';
import UserGroupIcon from './icons/UserGroupIcon';

interface MyPageProps {
    user: Professional;
    onBack: () => void;
    allProfessionals: Professional[];
    allApplications: Application[];
    allProjects: Project[];
}

type Tab = 'profile' | 'conditions' | 'rewards' | 'account' | 'privacy' | 'settings';

const MyPage: React.FC<MyPageProps> = ({ user, onBack, allProfessionals, allApplications, allProjects }) => {
    const [activeTab, setActiveTab] = useState<Tab>('profile');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return <ProfessionalProfile professional={user} role="professional" isCurrentUser={true} onScout={() => {}} />;
            case 'conditions':
                return (
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">希望条件の編集</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">希望稼働工数</label>
                                <div className="flex items-center gap-4">
                                    <select className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
                                        <option value="weekly">週あたり</option>
                                        <option value="monthly">月あたり</option>
                                    </select>
                                    <input type="number" defaultValue={user.commitment.hours} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm" />
                                    <span>時間以上</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">希望単価</label>
                                <div className="flex items-center gap-4">
                                     <select className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
                                        <option value="monthly">月給</option>
                                        <option value="hourly">時給</option>
                                    </select>
                                    <input type="number" defaultValue={user.desiredRate?.amount} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm" />
                                     <span>円</span>
                                </div>
                            </div>
                             <div className="flex justify-end pt-4">
                                <button className="px-6 py-2 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all">保存する</button>
                            </div>
                        </div>
                    </div>
                );
            case 'rewards':
                const referredProfessionals = allProfessionals.filter(p => p.referrerId === user.id);

                const calculateIncentive = (professional: Professional): number => {
                    // Find the first active application for the referred professional
                    const activeApp = allApplications.find(app => app.professionalId === professional.id && app.status === '稼働中');
                    if (!activeApp) return 0;
                    
                    const project = allProjects.find(p => p.id === activeApp.projectId);
                    if (!project || !project.offeredRate) return 0;

                    // Calculate monthly rate regardless of type
                    const monthlyRate = project.offeredRate.type === 'monthly'
                        ? project.offeredRate.amount
                        : project.offeredRate.amount * (project.commitment.type === 'weekly' ? project.commitment.hours * 4 : project.commitment.hours); 

                    // Incentive is 5% of the first 3 months' reward
                    const incentive = (monthlyRate * 3) * 0.05;
                    return incentive;
                };

                const totalIncentive = referredProfessionals.reduce((sum, p) => sum + calculateIncentive(p), 0);
                
                const ownActiveApps = allApplications.filter(app => app.professionalId === user.id && app.status === '稼働中');
                const ownReward = ownActiveApps.reduce((sum, app) => {
                     const project = allProjects.find(p => p.id === app.projectId);
                     if (!project || !project.offeredRate) return sum;

                     const monthlyRate = project.offeredRate.type === 'monthly'
                        ? project.offeredRate.amount
                        : project.offeredRate.amount * (project.commitment.type === 'weekly' ? project.commitment.hours * 4 : project.commitment.hours);
                     return sum + monthlyRate;
                }, 0);

                return (
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">招待 & 報酬</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-slate-50 p-4 rounded-lg text-center">
                                <p className="text-sm font-semibold text-slate-500">自身のプロジェクト報酬</p>
                                <p className="text-3xl font-bold text-slate-800">{ownReward.toLocaleString()}円</p>
                                <p className="text-xs text-slate-400">/ 月</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-lg text-center">
                                <p className="text-sm font-semibold text-slate-500">招待インセンティブ</p>
                                <p className="text-3xl font-bold text-slate-800">{totalIncentive.toLocaleString()}円</p>
                                <p className="text-xs text-slate-400">/ 今月獲得予定</p>
                            </div>
                            <div className="bg-indigo-50 p-4 rounded-lg text-center border-2 border-indigo-200">
                                <p className="text-sm font-semibold text-indigo-600">今月の合計受取予定額</p>
                                <p className="text-3xl font-bold text-indigo-700">{(ownReward + totalIncentive).toLocaleString()}円</p>
                            </div>
                        </div>

                         <div>
                            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                                <UserGroupIcon className="w-5 h-5 mr-2" />
                                あなたの招待で参加したプロフェッショナル
                            </h3>
                            <div className="space-y-3">
                                {referredProfessionals.length > 0 ? referredProfessionals.map(prof => {
                                    const activeApp = allApplications.find(app => app.professionalId === prof.id && app.status === '稼働中');
                                    const project = activeApp ? allProjects.find(p => p.id === activeApp.projectId) : null;
                                    return (
                                        <div key={prof.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
                                            <div className="flex items-center">
                                                <img src={prof.imageUrl} alt={prof.name} className="w-12 h-12 rounded-full mr-4"/>
                                                <div>
                                                    <p className="font-bold text-slate-800">{prof.name}</p>
                                                    <p className="text-sm text-slate-500">{prof.headline}</p>
                                                </div>
                                            </div>
                                            <div>
                                                {project ? (
                                                    <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-full">
                                                        「{project.title}」に参加中
                                                    </span>
                                                ) : (
                                                     <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
                                                        待機中
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                }) : (
                                    <p className="text-center text-slate-500 py-4">まだ招待したプロフェッショナルがいません。</p>
                                )}
                            </div>
                        </div>
                    </div>
                );
            case 'account':
                 return (
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">報酬受け取り口座</h2>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">金融機関名</label>
                                <input type="text" placeholder="例: 〇〇銀行" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">支店名</label>
                                <input type="text" placeholder="例: 渋谷支店" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">口座種別</label>
                                    <select className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
                                        <option>普通</option>
                                        <option>当座</option>
                                    </select>
                                </div>
                                <div className="flex-grow-[2]">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">口座番号</label>
                                    <input type="text" placeholder="例: 1234567" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                                </div>
                            </div>
                            <div className="flex justify-end pt-4">
                                <button className="px-6 py-2 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all">登録・更新する</button>
                            </div>
                        </div>
                    </div>
                );
            case 'privacy':
                return (
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">非公開企業設定</h2>
                        <p className="text-sm text-slate-600 mb-4">ここで設定した企業は、あなたのプロフィールを閲覧したり、あなたを検索することができなくなります。</p>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">企業名で検索して追加</label>
                                <input type="text" placeholder="例: 株式会社〇〇" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                            </div>
                            <div className="border rounded-lg p-4">
                                <h3 className="font-semibold mb-2">現在の非公開リスト</h3>
                                <ul className="space-y-2">
                                    <li className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded">NextGen Solutions <button className="text-red-500 hover:text-red-700">削除</button></li>
                                    <li className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded">Innovate Inc. <button className="text-red-500 hover:text-red-700">削除</button></li>
                                </ul>
                            </div>
                             <div className="flex justify-end pt-4">
                                <button className="px-6 py-2 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all">保存する</button>
                            </div>
                        </div>
                    </div>
                );
            case 'settings':
                return (
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">アカウント設定</h2>
                        <p className="text-sm text-slate-600">
                            このセクションでは、アカウントに関連する設定（パスワードの変更、通知設定など）を行います。
                        </p>
                    </div>
                );
            default:
                return null;
        }
    };

    const TabButton: React.FC<{ tab: Tab, icon: React.ReactNode, label: string }> = ({ tab, icon, label }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex items-center w-full text-left p-3 rounded-md transition-colors ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
        >
            <span className="mr-3">{icon}</span>
            <span className="font-semibold">{label}</span>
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
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="bg-white p-4 rounded-lg shadow-md space-y-2">
                        <TabButton tab="profile" icon={<PencilIcon className="w-5 h-5" />} label="プロフィール" />
                        <TabButton tab="conditions" icon={<BriefcaseIcon className="w-5 h-5" />} label="希望条件" />
                        <TabButton tab="rewards" icon={<CurrencyYenIcon className="w-5 h-5" />} label="招待 & 報酬" />
                        <TabButton tab="account" icon={<BanknotesIcon className="w-5 h-5" />} label="報酬受け取り口座" />
                        <TabButton tab="privacy" icon={<EyeSlashIcon className="w-5 h-5" />} label="非公開企業設定" />
                        <div className="pt-2 mt-2 border-t">
                             <TabButton tab="settings" icon={<Cog6ToothIcon className="w-5 h-5" />} label="アカウント設定" />
                        </div>
                    </div>
                </aside>
                <main className="flex-grow w-full">
                    {renderTabContent()}
                </main>
            </div>
        </div>
    );
};

export default MyPage;