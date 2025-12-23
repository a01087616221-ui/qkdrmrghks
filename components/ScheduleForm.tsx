import React, { useState, useEffect } from 'react';
import { ScheduleType, User } from '../types';

interface ScheduleFormProps {
  currentUser: User;
  selectedDate: string;
  onClose: () => void;
  onSubmit: (date: string, type: ScheduleType, description: string, time: string | undefined, customName: string) => void;
}

const ScheduleForm: React.FC<ScheduleFormProps> = ({ currentUser, selectedDate, onClose, onSubmit }) => {
  const [date, setDate] = useState(selectedDate);
  const [customName, setCustomName] = useState(currentUser.name); // Editable name
  const [useTime, setUseTime] = useState(false);
  const [hour, setHour] = useState('09');
  const [minute, setMinute] = useState('00');
  const [type, setType] = useState<ScheduleType>(ScheduleType.VACATION);
  const [description, setDescription] = useState('');
  const [vacationSubType, setVacationSubType] = useState<string>('전일');

  // 24-hour format
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  // 10-minute intervals
  const minutes = ['00', '10', '20', '30', '40', '50'];

  useEffect(() => {
    setDescription('');
  }, [type, vacationSubType]);

  const handleRegister = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); 
    
    if (!date) {
      alert("날짜를 선택해주세요.");
      return;
    }

    if (!customName.trim()) {
      alert("신청자 이름을 입력해주세요.");
      return;
    }

    let finalDescription = description;

    // Logic to ensure description is useful
    if (type === ScheduleType.VACATION) {
      if (vacationSubType === '기타') {
        finalDescription = description.trim() ? `[기타] ${description}` : '[기타] 사유 미입력';
      } else {
        finalDescription = vacationSubType;
      }
    } else {
      if (!description.trim()) {
        finalDescription = type; 
      }
    }

    const finalTime = useTime ? `${hour}:${minute}` : undefined;

    // Pass customName to submit
    onSubmit(date, type, finalDescription, finalTime, customName);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex justify-between items-center shrink-0">
          <h3 className="text-white font-bold text-lg flex items-center gap-2">
            <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            일정 등록
          </h3>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white hover:bg-slate-700 rounded-full p-1 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Scrollable Form Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* Info Card - Now Editable */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
             <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-2">신청자</span>
                <input 
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="bg-white border border-slate-300 rounded px-2 py-1 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-orange-500 outline-none text-right w-32"
                  placeholder="이름 입력"
                />
             </div>
             <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">날짜</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-white border border-slate-300 rounded px-2 py-1 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-orange-500 outline-none shadow-sm cursor-pointer"
                />
             </div>
          </div>

          {/* Time Selector */}
          <div>
            <div 
              className="flex items-center justify-between mb-3 cursor-pointer group select-none" 
              onClick={() => setUseTime(!useTime)}
            >
               <label className="text-sm font-bold text-slate-800 flex items-center gap-2 cursor-pointer">
                 <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 시간 지정 (선택)
               </label>
               <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${useTime ? 'bg-orange-500' : 'bg-slate-300 group-hover:bg-slate-400'}`}>
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${useTime ? 'translate-x-5' : ''}`} />
               </div>
            </div>
            
            {useTime && (
              <div className="flex gap-2 p-3 bg-orange-50 rounded-lg border border-orange-200 shadow-inner">
                 <div className="flex-1">
                   <div className="text-[10px] text-orange-800 font-bold mb-1 text-center">시 (Hour)</div>
                   <select value={hour} onChange={(e) => setHour(e.target.value)} className="w-full p-2 border border-orange-300 rounded text-center font-bold text-orange-900 outline-none focus:border-orange-500 bg-white">
                      {hours.map(h => <option key={h} value={h}>{h}시</option>)}
                   </select>
                 </div>
                 <span className="self-center font-bold text-orange-400 text-xl pt-4">:</span>
                 <div className="flex-1">
                   <div className="text-[10px] text-orange-800 font-bold mb-1 text-center">분 (Min)</div>
                   <select value={minute} onChange={(e) => setMinute(e.target.value)} className="w-full p-2 border border-orange-300 rounded text-center font-bold text-orange-900 outline-none focus:border-orange-500 bg-white">
                      {minutes.map(m => <option key={m} value={m}>{m}분</option>)}
                   </select>
                 </div>
              </div>
            )}
          </div>

          {/* Schedule Type */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-3">근무/휴가 유형</label>
            <div className="flex flex-wrap gap-2">
              {Object.values(ScheduleType).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3 py-2 text-sm rounded-lg font-bold transition-all border shadow-sm ${
                    type === t
                      ? 'bg-slate-800 text-white border-slate-800 ring-2 ring-slate-300 ring-offset-1 transform scale-105'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Vacation Sub-options */}
          {type === ScheduleType.VACATION && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 shadow-inner">
              <label className="block text-xs font-bold text-blue-900 mb-2">연가 상세 선택</label>
              <div className="grid grid-cols-4 gap-2">
                {['주간', '야간', '전일', '기타'].map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setVacationSubType(sub)}
                    className={`py-2 text-xs rounded-md font-bold transition-all ${
                      vacationSubType === sub
                        ? 'bg-blue-600 text-white shadow-md transform scale-105'
                        : 'bg-white text-slate-600 border border-blue-100 hover:bg-blue-100'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description Textarea */}
          {(type !== ScheduleType.VACATION || (type === ScheduleType.VACATION && vacationSubType === '기타')) && (
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">
                {type === ScheduleType.VACATION ? '사유 입력 (필수)' : '상세 내용 (선택)'}
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all h-24 resize-none text-sm"
                placeholder={type === ScheduleType.VACATION ? "구체적인 사유를 입력하세요" : "비워두면 유형 이름이 저장됩니다."}
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3 shrink-0 shadow-inner">
           <button
            type="button"
            onClick={handleRegister}
            className="flex-1 bg-gradient-to-r from-orange-600 to-orange-500 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg shadow-orange-200 hover:from-orange-700 hover:to-orange-600 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            등록하기
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3.5 border border-slate-300 bg-white text-slate-600 font-bold rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer shadow-sm"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleForm;