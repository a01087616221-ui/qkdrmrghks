export enum UserRole {
  CONTRACT_WORKER = '기간제',
  FIREFIGHTER = '소방사',
  SENIOR_FIREFIGHTER = '소방교',
  FIRE_SERGEANT = '소방장',
  FIRE_LIEUTENANT = '소방위',
  FIRE_CAPTAIN = '소방경',
  FIRE_MAJOR = '소방령',
  FIRE_CHIEF = '소방정',
  DEPUTY_CHIEF = '소방준감'
}

export interface User {
  id: string;
  name: string;
  password?: string; // In a real app, this would be hashed or handled by auth service
  role: UserRole;
  team: string; // e.g., "구조대", "진압대 1팀"
}

export enum ScheduleType {
  VACATION = '연가',
  SICK_LEAVE = '병가',
  BUSINESS_TRIP = '출장',
  EDUCATION = '교육',
  OFF_DUTY = '비번', // Regular off day
  JOINT = '합동',
  FIELD = '현지'
}

export interface ScheduleEntry {
  id: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm (Optional)
  type: ScheduleType;
  description: string;
}

export interface DailyStaffStatus {
  date: string;
  totalStaff: number; // Total personnel assigned to this station/team
  onLeave: number;    // Number of people absent (Vacation, Trip, etc.)
  working: number;    // Actually present
  isUnderstaffed: boolean;
  absenteeNames: string[];
}