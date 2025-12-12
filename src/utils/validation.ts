import { Days, CourseType, ProfessorType } from '../types';

// Time validation
export function isValidTimeFormat(time: string): boolean {
  const timeRegex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

export function isValidTimeRange(startTime: string, endTime: string): boolean {
  if (!isValidTimeFormat(startTime) || !isValidTimeFormat(endTime)) {
    return false;
  }
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  return endMinutes > startMinutes;
}

export function isTimeInRange(time: string): boolean {
  if (!isValidTimeFormat(time)) return false;
  const [hour] = time.split(':').map(Number);
  return hour >= 8 && hour <= 20;
}

// Course validation
export function validateCourseCode(code: string): boolean {
  return /^[A-Z]{2,4}\d{3,4}$/.test(code);
}

export function validateUnits(units: number): boolean {
  return units > 0 && Number.isInteger(units);
}

export function validateHours(hours: number): boolean {
  return hours >= 0 && Number.isInteger(hours);
}

// Professor validation
export function validateUnitsRange(minUnits: number | null, maxUnits: number, type: ProfessorType): boolean {
  if (type === ProfessorType.Visiting) {
    return maxUnits > 0;
  }
  if (type === ProfessorType.FacultyMember) {
    return minUnits !== null && minUnits > 0 && maxUnits > 0 && maxUnits >= minUnits;
  }
  return false;
}

// Student Group validation
export function validateEntryYear(year: number): boolean {
  return year >= 1300 && year <= 1500;
}

export function validatePopulation(population: number): boolean {
  return population > 0 && Number.isInteger(population);
}

export function validateTermNumber(term: number): boolean {
  return term > 0 && Number.isInteger(term);
}

// Time slot validation
export function validateTimeSlot(day: Days, startTime: string, endTime: string): boolean {
  return (
    Object.values(Days).includes(day) &&
    isValidTimeFormat(startTime) &&
    isValidTimeFormat(endTime) &&
    isValidTimeRange(startTime, endTime) &&
    isTimeInRange(startTime) &&
    isTimeInRange(endTime)
  );
}

// Form error types
export interface ValidationErrors {
  [key: string]: string | string[];
}

export function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}

