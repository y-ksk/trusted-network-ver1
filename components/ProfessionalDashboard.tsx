import React, { useState, useMemo, useCallback } from 'react';
import type { Professional, Project, MatchAnalysis, RateType, Skill, Rate, Commitment } from '../types';
import { analyzeMatch } from '../services/geminiService';
import Modal from './Modal';
import SparklesIcon from './icons/SparklesIcon';
import BriefcaseIcon from './icons/BriefcaseIcon';
import UserGroupIcon from './icons/UserGroupIcon';

// --- Re-usable Helper Components ---
const SkillTag: React.FC<{ skill: Skill }> = ({ skill }) => (
    <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full">
        {skill.name} <span className="font-normal text-indigo-600">{skill.level}</span>
    </span>
);

const RateDisplay: React.FC<{ rate?: Rate }> = ({ rate }) => {
    if (!rate) return null;
    const rateTypeLabel = rate.type === 'hourly' ? '時給' : '月給';
    return (
        <span className="text-sm font-semibold text-green-700">
            {rateTypeLabel} {rate.amount.toLocaleString()}円
        </span>
    );
};

const ProjectCard: React.FC<{ project: Project, onSelect: (p: Project) => void, professionals: Professional[] }> = ({ project, onSelect, professionals }) => {
    const teamMembers = project.teamMemberIds?.map(id => professionals.find(p => p.id === id)).filter(Boolean) as Professional[];
    const commitmentText = `${project.commitment.type === 'weekly' ? '週' : '月'}${project.commitment.hours}時間~`;

    return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden cursor-pointer flex flex-col justify-between" onClick={() => onSelect(project)}>
        <div>
            <div className="p-4">
                <div className="flex items-center mb-2">
                    <img className="h-10 w-10 rounded-full object-cover mr-3" src={project.company.logoUrl} alt={project.company.name} />
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">{project.title}</h3>
                        <p className="text-sm text-slate-600">{project.company.name}</p>
                    </div>
                </div>
                <p className="text-sm text-slate-500 my-3 line-clamp-2">{project.description}</p>
                <div className="flex justify-between items-center text-sm text-slate-500">
                    <span><BriefcaseIcon className="w-4 h-4 inline mr-1"/>{project.duration}</span>
                    <span>{commitmentText}</span>
                </div>
                 {teamMembers && teamMembers.length > 0 && (
                    <div className="mt-3 flex items-center">
                        <div className="flex -space-x-2 overflow-hidden">
                            {teamMembers.slice(0, 3).map(member => (
                                <img key={member.id} className="inline-block h-6 w-6 rounded-full ring-2 ring-white" src={member.imageUrl} alt={member.name} title={member.name} />
                            ))}
                        </div>
                        <span className="text-xs text-slate-500 ml-2">
                             {teamMembers.length > 3 ? `${teamMembers.slice(0, 3).map(m => m.name.split(' ')[0]).join(', ')}他` : teamMembers.map(m => m.name.split(' ')[0]).join(', ')}が参加中
                        </span>
                    </div>
                )}
            </div>
            <div className="px-4 pb-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-2">必須スキル</h4>
                <div className="flex flex-wrap gap-1">
                    {project.requiredSkills.map(skill => <SkillTag key={skill.name} skill={skill} />)}
                </div>
            </div>
        </div>
         {project.offeredRate && (
            <div className="px-4 py-2 bg-green-50">
                 <RateDisplay rate={project.offeredRate} />
            </div>
        )}
    </div>
)};

interface ProfessionalDashboardProps {
    currentUser: Professional;
    projects: Project[];
    professionals: Professional[];
    onSelectProfessional: (professional: Professional) => void;
    onNavigateToInvite: () => void;
}

const ProfessionalDashboard: React.FC<ProfessionalDashboardProps> = ({ currentUser, projects, professionals, onSelectProfessional, onNavigateToInvite }) => {
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    
    // --- Search State ---
    const [projSearchTerm, setProjSearchTerm] = useState('');
    const [projSkillFilter, setProjSkillFilter] = useState<string[]>([]);
    const [projCommitmentType, setProjCommitmentType] = useState<Commitment['type'] | ''>('');
    const [projCommitmentHours, setProjCommitmentHours] = useState(0);
    const [projRateTypeFilter, setProjRateTypeFilter] = useState<RateType | ''>('');
    const [projRateAmountFilter, setProjRateAmountFilter] = useState(0);

     // --- Memoized Filter Data ---
    const allProjSkills = useMemo(() => {
        const skills = new Set<string>();
        projects.forEach(p => p.requiredSkills.forEach(s => skills.add(s.name)));
        return Array.from(skills).sort();
    }, [projects]);
    
    // --- Memoized Filtered Results ---
    const filteredProjects = useMemo(() => {
        return projects.filter(proj => {
            const searchTermMatch = proj.title.toLowerCase().includes(projSearchTerm.toLowerCase()) ||
                                  proj.description.toLowerCase().includes(projSearchTerm.toLowerCase());

            const skillMatch = projSkillFilter.length === 0 || projSkillFilter.every(filterSkill =>
                proj.requiredSkills.some(reqSkill => reqSkill.name === filterSkill)
            );

            const commitmentMatch = 
                (projCommitmentType === '' || proj.commitment.type === projCommitmentType) &&
                (projCommitmentHours <= 0 || proj.commitment.hours >= projCommitmentHours);

            const rateMatch = (() => {
                if (!projRateTypeFilter && projRateAmountFilter <= 0) return true;
                if (!proj.offeredRate) return false;
                if (projRateTypeFilter && proj.offeredRate.type !== projRateTypeFilter) return false;
                if (projRateAmountFilter > 0 && proj.offeredRate.amount < projRateAmountFilter) return false;
                return true;
            })();

            return searchTermMatch && skillMatch && commitmentMatch && rateMatch;
        });
    }, [projects, projSearchTerm, projSkillFilter, projCommitmentType, projCommitmentHours, projRateTypeFilter, projRateAmountFilter]);

    // --- Handlers ---
    const handleAnalyzeMatch = useCallback(async (project: Project) => {
        setIsAnalyzing(true);
        setMatchAnalysis(null);
        const result = await analyzeMatch(currentUser, project);
        setMatchAnalysis(result);
        setIsAnalyzing(false);
    }, [currentUser]);

    const handleProjSkillChange = (skill: string) => {
        setProjSkillFilter(prev =>
            prev.includes(skill)
                ? prev.filter(s => s !== skill)
                : [...prev, skill]
        );
    };
    
    const closeProjectModal = () => {
        setSelectedProject(null);
        setMatchAnalysis(null);
    };
    
    const resetProjFilters = () => {
        setProjSearchTerm('');
        setProjSkillFilter([]);
        setProjCommitmentType('');
        setProjCommitmentHours(0);
        setProjRateTypeFilter('');
        setProjRateAmountFilter(0);
    };

    const renderAnalysis = () => {
        if (isAnalyzing) {
            return (
                <div className="text-center p-8">
                    <SparklesIcon className="w-12 h-12 text-indigo-500 animate-pulse mx-auto mb-4" />
                    <p className="text-slate-600">AIがあなたのプロフィールとプロジェクトのマッチ度を分析中です...</p>
                </div>
            );
        }
        if (!matchAnalysis) return null;

        return (
            <div className="mt-6 border-t pt-6 space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center"><SparklesIcon className="w-5 h-5 mr-2 text-indigo-500" /> AIマッチ度分析</h3>
                <div className="text-center bg-indigo-50 p-4 rounded-lg">
                    <p className="text-sm text-indigo-700">マッチスコア</p>
                    <p className="text-5xl font-bold text-indigo-600">{matchAnalysis.matchScore}<span className="text-2xl font-normal">%</span></p>
                </div>
                 <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-slate-700 mb-2">サマリー</h4>
                    <p className="text-sm text-slate-600">{matchAnalysis.summary}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-green-800 mb-2">強み</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-green-700">
                            {matchAnalysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                    </div>
                    <div className="bg-amber-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-amber-800 mb-2">潜在的なギャップ</h4>
                         <ul className="list-disc list-inside space-y-1 text-sm text-amber-700">
                            {matchAnalysis.potentialGaps.map((g, i) => <li key={i}>{g}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        );
    };
    
    const commitmentText = (commitment: Commitment) => `${commitment.type === 'weekly' ? '週' : '月'}${commitment.hours}時間~`;


    return (
        <div>
             <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex justify-between items-center no-print">
                <div>
                     <h2 className="text-xl font-bold text-slate-800">プロジェクトを探す</h2>
                     <p className="text-sm text-slate-500">あなたのスキルに合ったプロジェクトを見つけましょう。</p>
                </div>
                <button 
                    onClick={onNavigateToInvite}
                    className="px-4 py-2 text-sm font-semibold text-white bg-orange-500 rounded-md hover:bg-orange-600 transition-all">
                   知人を招待する
                </button>
            </div>
            {/* Project Search Panel */}
             <div className="bg-white p-4 rounded-lg shadow-sm mb-6 no-print">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="lg:col-span-2">
                        <label htmlFor="proj-search" className="block text-sm font-medium text-slate-700 mb-1">キーワード</label>
                        <input type="text" id="proj-search" value={projSearchTerm} onChange={e => setProjSearchTerm(e.target.value)} placeholder="例: 新規事業, DX支援" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                    </div>
                     <div>
                         <label htmlFor="proj-commitment-type" className="block text-sm font-medium text-slate-700 mb-1">稼働タイプ</label>
                        <select id="proj-commitment-type" value={projCommitmentType} onChange={e => setProjCommitmentType(e.target.value as Commitment['type'] | '')} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
                            <option value="">すべて</option>
                            <option value="weekly">週</option>
                            <option value="monthly">月</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="proj-commitment-hours" className="block text-sm font-medium text-slate-700 mb-1">稼働工数 (以上)</label>
                        <input type="number" id="proj-commitment-hours" value={projCommitmentHours} onChange={e => setProjCommitmentHours(Number(e.target.value))} min="0" placeholder="例: 20" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                    </div>
                     <div>
                        <label htmlFor="proj-rate-type" className="block text-sm font-medium text-slate-700 mb-1">単価タイプ</label>
                        <select id="proj-rate-type" value={projRateTypeFilter} onChange={e => setProjRateTypeFilter(e.target.value as RateType | '')} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
                            <option value="">すべて</option>
                            <option value="hourly">時給</option>
                            <option value="monthly">月給</option>
                        </select>
                    </div>
                </div>
                <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">必須スキル</label>
                    <div className="flex flex-wrap gap-2">
                        {allProjSkills.map(skill => (
                            <button key={skill} onClick={() => handleProjSkillChange(skill)} className={`px-3 py-1 text-xs font-semibold rounded-full border ${projSkillFilter.includes(skill) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                                {skill}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={resetProjFilters} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-200 rounded-md hover:bg-slate-300 transition-all">検索条件をクリア</button>
                </div>
            </div>

            <h3 className="text-lg font-semibold text-slate-700 mb-4">プロジェクト一覧</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map(p => <ProjectCard key={p.id} project={p} onSelect={setSelectedProject} professionals={professionals} />)}
            </div>
            {filteredProjects.length === 0 && <p className="text-center text-slate-500 py-8">条件に合うプロジェクトが見つかりませんでした。</p>}

             <Modal isOpen={!!selectedProject} onClose={closeProjectModal} title={selectedProject?.title || ''}>
               {selectedProject && (
                   <div>
                       <div className="flex items-center mb-4">
                           <img src={selectedProject.company.logoUrl} alt={selectedProject.company.name} className="w-16 h-16 rounded-full mr-4"/>
                           <div>
                               <h3 className="text-xl font-bold">{selectedProject.company.name}</h3>
                               <p className="text-slate-500">{selectedProject.company.industry}</p>
                           </div>
                       </div>
                       <p className="text-slate-600 mb-4">{selectedProject.description}</p>
                       <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                           <div className="bg-slate-100 p-3 rounded-md"><strong>期間:</strong> {selectedProject.duration}</div>
                           <div className="bg-slate-100 p-3 rounded-md"><strong>稼働工数:</strong> {commitmentText(selectedProject.commitment)}</div>
                       </div>
                       {selectedProject.offeredRate && (
                            <div className="bg-green-50 p-3 rounded-md mb-4">
                                <strong>提示単価:</strong> <RateDisplay rate={selectedProject.offeredRate} />
                            </div>
                       )}
                       <h4 className="font-semibold mb-2">必須スキル</h4>
                       <div className="flex flex-wrap gap-2 mb-6">
                           {selectedProject.requiredSkills.map(s => <SkillTag key={s.name} skill={s}/>)}
                       </div>
                       
                        {selectedProject.teamMemberIds && selectedProject.teamMemberIds.length > 0 && (
                            <div className="border-t pt-6 mb-6">
                               <h4 className="font-semibold mb-4 text-slate-800 flex items-center"><UserGroupIcon className="w-5 h-5 mr-2" /> プロジェクトメンバー</h4>
                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                   {selectedProject.teamMemberIds.map(id => {
                                       const member = professionals.find(p => p.id === id);
                                       if (!member) return null;
                                       return (
                                           <div key={member.id} className="flex items-center bg-slate-50 p-3 rounded-lg cursor-pointer hover:bg-slate-100" onClick={() => { closeProjectModal(); onSelectProfessional(member); }}>
                                               <img src={member.imageUrl} alt={member.name} className="w-12 h-12 rounded-full mr-4" />
                                               <div>
                                                   <p className="font-bold text-slate-800">{member.name}</p>
                                                   <p className="text-sm text-slate-500">{member.headline}</p>
                                               </div>
                                           </div>
                                       )
                                   })}
                               </div>
                           </div>
                        )}

                        <div className="mt-8 text-center">
                            <button 
                                onClick={() => handleAnalyzeMatch(selectedProject)}
                                disabled={isAnalyzing}
                                className="inline-flex items-center px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all disabled:bg-indigo-300 disabled:cursor-not-allowed">
                               <SparklesIcon className="w-5 h-5 mr-2" />
                                {isAnalyzing ? '分析中...' : 'AIでマッチ度を分析'}
                            </button>
                        </div>
                        {renderAnalysis()}
                   </div>
               )}
            </Modal>
        </div>
    );
};

export default ProfessionalDashboard;