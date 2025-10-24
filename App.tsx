import React, { useState, useCallback, useMemo } from 'react';
import type { Professional, Project, UserRole, WorkExperience, Review, ClientUser, Application, Message } from './types';
import Header from './components/Header';
import ProfessionalProfile from './components/ProfessionalProfile';
import ProfessionalDashboard from './components/ProfessionalDashboard';
import ClientDashboard from './components/ClientDashboard';
import MyPage from './components/MyPage';
import ClientMyPage from './components/ClientMyPage';
import ScoutModal from './components/ScoutModal';
import InvitePage from './components/InvitePage';


// --- MOCK DATA ---
const mockCompanies = [
    { id: 1, name: 'Innovate Inc.', logoUrl: 'https://picsum.photos/seed/innovate/100', industry: 'Tech', description: 'Cutting-edge solutions for the new digital era.' },
    { id: 2, name: 'Global Synergy', logoUrl: 'https://picsum.photos/seed/synergy/100', industry: 'Finance', description: 'Connecting financial markets worldwide.' },
];

const mockReviews: Review[] = [
    {id: 1, reviewerName: '田中 浩', reviewerTitle: 'CEO', reviewerCompany: 'Innovate Inc.', projectName: 'AI搭載型CRMプラットフォームの新規開発', rating: 5, comment: '佐藤さんはプロジェクト全体を力強く牽引してくれました。彼の市場理解とプロダクト戦略のおかげで、期待以上の成果を上げることができました。コミュニケーションも円滑で、チームの士気を高めてくれる素晴らしいリーダーです。'},
    {id: 2, reviewerName: '高橋 大輔', reviewerTitle: 'バックエンドエンジニア', reviewerCompany: '外部委託', projectName: 'AI搭載型CRMプラットフォームの新規開発', rating: 4, comment: '技術的な議論において、常に的確なフィードバックをくれるので非常に仕事が進めやすかったです。プロダクトの仕様で不明な点があっても、彼に聞けばすぐに解決しました。'},
];


const mockProfessionals: Professional[] = [
    { id: 1, name: '佐藤 健太', headline: 'シニアプロダクトマネージャー | SaaS & AI', imageUrl: 'https://picsum.photos/seed/sato/200', bio: '10年以上の経験を持つプロダクトマネージャー。B2B SaaSプロダクトの立ち上げからグロースまでを経験。特にAIを活用した機能開発が得意。アジャイル開発のリーダーシップに定評あり。', email: 'k.sato@example.com', phone: '090-1234-5678', address: '東京都渋谷区', skills: [{ name: 'プロダクト戦略', level: 'Expert' }, { name: 'AI/ML', level: 'Advanced' }, { name: 'アジャイル開発', level: 'Expert' }], experienceYears: 12, commitment: { type: 'monthly', hours: 140 }, testimonials: [{ quote: '佐藤さんのプロダクト戦略に関する深い洞察力にはいつも助けられています。彼がリードしたプロジェクトは常に市場のニーズを的確に捉え、大きな成功を収めてきました。', authorName: '田中 浩', authorTitle: 'CEO', authorCompany: 'Innovate Inc.', rating: 5 }], desiredRate: { type: 'monthly', amount: 1200000 }, education: [{school: '東京大学', degree: '学士', field: '情報科学', startYear: 2008, endYear: 2012}], workHistory: [{company: 'NextGen Solutions', title: 'プロダクトマネージャー', startDate: '2016-04', endDate: '2022-12', description: '主力SaaS製品のプロダクトロードマップ策定と実行を担当。'}], certifications: [{name: '認定スクラムマスター', issuer: 'スクラムアライアンス', year: 2018}], reviews: mockReviews },
    { id: 2, name: '鈴木 恵美', headline: 'UX/UIデザイナー | FinTech専門', imageUrl: 'https://picsum.photos/seed/suzuki/200', bio: 'FinTech領域で7年間のデザイン経験。複雑な金融商品を直感的に使えるインターフェースに落とし込むことを得意とする。ユーザーリサーチからプロトタイピング、最終的なUIデザインまで一貫して担当可能。', email: 'e.suzuki@example.com', phone: '080-1111-2222', address: '神奈川県横浜市', skills: [{ name: 'Figma', level: 'Expert' }, { name: 'ユーザーリサーチ', level: 'Advanced' }, { name: 'デザインシステム', level: 'Advanced' }], experienceYears: 7, commitment: { type: 'weekly', hours: 20 }, testimonials: [{ quote: '鈴木さんのデザインは、ただ美しいだけでなく、ユーザーの課題を解決する力があります。彼女のデザインによって、私たちのアプリのコンバージョン率は30%も向上しました。', authorName: '渡辺 淳', authorTitle: 'プロダクトオーナー', authorCompany: 'Global Synergy', rating: 5 }, { quote: '彼女との共同作業は非常にスムーズでした。フィードバックを的確に理解し、素早くデザインに反映させる能力は素晴らしいです。', authorName: '伊藤 美咲', authorTitle: 'リードエンジニア', authorCompany: 'Global Synergy', rating: 4 }], desiredRate: { type: 'hourly', amount: 8000 }, education: [{school: '多摩美術大学', degree: '学士', field: 'グラフィックデザイン', startYear: 2013, endYear: 2017}], workHistory: [{company: 'Design-First Firm', title: 'UI/UXデザイナー', startDate: '2017-04', endDate: '2021-10', description: 'クライアントのWebサイトやモバイルアプリのデザインを担当。'}], certifications: [], reviews: [] },
    { id: 3, name: '高橋 大輔', headline: 'バックエンドエンジニア | Go & GCP', imageUrl: 'https://picsum.photos/seed/takahashi/200', bio: '大規模トラフィックを捌くバックエンドシステムの設計・開発が専門。Go言語を用いたマイクロサービスアーキテクチャの構築に強み。GCP環境でのインフラ構築・運用経験も豊富。', email: 'd.takahashi@example.com', phone: '070-3333-4444', address: '東京都新宿区', skills: [{ name: 'Go (Golang)', level: 'Expert' }, { name: 'マイクロサービス', level: 'Expert' }, { name: 'Google Cloud Platform (GCP)', level: 'Advanced' }], experienceYears: 9, commitment: { type: 'weekly', hours: 30 }, testimonials: [{ quote: '高橋さんの技術力は非常に高く、どんなに複雑な要件でも最適なアーキテクチャを設計してくれます。彼のコードは常にクリーンでメンテナンス性が高いです。', authorName: '加藤 誠', authorTitle: 'CTO', authorCompany: 'NextGen Solutions', rating: 5 }], desiredRate: { type: 'monthly', amount: 1000000 }, education: [{school: '京都大学', degree: '修士', field: '情報工学', startYear: 2011, endYear: 2015}], workHistory: [], certifications: [{name: 'Google Certified Professional Cloud Architect', issuer: 'Google Cloud', year: 2020}], reviews: [] },
    { id: 4, name: '渡辺 雄介', headline: 'デジタルマーケター | SEO/SEM', imageUrl: 'https://picsum.photos/seed/watanabe/200', bio: 'データドリブンな意思決定をサポートするデジタルマーケター。特にSEOとSEMを用いたグロースハック戦略が得意。', email: 'y.watanabe@example.com', phone: '090-5555-6666', address: '千葉県船橋市', skills: [{ name: 'SEO', level: 'Expert' }, { name: 'SEM', level: 'Advanced' }, { name: 'Google Analytics', level: 'Expert' }], experienceYears: 6, commitment: { type: 'monthly', hours: 100 }, desiredRate: { type: 'monthly', amount: 800000 }, education: [{school: '早稲田大学', degree: '学士', field: '商学', startYear: 2014, endYear: 2018}], workHistory: [], certifications: [], reviews: [], referrerId: 1 },
];

const mockProjects: Project[] = [
    { id: 1, title: 'AI搭載型CRMプラットフォームの新規開発', company: mockCompanies[0], description: '最新のAI技術を活用し、営業活動を効率化する新しいCRMプラットフォームを開発します。市場調査から要件定義、プロトタイプ開発をリードしてくれるプロダクトマネージャーを募集しています。', requiredSkills: [{ name: 'プロダクト戦略', level: 'Expert' }, { name: 'AI/ML', level: 'Advanced' }, { name: '市場分析', level: 'Advanced' }], duration: '6-9ヶ月', commitment: { type: 'monthly', hours: 160 }, offeredRate: { type: 'monthly', amount: 1300000 }, teamMemberIds: [2, 3], isCompleted: true, status: '充足済み' },
    { id: 2, title: 'モバイル投資アプリのUI/UX全面リニューアル', company: mockCompanies[1], description: '既存のモバイル投資アプリのユーザー体験を根本から見直し、より使いやすく、魅力的なデザインにリニューアルします。コンセプト策定から関われるデザイナーを求めています。', requiredSkills: [{ name: 'UXデザイン', level: 'Expert' }, { name: 'Figma', level: 'Expert' }, { name: 'FinTech', level: 'Advanced' }], duration: '4ヶ月', commitment: { type: 'weekly', hours: 20 }, offeredRate: { type: 'hourly', amount: 9000 }, teamMemberIds: [1], status: '募集中' },
    { id: 3, title: '新規ECサイトのグロースハック戦略立案', company: mockCompanies[1], description: '立ち上げ期のECサイトの集客を最大化するためのSEO/SEM戦略を立案・実行していただきます。', requiredSkills: [{ name: 'SEO', level: 'Expert' }, { name: 'SEM', level: 'Advanced' }], duration: '3ヶ月', commitment: { type: 'monthly', hours: 100 }, offeredRate: { type: 'monthly', amount: 800000 }, status: '募集中' },
];

const mockClientUser: ClientUser = {
  id: 1,
  name: '田中 浩',
  company: mockCompanies[0],
  email: 'h.tanaka@innovate.inc',
  projectIds: [1],
};

const mockApplications: Application[] = [
  { id: 1, projectId: 2, professionalId: 1, status: '面接中', appliedDate: '2024-05-10' },
  { id: 2, projectId: 2, professionalId: 2, status: '稼働中', appliedDate: '2024-05-08' },
  { id: 3, projectId: 1, professionalId: 1, status: '稼働中', appliedDate: '2023-12-01' },
  { id: 4, projectId: 3, professionalId: 4, status: '稼働中', appliedDate: '2024-06-01' },
];

const mockMessages: Message[] = [
    { id: 1, conversationId: 'client-1_prof-2', senderId: 'client-1', text: '鈴木様、先日は面談ありがとうございました。ぜひ弊社プロジェクトにご参加いただきたくご連絡いたしました。', timestamp: '2024-05-15T10:00:00Z' },
    { id: 2, conversationId: 'client-1_prof-2', senderId: 'prof-2', text: '田中様、ご連絡ありがとうございます。ぜひお受けしたいです。よろしくお願いいたします。', timestamp: '2024-05-15T11:30:00Z' },
    { id: 3, conversationId: 'client-1_prof-1', senderId: 'client-1', text: '佐藤様、ご応募ありがとうございます。書類選考を通過されましたので、面談の日程を調整させていただけますでしょうか。', timestamp: '2024-05-11T14:00:00Z' },
];


const App: React.FC = () => {
    const [role, setRole] = useState<UserRole>('professional');
    const [page, setPage] = useState<'dashboard' | 'profile' | 'mypage' | 'invite'>('dashboard');
    const [selectedProfile, setSelectedProfile] = useState<Professional | null>(null);
    
    // Scout Modal State
    const [isScoutModalOpen, setIsScoutModalOpen] = useState(false);
    const [scoutingProfessional, setScoutingProfessional] = useState<Professional | null>(null);

    const currentUser = useMemo(() => {
        if (role === 'professional') {
            return mockProfessionals[0];
        }
        return mockClientUser;
    }, [role]);
    
    const professionalsWithPlatformHistory = useMemo(() => {
        const completedProjects = mockProjects.filter(p => p.isCompleted);
        return mockProfessionals.map(prof => {
            const platformProjects: WorkExperience[] = [];
            completedProjects.forEach(proj => {
                if(proj.teamMemberIds?.includes(prof.id)) {
                    platformProjects.push({
                        company: proj.company.name,
                        title: `${prof.headline.split(' | ')[0]} (業務委託)`,
                        startDate: '2023-01', // Dummy dates
                        endDate: '2023-06',
                        description: proj.description,
                        isPlatformProject: true,
                        projectName: proj.title,
                    });
                }
            });
            return {
                ...prof,
                workHistory: [...platformProjects, ...prof.workHistory],
            };
        });
    }, []);

    const handleSelectProfessional = (professional: Professional) => {
        setSelectedProfile(professional);
        setPage('profile');
    };

    const handleBackToDashboard = () => {
        setSelectedProfile(null);
        setPage('dashboard');
    };
    
    const handleMyPageClick = () => {
        setPage('mypage');
    };

    const handleNavigateToInvite = () => {
        setPage('invite');
    };

    const handleOpenScoutModal = (professional: Professional) => {
        setScoutingProfessional(professional);
        setIsScoutModalOpen(true);
    };

    const handleCloseScoutModal = () => {
        setIsScoutModalOpen(false);
        setScoutingProfessional(null);
    };

    const handleSendScout = (message: string) => {
        console.log("Scout message sent:", message);
        handleCloseScoutModal();
        alert("スカウトを送信しました。");
    };
    
    const handleRoleChange = (newRole: UserRole) => {
        setRole(newRole);
        setPage('dashboard');
        setSelectedProfile(null);
    }

    const renderContent = () => {
        if (page === 'profile' && selectedProfile) {
            return (
                <ProfessionalProfile 
                    professional={selectedProfile}
                    role={role}
                    onBack={handleBackToDashboard}
                    onScout={handleOpenScoutModal}
                    isCurrentUser={role === 'professional' && !!currentUser && selectedProfile.id === (currentUser as Professional).id}
                />
            );
        }

        if (page === 'mypage') {
            if (role === 'professional') {
                 return <MyPage 
                    user={currentUser as Professional} 
                    onBack={handleBackToDashboard}
                    allProfessionals={mockProfessionals}
                    allApplications={mockApplications}
                    allProjects={mockProjects}
                 />;
            }
            if (role === 'client') {
                return <ClientMyPage 
                    clientUser={currentUser as ClientUser}
                    projects={mockProjects.filter(p => (currentUser as ClientUser).projectIds.includes(p.id))}
                    applications={mockApplications}
                    professionals={mockProfessionals}
                    messages={mockMessages}
                    onBack={handleBackToDashboard} 
                />;
            }
        }

        if (page === 'invite') {
            return <InvitePage onBack={handleBackToDashboard} currentUser={currentUser as Professional} />;
        }
        
        return (
            <>
                 <div className="bg-white shadow-sm rounded-lg p-4 mb-6 flex justify-center items-center space-x-4 no-print">
                    <span className={`font-semibold ${role === 'client' ? 'text-slate-400' : 'text-indigo-600'}`}>プロフェッショナルとして利用</span>
                    <label htmlFor="role-toggle" className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" id="role-toggle" className="sr-only peer" checked={role === 'client'} onChange={() => handleRoleChange(role === 'professional' ? 'client' : 'professional')} />
                        <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                    <span className={`font-semibold ${role === 'professional' ? 'text-slate-400' : 'text-indigo-600'}`}>企業担当者として利用</span>
                </div>
                {role === 'professional' ? (
                    <ProfessionalDashboard
                        currentUser={currentUser as Professional}
                        projects={mockProjects}
                        professionals={mockProfessionals}
                        onSelectProfessional={handleSelectProfessional}
                        onNavigateToInvite={handleNavigateToInvite}
                    />
                ) : (
                    <ClientDashboard
                        professionals={professionalsWithPlatformHistory}
                        onSelectProfessional={handleSelectProfessional}
                    />
                )}
            </>
        );
    };

    return (
        <div className="min-h-screen bg-slate-100 font-sans">
            <Header 
                currentUser={currentUser} 
                onLogout={() => { /* Dummy logout handler */ }}
                onMyPageClick={handleMyPageClick}
                role={role}
            />
            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                   {renderContent()}
                </div>
            </main>
            {scoutingProfessional && (
                 <ScoutModal
                    isOpen={isScoutModalOpen}
                    onClose={handleCloseScoutModal}
                    professional={scoutingProfessional}
                    projects={mockProjects.filter(p => !p.isCompleted)}
                    onSend={handleSendScout}
                />
            )}
        </div>
    );
};

export default App;