import React from 'react';
import type { Project } from '../types';
import PencilIcon from './icons/PencilIcon';

interface ProjectManagementProps {
  projects: Project[];
}

const ProjectManagement: React.FC<ProjectManagementProps> = ({ projects }) => {
  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case '募集中':
        return 'bg-green-100 text-green-800';
      case '選考中':
        return 'bg-blue-100 text-blue-800';
      case '充足済み':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">プロジェクト管理</h2>
        <button className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all">
          新規プロジェクトを作成
        </button>
      </div>
      <div className="space-y-4">
        {projects.map((project) => (
          <div key={project.id} className="border border-slate-200 rounded-lg p-4 flex justify-between items-center hover:bg-slate-50">
            <div>
              <h3 className="font-bold text-slate-800">{project.title}</h3>
              <p className="text-sm text-slate-500">{project.company.name}</p>
               <span className={`text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full mt-2 inline-block ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
            </div>
            <div className="flex items-center space-x-2">
                <button className="px-3 py-1 text-sm font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200">
                    進捗を見る
                </button>
                 <button className="p-2 text-slate-500 hover:text-indigo-600">
                    <PencilIcon className="w-5 h-5" />
                </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-center text-slate-500 py-8">まだプロジェクトがありません。</p>
        )}
      </div>
    </div>
  );
};

export default ProjectManagement;
