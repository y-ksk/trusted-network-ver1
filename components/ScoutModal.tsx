import React, { useState, useEffect, useCallback } from 'react';
import Modal from './Modal';
import type { Professional, Project } from '../types';
import { generateScoutMessage } from '../services/geminiService';
import SparklesIcon from './icons/SparklesIcon';

interface ScoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  professional: Professional;
  projects: Project[];
  onSend: (message: string) => void;
}

const ScoutModal: React.FC<ScoutModalProps> = ({ isOpen, onClose, professional, projects, onSend }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateMessage = useCallback(async () => {
    if (!selectedProjectId) return;
    const project = projects.find(p => p.id === selectedProjectId);
    if (!project) return;

    setIsGenerating(true);
    setMessage('');
    const generatedMessage = await generateScoutMessage(professional, project);
    setMessage(generatedMessage);
    setIsGenerating(false);
  }, [selectedProjectId, professional, projects]);

  useEffect(() => {
    if (selectedProjectId) {
      handleGenerateMessage();
    } else {
        setMessage('');
    }
  }, [selectedProjectId, handleGenerateMessage]);
  
  useEffect(() => {
      if (isOpen && projects.length > 0) {
          setSelectedProjectId(projects[0].id);
      } else {
          setSelectedProjectId(null);
      }
  }, [isOpen, projects]);


  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`"${professional.name}"さんへのスカウト`}>
      <div className="space-y-4">
        <div>
          <label htmlFor="project-select" className="block text-sm font-medium text-slate-700 mb-1">
            募集プロジェクトを選択
          </label>
          <select
            id="project-select"
            value={selectedProjectId || ''}
            onChange={(e) => setSelectedProjectId(Number(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
            <div className="flex justify-between items-center mb-1">
                <label htmlFor="scout-message" className="block text-sm font-medium text-slate-700">
                    スカウトメッセージ
                </label>
                 <button 
                    onClick={handleGenerateMessage}
                    disabled={isGenerating || !selectedProjectId}
                    className="flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                    <SparklesIcon className="w-4 h-4 mr-1" />
                    AIで再生成
                </button>
            </div>
           
            <div className="relative w-full">
                 <textarea
                    id="scout-message"
                    rows={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="プロジェクトを選択すると、AIがメッセージを自動生成します。"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm disabled:bg-slate-50"
                    disabled={isGenerating}
                />
                {isGenerating && (
                    <div className="absolute inset-0 bg-white bg-opacity-75 flex flex-col justify-center items-center">
                        <SparklesIcon className="w-10 h-10 text-indigo-500 animate-pulse" />
                        <p className="mt-2 text-sm text-slate-600 font-semibold">AIがメッセージを生成中です...</p>
                    </div>
                )}
            </div>
        </div>
        <div className="flex justify-end space-x-4 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-all"
          >
            キャンセル
          </button>
          <button
            onClick={handleSend}
            disabled={!message.trim() || isGenerating}
            className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all disabled:bg-indigo-300 disabled:cursor-not-allowed"
          >
            送信する
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ScoutModal;
