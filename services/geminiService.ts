import { GoogleGenAI } from "@google/genai";
import { ScheduleEntry, DailyStaffStatus } from '../types';
import { MIN_REQUIRED_STAFF } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeScheduleRisks = async (
  statusList: DailyStaffStatus[],
  schedules: ScheduleEntry[]
): Promise<string> => {
  try {
    // Filter out nulls from the calendar view if any passed
    const validStatus = statusList.filter(s => s !== null);
    
    // Create a lean prompt context
    const contextData = {
      minRequired: MIN_REQUIRED_STAFF,
      periodStatus: validStatus.map(s => ({
        date: s.date,
        workingCount: s.working,
        absentCount: s.onLeave,
        absentees: s.absenteeNames
      })),
      recentSchedules: schedules.slice(-10) 
    };

    const prompt = `
      당신은 소방서 근무 일정을 관리하는 베테랑 행정관입니다.
      다음은 특정 기간(월간)의 근무 인원 현황 데이터입니다.
      최소 필수 근무 인원은 ${MIN_REQUIRED_STAFF}명입니다.

      데이터: ${JSON.stringify(contextData)}

      다음 작업을 수행하여 브리핑 리포트를 작성해주세요:
      1. 기간 내 최소 인원 미달(Understaffed) 날짜를 식별하고 강력하게 경고하세요.
      2. 인원이 최소 인원에 딱 걸려있는(여유가 없는) 날짜를 주의 날짜로 알리세요.
      3. 특정 직원의 연속 휴가나, 주말/공휴일 근무 공백 등 특이 사항이 보이면 언급하세요.
      4. 전체적인 근무 안정성 점수(100점 만점)를 매겨주세요.

      출력 형식은 마크다운(Markdown)을 사용하고, 소방관들이 보기 편하도록 간결하고 명확한 어조(군대식 또는 공무원식)를 사용하십시오.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.4, 
      }
    });

    return response.text || "분석 결과를 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
};