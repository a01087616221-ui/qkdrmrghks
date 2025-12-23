import { User, UserRole, ScheduleEntry, ScheduleType } from './types';

export const MIN_REQUIRED_STAFF = 5; // 최소 근무 인원
export const TOTAL_STATION_MEMBERS = 8; // 전체 인원 (가정) -> 실제로는 등록된 유저 수에 따라 변동됨

// Mock Users (Login Credentials)
// Clean start as requested.
export const MOCK_USERS: User[] = [];

// Mock Schedules
export const INITIAL_SCHEDULES: ScheduleEntry[] = [];