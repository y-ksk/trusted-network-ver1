import React from 'react';
import UserGroupIcon from './icons/UserGroupIcon';
import type { Professional, ClientUser, UserRole } from '../types';

interface HeaderProps {
  currentUser: Professional | ClientUser | null;
  onLogout: () => void;
  onMyPageClick: () => void;
  role: UserRole;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout, onMyPageClick, role }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-40 no-print">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <UserGroupIcon className="h-8 w-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-slate-800">
              Trusted Network
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            {currentUser ? (
              <>
                <span className="text-sm font-semibold text-slate-600">ようこそ、{currentUser.name}さん</span>
                 {(role === 'professional' || role === 'client') && (
                  <button
                    onClick={onMyPageClick}
                    className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-all">
                    マイページ
                  </button>
                )}
                <button 
                  onClick={onLogout}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-all">
                  ログアウト
                </button>
              </>
            ) : (
              <>
                <button className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                  ログイン
                </button>
                <button className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all">
                  企業として登録
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
