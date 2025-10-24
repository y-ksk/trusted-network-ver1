import React, { useState, useMemo } from 'react';
import type { Professional, RateType, Skill, Rate, Testimonial, Commitment } from '../types';
import StarIcon from './icons/StarIcon';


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

const StarRating: React.FC<{ rating: number; reviewCount: number }> = ({ rating, reviewCount }) => {
    const roundedRating = Math.round(rating);
    if (reviewCount === 0) {
        return <span className="text-xs text-slate-400 mt-1">評価なし</span>;
    }
    return (
        <div className="flex items-center mt-1">
            {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className={`w-4 h-4 ${i < roundedRating ? 'text-amber-400' : 'text-slate-300'}`} />
            ))}
            {reviewCount > 0 && (
                <span className="text-xs text-slate-500 ml-1.5 font-semibold">
                    {rating.toFixed(1)}
                    <span className="font-normal"> ({reviewCount}件)</span>
                </span>
            )}
        </div>
    );
};

const ProfessionalCard: React.FC<{ professional: Professional, onSelect: (p: Professional) => void }> = ({ professional, onSelect }) => {
    const testimonials = professional.testimonials || [];
    const reviewCount = (professional.reviews || []).length;
    const avgRating = reviewCount > 0
        ? (professional.reviews || []).reduce((acc, r) => acc + r.rating, 0) / reviewCount
        : 0;

    const commitmentText = `${professional.commitment.type === 'weekly' ? '週' : '月'}${professional.commitment.hours}時間~`;

    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden cursor-pointer flex flex-col justify-between" onClick={() => onSelect(professional)}>
            <div>
                <div className="flex items-center p-4">
                    <img className="h-20 w-20 rounded-full object-cover" src={professional.imageUrl} alt={professional.name} />
                    <div className="ml-4">
                        <h3 className="text-lg font-bold text-slate-800">{professional.name}</h3>
                        <p className="text-sm text-slate-600">{professional.headline}</p>
                        <StarRating rating={avgRating} reviewCount={reviewCount} />
                        <p className="text-xs text-slate-500 mt-1">{professional.experienceYears}年の経験 | {commitmentText}</p>
                    </div>
                </div>
                <div className="px-4 pb-4">
                    <h4 className="text-sm font-semibold text-slate-700 mb-2">トップスキル</h4>
                    <div className="flex flex-wrap gap-1">
                        {professional.skills.slice(0, 3).map(skill => <SkillTag key={skill.name} skill={skill} />)}
                    </div>
                </div>
            </div>
            {professional.desiredRate && (
                <div className="px-4 py-2 bg-green-50">
                    <RateDisplay rate={professional.desiredRate} />
                </div>
            )}
        </div>
    );
};


interface ClientDashboardProps {
    professionals: Professional[];
    onSelectProfessional: (professional: Professional) => void;
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ professionals, onSelectProfessional }) => {
    // --- Search State ---
    const [proSearchTerm, setProSearchTerm] = useState('');
    const [proSkillFilter, setProSkillFilter] = useState<string[]>([]);
    const [proExpFilter, setProExpFilter] = useState(0);
    const [proCommitmentType, setProCommitmentType] = useState<Commitment['type'] | ''>('');
    const [proCommitmentHours, setProCommitmentHours] = useState(0);
    const [proRateTypeFilter, setProRateTypeFilter] = useState<RateType | ''>('');
    const [proRateAmountFilter, setProRateAmountFilter] = useState(0);

    // --- Memoized Filter Data ---
    const allProSkills = useMemo(() => {
        const skills = new Set<string>();
        professionals.forEach(p => p.skills.forEach(s => skills.add(s.name)));
        return Array.from(skills).sort();
    }, [professionals]);

    // --- Memoized Filtered Results ---
    const filteredProfessionals = useMemo(() => {
        return professionals.filter(pro => {
            const searchTermMatch = pro.name.toLowerCase().includes(proSearchTerm.toLowerCase()) ||
                                  pro.headline.toLowerCase().includes(proSearchTerm.toLowerCase()) ||
                                  pro.bio.toLowerCase().includes(proSearchTerm.toLowerCase());
            
            const skillMatch = proSkillFilter.length === 0 || proSkillFilter.every(filterSkill => 
                pro.skills.some(proSkill => proSkill.name === filterSkill)
            );

            const expMatch = pro.experienceYears >= proExpFilter;
            
            const commitmentMatch = 
                (proCommitmentType === '' || pro.commitment.type === proCommitmentType) &&
                (proCommitmentHours <= 0 || pro.commitment.hours >= proCommitmentHours);

            const rateMatch = (() => {
                if (!proRateTypeFilter && proRateAmountFilter <= 0) return true;
                if (!pro.desiredRate) return false;
                if (proRateTypeFilter && pro.desiredRate.type !== proRateTypeFilter) return false;
                if (proRateAmountFilter > 0 && pro.desiredRate.amount > proRateAmountFilter) return false;
                return true;
            })();

            return searchTermMatch && skillMatch && expMatch && rateMatch && commitmentMatch;
        });
    }, [professionals, proSearchTerm, proSkillFilter, proExpFilter, proRateTypeFilter, proRateAmountFilter, proCommitmentType, proCommitmentHours]);

    // --- Handlers ---
    const handleProSkillChange = (skill: string) => {
        setProSkillFilter(prev =>
            prev.includes(skill)
                ? prev.filter(s => s !== skill)
                : [...prev, skill]
        );
    };

    const resetProFilters = () => {
        setProSearchTerm('');
        setProSkillFilter([]);
        setProExpFilter(0);
        setProCommitmentType('');
        setProCommitmentHours(0);
        setProRateTypeFilter('');
        setProRateAmountFilter(0);
    };

    return (
         <div>
            <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex justify-between items-center no-print">
                <div>
                     <h2 className="text-xl font-bold text-slate-800">プロフェッショナルを探す</h2>
                     <p className="text-sm text-slate-500">プロジェクトに最適な人材を見つけましょう。</p>
                </div>
            </div>
             {/* Professional Search Panel */}
             <div className="bg-white p-4 rounded-lg shadow-sm mb-6 no-print">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="lg:col-span-2">
                        <label htmlFor="pro-search" className="block text-sm font-medium text-slate-700 mb-1">キーワード</label>
                        <input type="text" id="pro-search" value={proSearchTerm} onChange={e => setProSearchTerm(e.target.value)} placeholder="例: CTO, SaaS" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                    </div>
                    <div>
                        <label htmlFor="pro-exp" className="block text-sm font-medium text-slate-700 mb-1">経験年数 (以上)</label>
                        <input type="number" id="pro-exp" value={proExpFilter} onChange={e => setProExpFilter(Number(e.target.value))} min="0" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                    </div>
                     <div>
                         <label htmlFor="pro-commitment-type" className="block text-sm font-medium text-slate-700 mb-1">稼働タイプ</label>
                        <select id="pro-commitment-type" value={proCommitmentType} onChange={e => setProCommitmentType(e.target.value as Commitment['type'] | '')} className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
                            <option value="">すべて</option>
                            <option value="weekly">週</option>
                            <option value="monthly">月</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="pro-commitment-hours" className="block text-sm font-medium text-slate-700 mb-1">稼働工数 (以上)</label>
                        <input type="number" id="pro-commitment-hours" value={proCommitmentHours} onChange={e => setProCommitmentHours(Number(e.target.value))} min="0" placeholder="例: 20" className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"/>
                    </div>
                </div>
                <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">スキル</label>
                    <div className="flex flex-wrap gap-2">
                        {allProSkills.map(skill => (
                            <button key={skill} onClick={() => handleProSkillChange(skill)} className={`px-3 py-1 text-xs font-semibold rounded-full border ${proSkillFilter.includes(skill) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                                {skill}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={resetProFilters} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-200 rounded-md hover:bg-slate-300 transition-all">検索条件をクリア</button>
                </div>
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-4">プロフェッショナル一覧</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProfessionals.map(p => <ProfessionalCard key={p.id} professional={p} onSelect={onSelectProfessional} />)}
            </div>
            {filteredProfessionals.length === 0 && <p className="text-center text-slate-500 py-8">条件に合うプロフェッショナルが見つかりませんでした。</p>}
        </div>
    );
};

export default ClientDashboard;