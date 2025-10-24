import React from 'react';
import type { Professional, UserRole } from '../types';
import StarIcon from './icons/StarIcon';
import DownloadIcon from './icons/DownloadIcon';
import SparklesIcon from './icons/SparklesIcon';
import PencilIcon from './icons/PencilIcon';

interface ProfessionalProfileProps {
  professional: Professional;
  role: UserRole;
  isCurrentUser: boolean;
  onBack?: () => void;
  onScout: (professional: Professional) => void;
}

const SkillTag: React.FC<{ name: string; level: string }> = ({ name, level }) => (
  <span className="inline-block bg-indigo-100 text-indigo-800 text-sm font-medium mr-2 mb-2 px-3 py-1 rounded-full">
    {name} <span className="font-normal text-indigo-600 opacity-75">{level}</span>
  </span>
);

const StarRating: React.FC<{ rating: number; }> = ({ rating }) => {
    return (
        <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className={`w-5 h-5 ${i < Math.round(rating) ? 'text-amber-400' : 'text-slate-300'}`} />
            ))}
        </div>
    );
};


const ProfessionalProfile: React.FC<ProfessionalProfileProps> = ({ professional, role, onBack, onScout, isCurrentUser }) => {

    const handlePrint = () => {
        window.print();
    }

    const commitmentText = `${professional.commitment.type === 'weekly' ? '週' : '月'}あたり${professional.commitment.hours}時間以上`;

    return (
    <div id="profile-page">
      {onBack && role === 'client' && (
          <div className="mb-6 no-print">
            <button
              onClick={onBack}
              className="inline-flex items-center text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
              一覧に戻る
            </button>
          </div>
      )}

      <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row items-start mb-8">
          <img src={professional.imageUrl} alt={professional.name} className="w-32 h-32 rounded-full mr-8 mb-4 md:mb-0 object-cover border-4 border-slate-100"/>
          <div className="flex-grow">
            <h1 className="text-3xl font-extrabold text-slate-800">{professional.name}</h1>
            <p className="text-lg text-indigo-600 font-semibold mt-1">{professional.headline}</p>
            <div className="mt-4 flex flex-wrap text-sm text-slate-500">
                <span className="mr-6 mb-2"><strong>経験年数:</strong> {professional.experienceYears}年</span>
                <span className="mr-6 mb-2"><strong>希望稼働工数:</strong> {commitmentText}</span>
                 {professional.desiredRate && (
                    <span className="text-green-700 font-bold">
                        <strong>希望単価:</strong> {professional.desiredRate.type === 'hourly' ? '時給' : '月給'} {professional.desiredRate.amount.toLocaleString()}円
                    </span>
                 )}
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 no-print mt-4 md:mt-0 self-start">
            {role === 'client' && !isCurrentUser && (
                 <button onClick={() => onScout(professional)} className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-orange-500 rounded-md hover:bg-orange-600 transition-all">
                    <SparklesIcon className="w-5 h-5 mr-2" />
                    スカウトを送る
                </button>
            )}
            {isCurrentUser && (
              <>
                 <button className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-all">
                    <PencilIcon className="w-5 h-5 mr-2" />
                    プロフィールを編集
                </button>
                <button onClick={handlePrint} className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all">
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    プロフィールをPDF保存
                </button>
              </>
            )}
           </div>
        </header>

        {/* Contact Info - for print only */}
        <div className="hidden print:block mb-6 border-b pb-4">
             <h2 className="text-xl font-bold mb-2">基本情報</h2>
             <p><strong>Email:</strong> {professional.email}</p>
             <p><strong>電話番号:</strong> {professional.phone}</p>
             <p><strong>所在地:</strong> {professional.address}</p>
        </div>


        {/* Bio Section */}
        <section className="mb-8">
            <h2 className="text-xl font-bold text-slate-800 border-b-2 border-indigo-200 pb-2 mb-4">自己PR</h2>
            <p className="text-slate-600 whitespace-pre-line">{professional.bio}</p>
        </section>

        {/* Work History Section */}
        <section className="mb-8">
            <h2 className="text-xl font-bold text-slate-800 border-b-2 border-indigo-200 pb-2 mb-4">職務経歴</h2>
            <div className="space-y-6">
                {professional.workHistory.map((job, index) => (
                    <div key={index} className="relative pl-6 before:content-[''] before:absolute before:left-1.5 before:top-1.5 before:w-2 before:h-2 before:bg-indigo-500 before:rounded-full before:ring-4 before:ring-indigo-100">
                        <div className="flex justify-between items-baseline">
                             <h3 className="text-lg font-semibold text-slate-700">{job.title}</h3>
                             <p className="text-sm text-slate-500">{job.startDate} ~ {job.endDate}</p>
                        </div>
                        <p className="text-md text-slate-600">{job.company}</p>
                        {job.isPlatformProject && (
                            <div className="mt-1 inline-flex items-center bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full">
                               <SparklesIcon className="w-3 h-3 mr-1"/> Trusted Network上のプロジェクト: {job.projectName}
                            </div>
                        )}
                        <p className="mt-2 text-sm text-slate-500 whitespace-pre-line">{job.description}</p>
                    </div>
                ))}
            </div>
        </section>

        {/* Skills Section */}
        <section className="mb-8">
             <h2 className="text-xl font-bold text-slate-800 border-b-2 border-indigo-200 pb-2 mb-4">スキルセット</h2>
             <div className="flex flex-wrap">
                 {professional.skills.map(skill => <SkillTag key={skill.name} name={skill.name} level={skill.level} />)}
             </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Education Section */}
            <section>
                 <h2 className="text-xl font-bold text-slate-800 border-b-2 border-indigo-200 pb-2 mb-4">学歴</h2>
                 <div className="space-y-4">
                     {professional.education.map((edu, index) => (
                        <div key={index}>
                            <h3 className="font-semibold text-slate-700">{edu.school}</h3>
                            <p className="text-sm text-slate-500">{edu.degree}, {edu.field} ({edu.startYear} - {edu.endYear})</p>
                        </div>
                     ))}
                 </div>
            </section>
            {/* Certifications Section */}
            <section>
                 <h2 className="text-xl font-bold text-slate-800 border-b-2 border-indigo-200 pb-2 mb-4">資格</h2>
                 <div className="space-y-4">
                     {professional.certifications.map((cert, index) => (
                         <div key={index}>
                            <h3 className="font-semibold text-slate-700">{cert.name}</h3>
                            <p className="text-sm text-slate-500">{cert.issuer}, {cert.year}年</p>
                        </div>
                     ))}
                 </div>
            </section>
        </div>

        {/* Reviews Section - Only for clients */}
        {role === 'client' && professional.reviews && professional.reviews.length > 0 && (
            <section className="mt-8 pt-8 border-t no-print">
                 <h2 className="text-xl font-bold text-slate-800 border-b-2 border-amber-200 pb-2 mb-4">クライアント・メンバーからの評価 (非公開)</h2>
                 <div className="space-y-6">
                    {professional.reviews.map(review => (
                        <div key={review.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                             <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="font-bold text-slate-800">{review.reviewerName}</p>
                                    <p className="text-xs text-slate-500">{review.reviewerTitle}, {review.reviewerCompany}</p>
                                    <p className="text-xs text-slate-500 mt-1">プロジェクト:「{review.projectName}」</p>
                                </div>
                                <StarRating rating={review.rating} />
                            </div>
                            <p className="text-sm text-slate-600 italic">"{review.comment}"</p>
                        </div>
                    ))}
                 </div>
            </section>
        )}

      </div>
    </div>
  );
};

export default ProfessionalProfile;
