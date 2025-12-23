import React, { useState, useMemo } from 'react';
import { User, ScheduleEntry, ScheduleType, DailyStaffStatus } from './types';
import { MOCK_USERS, INITIAL_SCHEDULES, MIN_REQUIRED_STAFF } from './constants';
import Login from './components/Login';
import ScheduleForm from './components/ScheduleForm';
import MemberManagement from './components/MemberManagement';

const App: React.FC = () => {
  // Manage users as state
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [schedules, setSchedules] = useState<ScheduleEntry[]>(INITIAL_SCHEDULES);
  const [showForm, setShowForm] = useState(false);
  
  // State for showing schedule details
  const [selectedScheduleForDetail, setSelectedScheduleForDetail] = useState<ScheduleEntry | null>(null);
  
  // Helper to get local date string YYYY-MM-DD
  const getLocalDateString = (date: Date = new Date()) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedDateForForm, setSelectedDateForForm] = useState(getLocalDateString());

  // Calendar State
  const [viewDate, setViewDate] = useState(new Date());

  // Dynamic Total Staff Count
  const currentTotalStaff = users.length;

  // Helpers for Calendar
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setViewDate(new Date());
  };

  // Helper for Badge Short Code
  const getTypeShortCode = (type: ScheduleType) => {
    switch (type) {
      case ScheduleType.VACATION: return '연';
      case ScheduleType.BUSINESS_TRIP: return '출';
      case ScheduleType.EDUCATION: return '교';
      case ScheduleType.JOINT: return '합';
      case ScheduleType.FIELD: return '현';
      case ScheduleType.SICK_LEAVE: return '병';
      case ScheduleType.OFF_DUTY: return '비';
      default: return type[0];
    }
  };

  // Helper for Badge Color
  const getTypeColorClass = (type: ScheduleType) => {
     switch (type) {
       case ScheduleType.VACATION: return 'bg-blue-500';
       case ScheduleType.BUSINESS_TRIP: return 'bg-purple-500';
       case ScheduleType.EDUCATION: return 'bg-green-500';
       case ScheduleType.SICK_LEAVE: return 'bg-red-500';
       case ScheduleType.JOINT: return 'bg-indigo-500';
       case ScheduleType.FIELD: return 'bg-emerald-500';
       default: return 'bg-slate-500';
     }
  };

  // Generate Calendar Grid Data
  const calendarGrid = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const grid = [];
    // Empty slots
    for (let i = 0; i < firstDay; i++) {
      grid.push(null);
    }
    // Days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      grid.push(dateStr);
    }
    return grid;
  }, [viewDate]);

  // Calculate stats
  const monthlyStats = useMemo(() => {
    return calendarGrid.map(date => {
      if (!date) return null;
      const entries = schedules.filter(s => s.date === date);
      const onLeaveCount = entries.length;
      const workingCount = currentTotalStaff - onLeaveCount;
      return {
        date,
        totalStaff: currentTotalStaff,
        onLeave: onLeaveCount,
        working: workingCount,
        isUnderstaffed: workingCount < MIN_REQUIRED_STAFF,
        absenteeNames: entries.map(e => e.userName)
      } as DailyStaffStatus;
    });
  }, [calendarGrid, schedules, currentTotalStaff]);

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleRegister = (newUser: User) => {
    setUsers([...users, newUser]);
  };

  // Update user info
  const handleUpdateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    // If current user is updated, update the session as well
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));
    setSchedules(prevSchedules => prevSchedules.filter(s => s.userId !== userId));
  };

  const handleDateClick = (date: string) => {
    setSelectedDateForForm(date);
    setShowForm(true);
  };

  // Click on a badge to view details
  const handleScheduleClick = (e: React.MouseEvent, schedule: ScheduleEntry) => {
    e.stopPropagation(); // Prevent opening the add form
    setSelectedScheduleForDetail(schedule);
  };

  // Main Logic to Add Schedule - UPDATED to allow multiple entries and custom names
  const handleAddSchedule = (date: string, type: ScheduleType, description: string, time: string | undefined, customName: string) => {
    if (!currentUser) return;

    // Check staffing warning - ONLY if we have enough staff to begin with
    if (currentTotalStaff >= MIN_REQUIRED_STAFF) {
      const entriesOnDate = schedules.filter(s => s.date === date);
      const workingOnDate = currentTotalStaff - entriesOnDate.length;
      
      if (workingOnDate <= MIN_REQUIRED_STAFF) {
        const proceed = window.confirm(
          `[인원 부족 경고]\n해당 날짜(${date})의 잔류 인원이 ${workingOnDate}명입니다.\n휴가를 등록하면 최소 근무 인원(${MIN_REQUIRED_STAFF}명) 미만이 됩니다.\n그래도 등록하시겠습니까?`
        );
        if (!proceed) return;
      }
    }

    const newEntry: ScheduleEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      userName: customName, // Use the custom name from form
      date,
      time,
      type,
      description,
    };

    // Add new entry (append)
    setSchedules([...schedules, newEntry]);
    
    // Ensure form closes
    setShowForm(false);
  };

  const handleDeleteSchedule = (id: string) => {
    if (!window.confirm('일정을 삭제하시겠습니까?')) return;
    setSchedules(schedules.filter(s => s.id !== id));
    setSelectedScheduleForDetail(null); // Close modal if open
  };

  // Filter schedules for "Today's List"
  const todayStr = getLocalDateString();
  const todaySchedules = schedules.filter(s => s.date === todayStr);

  if (!currentUser) {
    return (
      <Login 
        users={users} 
        onLogin={setCurrentUser} 
        onRegister={handleRegister} 
      />
    );
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth() + 1;

  return (
    <div className="min-h-screen bg-slate-100 pb-20 font-sans">
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
            </svg>
            <span className="font-bold text-xl tracking-tight hidden sm:block">FireStation Guardian</span>
            <span className="font-bold text-lg tracking-tight sm:hidden">FS Guardian</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium">{currentUser.name} {currentUser.role}</div>
              <div className="text-xs text-slate-400">{currentUser.team}</div>
            </div>
            <button 
              onClick={handleLogout}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-sm transition-colors border border-slate-700"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {year}년 {month}월 근무표
              </h2>
              <div className="flex items-center gap-2">
                <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button onClick={handleToday} className="text-xs font-bold text-orange-600 hover:bg-orange-50 px-3 py-1 rounded-md border border-orange-200 transition-colors">
                  오늘
                </button>
                <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden font-sans">
              {['일', '월', '화', '수', '목', '금', '토'].map((day, idx) => (
                <div key={day} className={`bg-slate-50 py-2 text-center text-xs font-bold ${idx === 0 ? 'text-red-500' : idx === 6 ? 'text-blue-500' : 'text-slate-600'}`}>
                  {day}
                </div>
              ))}
              
              {monthlyStats.map((stat, index) => {
                if (!stat) return <div key={`empty-${index}`} className="bg-white min-h-[120px]" />;
                
                const dateNum = parseInt(stat.date.split('-')[2]);
                const isToday = getLocalDateString() === stat.date;
                const daySchedules = schedules.filter(s => s.date === stat.date);
                
                let bgColor = "bg-white hover:bg-slate-50";
                if (stat.isUnderstaffed) bgColor = "bg-red-50 hover:bg-red-100";
                else if (stat.working === MIN_REQUIRED_STAFF) bgColor = "bg-yellow-50 hover:bg-yellow-100";

                return (
                  <div 
                    key={stat.date}
                    onClick={() => handleDateClick(stat.date)}
                    className={`min-h-[120px] p-1.5 flex flex-col cursor-pointer transition-all border-b border-r ${bgColor} ${
                      isToday ? 'ring-2 ring-inset ring-orange-400 bg-orange-50' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <span className={`text-sm ${isToday ? 'text-orange-600 font-extrabold' : 'text-slate-700 font-semibold'}`}>
                        {dateNum}
                      </span>
                      {stat.onLeave > 0 && (
                        <span className="text-[10px] font-bold text-slate-400 bg-white px-1 rounded border border-slate-100">
                          -{stat.onLeave}명
                        </span>
                      )}
                    </div>
                    
                    {/* Render Badges for Schedules */}
                    <div className="flex flex-col gap-1 overflow-y-auto max-h-[85px] scrollbar-thin scrollbar-thumb-slate-200">
                      {daySchedules.map((s, i) => {
                        let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
                        if(s.type === ScheduleType.VACATION) badgeStyle = 'bg-blue-100 text-blue-800 border-blue-200';
                        else if(s.type === ScheduleType.BUSINESS_TRIP) badgeStyle = 'bg-purple-100 text-purple-800 border-purple-200';
                        else if(s.type === ScheduleType.SICK_LEAVE) badgeStyle = 'bg-red-100 text-red-800 border-red-200';
                        else if(s.type === ScheduleType.EDUCATION) badgeStyle = 'bg-green-100 text-green-800 border-green-200';
                        
                        // Joint/Field specific styling
                        if(s.type === ScheduleType.JOINT) badgeStyle = 'bg-indigo-100 text-indigo-800 border-indigo-200 ring-1 ring-indigo-300';
                        if(s.type === ScheduleType.FIELD) badgeStyle = 'bg-emerald-100 text-emerald-800 border-emerald-200 ring-1 ring-emerald-300';

                        // Display Text Logic
                        let displayText = '';
                        if (s.type === ScheduleType.JOINT || s.type === ScheduleType.FIELD) {
                          displayText = s.type;
                        } else {
                          displayText = s.description.includes('기타') ? s.description.replace('[기타] ', '') : s.description || s.type;
                        }

                        return (
                          <div 
                            key={i} 
                            onClick={(e) => handleScheduleClick(e, s)}
                            className={`text-[10px] px-1.5 py-1 rounded border ${badgeStyle} shadow-sm flex flex-col justify-center leading-tight hover:brightness-95 transition-all`}
                          >
                             <div className="flex items-center gap-1.5 mb-0.5">
                               <span className={`flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold shrink-0 text-white shadow-sm ${getTypeColorClass(s.type)}`}>
                                 {getTypeShortCode(s.type)}
                               </span>
                               <span className="font-bold truncate">{s.userName}</span>
                               {s.time && <span className="font-mono text-[9px] opacity-80 bg-white/50 px-0.5 rounded">{s.time}</span>}
                             </div>
                             <div className="truncate opacity-90 text-[9px] font-medium pl-0.5">
                               {displayText}
                             </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <button 
                onClick={() => {
                  setSelectedDateForForm(getLocalDateString());
                  setShowForm(true);
                }}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mb-3 active:scale-[0.98]"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                오늘 일정 등록
              </button>
              <p className="text-xs text-slate-400 text-center">
                * 달력의 날짜를 클릭하여 특정일의 일정을 등록할 수 있습니다.
              </p>
            </div>
            
             <MemberManagement 
                currentUser={currentUser} 
                users={users} 
                onDeleteUser={handleDeleteUser}
                onUpdateUser={handleUpdateUser}
            />
          </div>
        </div>

        {/* List View - Changed to Today's List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
             <svg className="w-5 h-5 mr-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
             </svg>
             금일 일정 목록 ({todayStr})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todaySchedules.length === 0 ? (
               <div className="col-span-full py-10 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                 금일 등록된 일정이 없습니다.
               </div>
            ) : (
              todaySchedules.map((schedule) => (
                <div key={schedule.id} onClick={(e) => handleScheduleClick(e, schedule)} className="border border-slate-200 rounded-lg p-3 bg-white hover:shadow-md transition-all flex justify-between items-start group cursor-pointer">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        schedule.type === ScheduleType.VACATION ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                      }`}>{schedule.type}</span>
                      <span className="text-sm font-bold text-slate-800">{schedule.userName}</span>
                    </div>
                    <div className="text-xs text-slate-600 font-mono">{schedule.date} {schedule.time && <span className="text-orange-600 font-bold">• {schedule.time}</span>}</div>
                    <div className="text-sm text-slate-700 mt-1 line-clamp-1">{schedule.description}</div>
                  </div>
                  {schedule.userId === currentUser.id && (
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteSchedule(schedule.id); }} className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                      삭제
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Add Schedule Modal */}
      {showForm && (
        <ScheduleForm 
          currentUser={currentUser} 
          selectedDate={selectedDateForForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleAddSchedule}
        />
      )}

      {/* Schedule Detail Modal */}
      {selectedScheduleForDetail && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative">
            <button 
              onClick={() => setSelectedScheduleForDetail(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 p-1 bg-slate-100 rounded-full transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            <div className={`h-2 w-full ${
              selectedScheduleForDetail.type === ScheduleType.VACATION ? 'bg-blue-500' : 
              selectedScheduleForDetail.type === ScheduleType.JOINT ? 'bg-indigo-500' : 
              selectedScheduleForDetail.type === ScheduleType.FIELD ? 'bg-emerald-500' : 'bg-slate-500'
            }`} />
            
            <div className="p-6">
              <div className="text-center mb-6">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                  selectedScheduleForDetail.type === ScheduleType.VACATION ? 'bg-blue-100 text-blue-700' : 
                  selectedScheduleForDetail.type === ScheduleType.JOINT ? 'bg-indigo-100 text-indigo-700' : 
                  selectedScheduleForDetail.type === ScheduleType.FIELD ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                }`}>
                  {selectedScheduleForDetail.type}
                </span>
                <h3 className="text-2xl font-bold text-slate-800">{selectedScheduleForDetail.userName}</h3>
                <p className="text-slate-500 text-sm mt-1">{selectedScheduleForDetail.date}</p>
                {selectedScheduleForDetail.time && <p className="text-orange-600 font-bold text-lg mt-1">{selectedScheduleForDetail.time}</p>}
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 mb-6">
                <p className="text-sm font-bold text-slate-500 mb-1">상세 내용</p>
                <p className="text-slate-800 whitespace-pre-wrap">{selectedScheduleForDetail.description}</p>
              </div>

              {selectedScheduleForDetail.userId === currentUser.id && (
                <button 
                  onClick={() => handleDeleteSchedule(selectedScheduleForDetail.id)}
                  className="w-full py-3 rounded-lg border border-red-200 text-red-600 font-bold hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  일정 삭제하기
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;