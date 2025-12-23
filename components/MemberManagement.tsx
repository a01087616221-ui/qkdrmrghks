import React, { useState } from 'react';
import { User } from '../types';

interface MemberManagementProps {
  currentUser: User;
  users: User[];
  onDeleteUser: (userId: string) => void;
  onUpdateUser: (updatedUser: User) => void;
}

const MemberManagement: React.FC<MemberManagementProps> = ({ currentUser, users, onDeleteUser, onUpdateUser }) => {
  // Only '방극환' has delete permissions
  const isAdmin = currentUser.name === '방극환';

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editTeam, setEditTeam] = useState('');
  
  // State for password modal
  const [viewPasswordUser, setViewPasswordUser] = useState<User | null>(null);

  const handleStartEdit = (user: User) => {
    setEditingUserId(user.id);
    setEditTeam(user.team);
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setEditTeam('');
  };

  const handleSaveEdit = (user: User) => {
    if (!editTeam.trim()) {
      alert('소속을 입력해주세요.');
      return;
    }
    onUpdateUser({ ...user, team: editTeam });
    setEditingUserId(null);
  };

  const handleShowPassword = (user: User) => {
    if (isAdmin) {
      setViewPasswordUser(user);
    }
  };

  const closePasswordModal = () => {
    setViewPasswordUser(null);
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          전체 대원 관리 {isAdmin ? '(관리자 모드)' : ''}
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          {isAdmin
            ? '* 관리자(방극환) 권한으로 소방서 직원이 아닌 계정을 가입 해제하거나 비밀번호를 확인할 수 있습니다.'
            : '* 대원 목록입니다. 본인의 소속 정보를 수정할 수 있습니다.'}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">이름</th>
                <th className="px-4 py-3">직급</th>
                <th className="px-4 py-3">소속</th>
                <th className="px-4 py-3 rounded-r-lg text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900 flex items-center gap-2">
                    {user.name}
                    {user.id === currentUser.id && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">나</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{user.role}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {editingUserId === user.id ? (
                      <input 
                        type="text" 
                        value={editTeam} 
                        onChange={(e) => setEditTeam(e.target.value)}
                        className="border border-slate-300 rounded px-2 py-1 w-full text-xs"
                      />
                    ) : (
                      user.team
                    )}
                  </td>
                  <td className="px-4 py-3 text-right flex justify-end gap-2 items-center">
                    {editingUserId === user.id ? (
                      <>
                        <button 
                          onClick={() => handleSaveEdit(user)}
                          className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                        >
                          저장
                        </button>
                        <button 
                          onClick={handleCancelEdit}
                          className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded hover:bg-slate-300"
                        >
                          취소
                        </button>
                      </>
                    ) : (
                      <>
                        {/* Edit Button for Self */}
                        {user.id === currentUser.id && (
                          <button 
                            onClick={() => handleStartEdit(user)}
                            className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200 hover:bg-slate-200"
                          >
                            소속 수정
                          </button>
                        )}

                        {/* Admin Controls */}
                        {isAdmin && (
                          <>
                            <button 
                              onClick={() => handleShowPassword(user)}
                              className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-200 border border-yellow-200"
                              title="비밀번호 확인"
                            >
                              비번
                            </button>
                            {user.id !== currentUser.id && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`${user.name} 님을 정말로 가입 해제하시겠습니까?`)) {
                                    onDeleteUser(user.id);
                                  }
                                }}
                                className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition-colors font-medium border border-red-200"
                              >
                                탈퇴
                              </button>
                            )}
                          </>
                        )}
                      </>
                    )}
                    {!isAdmin && user.id !== currentUser.id && (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Password Modal */}
      {viewPasswordUser && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm flex flex-col items-center">
             <div className="bg-yellow-100 p-3 rounded-full mb-4">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
             </div>
             <h3 className="text-lg font-bold text-slate-800 mb-2">비밀번호 확인</h3>
             <p className="text-sm text-slate-500 mb-6 text-center">
               <span className="font-bold text-slate-800">{viewPasswordUser.name}</span> 대원의 비밀번호입니다.<br/>
               보안에 유의해주세요.
             </p>
             
             <div className="w-full bg-slate-100 border border-slate-200 rounded-lg p-4 mb-6 text-center">
                <span className="font-mono text-2xl font-bold text-orange-600 tracking-wider select-all">
                  {viewPasswordUser.password}
                </span>
             </div>

             <button 
               onClick={closePasswordModal}
               className="w-full bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-700 transition-colors shadow-md"
             >
               확인 완료
             </button>
          </div>
        </div>
      )}
    </>
  );
};

export default MemberManagement;