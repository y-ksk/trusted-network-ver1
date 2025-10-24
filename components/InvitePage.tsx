import React, { useState } from 'react';
import type { Professional } from '../types';
import ClipboardDocumentIcon from './icons/ClipboardDocumentIcon';
import PaperAirplaneIcon from './icons/PaperAirplaneIcon';

interface InvitePageProps {
  currentUser: Professional;
  onBack: () => void;
}

const InvitePage: React.FC<InvitePageProps> = ({ currentUser, onBack }) => {
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const referralLink = `https://trusted-network.example.com/join?ref=${currentUser.id}-${currentUser.name.replace(/\s/g, '')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      alert(`招待メールを ${email} に送信しました。（シミュレーション）`);
      setEmail('');
    }
  };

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

      <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-slate-800">あなたのネットワークを価値に変えよう</h1>
          <p className="mt-4 text-lg text-slate-600">
            信頼できるご友人・知人を招待して、日本のビジネスを共に加速させませんか？
          </p>
        </div>

        <div className="mt-8 p-6 bg-indigo-50 border border-indigo-200 rounded-lg text-center">
            <h2 className="text-xl font-bold text-indigo-800">紹介インセンティブ</h2>
            <p className="mt-2 text-slate-700">
                招待した方が最初のプロジェクトで稼働すると、<br />
                <span className="font-bold text-indigo-600 text-lg">最初の3ヶ月間の報酬の5%</span>
                があなたに支払われます。
            </p>
        </div>

        <div className="mt-10">
            <h3 className="text-lg font-semibold text-slate-700 mb-2">招待リンクを共有</h3>
            <p className="text-sm text-slate-500 mb-3">このリンク経由で登録されると、自動的にあなたの紹介として記録されます。</p>
            <div className="flex gap-2">
                <input 
                    type="text"
                    readOnly
                    value={referralLink}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md bg-slate-50 text-slate-600 focus:outline-none"
                />
                <button 
                    onClick={handleCopy}
                    className={`w-32 inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white rounded-md transition-all ${copied ? 'bg-green-500 hover:bg-green-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                >
                    <ClipboardDocumentIcon className="w-5 h-5 mr-2" />
                    {copied ? 'コピー完了' : 'コピー'}
                </button>
            </div>
        </div>

        <div className="mt-10 pt-8 border-t">
             <h3 className="text-lg font-semibold text-slate-700 mb-2">メールで招待</h3>
             <p className="text-sm text-slate-500 mb-3">知人のメールアドレスに直接招待状を送信します。</p>
             <form onSubmit={handleSendInvite} className="flex gap-2">
                <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="招待する方のメールアドレス"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
                 <button 
                    type="submit"
                    className="w-40 inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-orange-500 rounded-md hover:bg-orange-600 transition-all"
                >
                    <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                    招待メール送信
                </button>
             </form>
        </div>

      </div>
    </div>
  );
};

export default InvitePage;