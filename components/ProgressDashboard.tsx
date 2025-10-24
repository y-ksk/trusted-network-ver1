import React, { useState, useMemo } from 'react';
import type { Project, Application, Professional } from '../types';

interface ProgressDashboardProps {
  projects: Project[];
  applications: Application[];
  professionals: Professional[];
}

const SERVICE_FEE_RATE = 0.20; // 20%

const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ projects, applications, professionals }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(projects.length > 0 ? projects[0].id : null);

  const selectedProject = useMemo(() => {
    return projects.find(p => p.id === selectedProjectId);
  }, [selectedProjectId, projects]);

  const projectApplications = useMemo(() => {
    if (!selectedProjectId) return [];
    return applications.filter(app => app.projectId === selectedProjectId);
  }, [selectedProjectId, applications]);

  const stats = useMemo(() => {
    const hiredProfessionals = projectApplications.filter(app => app.status === '稼働中');
    const totalProfessionalCost = hiredProfessionals.reduce((total, app) => {
      const rate = selectedProject?.offeredRate;
      if (rate) {
        // Simple monthly calculation for demo purposes
        const monthlyCost = rate.type === 'hourly' ? rate.amount * 160 : rate.amount;
        return total + monthlyCost;
      }
      return total;
    }, 0);

    const serviceFee = totalProfessionalCost * SERVICE_FEE_RATE;
    const totalCost = totalProfessionalCost + serviceFee;

    return {
      totalApplicants: projectApplications.length,
      interviewing: projectApplications.filter(app => app.status === '面接中').length,
      hired: hiredProfessionals.length,
      totalProfessionalCost,
      serviceFee,
      totalCost,
    };
  }, [projectApplications, selectedProject]);

  const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-slate-50 p-4 rounded-lg text-center">
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <p className="text-3xl font-bold text-slate-800">{value}</p>
    </div>
  );

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">進捗管理</h2>
      <p className="text-sm text-slate-500 mb-6">プロジェクトごとの応募状況とコストを管理します。</p>

      <div>
        <label htmlFor="project-select" className="block text-sm font-medium text-slate-700 mb-1">プロジェクトを選択</label>
        <select
          id="project-select"
          value={selectedProjectId || ''}
          onChange={(e) => setSelectedProjectId(Number(e.target.value))}
          className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm mb-6"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>
      </div>

      {selectedProject ? (
        <>
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <StatCard title="総応募数" value={stats.totalApplicants} />
            <StatCard title="面接中" value={stats.interviewing} />
            <StatCard title="稼働中" value={stats.hired} />
          </div>
          
          {/* Cost Section */}
           <div className="mb-8">
                <h3 className="text-lg font-bold text-slate-800 mb-4">コスト分析 (月額)</h3>
                <div className="bg-slate-50 p-6 rounded-lg space-y-4">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">プロフェッショナル報酬</span>
                        <span className="font-semibold text-slate-800">{stats.totalProfessionalCost.toLocaleString()}円</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">サービス手数料 (20%)</span>
                        <span className="font-semibold text-slate-800">{stats.serviceFee.toLocaleString()}円</span>
                    </div>
                    <div className="border-t my-2"></div>
                    <div className="flex justify-between items-center font-bold text-lg">
                        <span className="text-slate-800">トータルコスト</span>
                        <span className="text-indigo-600">{stats.totalCost.toLocaleString()}円</span>
                    </div>
                </div>
           </div>


          {/* Applicants List */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">応募者一覧</h3>
            <div className="space-y-3">
              {projectApplications.map(app => {
                const professional = professionals.find(p => p.id === app.professionalId);
                if (!professional) return null;
                return (
                  <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
                    <div className="flex items-center">
                      <img src={professional.imageUrl} alt={professional.name} className="w-12 h-12 rounded-full mr-4"/>
                      <div>
                        <p className="font-bold text-slate-800">{professional.name}</p>
                        <p className="text-sm text-slate-500">{professional.headline}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded-full">{app.status}</span>
                      <p className="text-xs text-slate-400 mt-1">応募日: {app.appliedDate}</p>
                    </div>
                  </div>
                )
              })}
              {projectApplications.length === 0 && (
                <p className="text-center text-slate-500 py-4">まだ応募者がいません。</p>
              )}
            </div>
          </div>
        </>
      ) : (
        <p className="text-center text-slate-500 py-8">表示するプロジェクトが選択されていません。</p>
      )}
    </div>
  );
};

export default ProgressDashboard;
