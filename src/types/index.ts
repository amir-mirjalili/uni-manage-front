// Enums
export enum CourseType {
  Basic = 'Basic',
  Main = 'Main',
  Specialized = 'Specialized',
  General = 'General',
  Elective = 'Elective',
}

export enum ProfessorType {
  FacultyMember = 'FacultyMember',
  Visiting = 'Visiting',
}

export enum Days {
  Saturday = 'Saturday',
  Sunday = 'Sunday',
  Monday = 'Monday',
  Tuesday = 'Tuesday',
  Wednesday = 'Wednesday',
  Thursday = 'Thursday',
}

// Time Slot
export interface TimeSlot {
  day: Days;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
}

// Course
export interface Course {
  id: string;
  title: string;
  code: string;
  units: number;
  theoryHours: number;
  practicalHours: number;
  courseType: CourseType;
  prerequisites: Course[];
  coRequisites: Course[];
}

// Professor
export interface Professor {
  id: string;
  name: string;
  type: ProfessorType;
  minUnits: number | null;
  maxUnits: number;
  availableTimeSlots: TimeSlot[];
  preferredDays: Days[];
  teachableCourseIds?: string[] | null;
}

// Student Group
export interface StudentGroup {
  id: string;
  entryYear: number;
  major: string;
  termNumber: number;
  population: number;
}

// Class Section
export interface ClassSection {
  id: string;
  courseId: string;
  professorId: string | null;
  studentGroupId: string;
  isFixed: boolean;
  course?: Course;
  professor?: Professor | null;
  studentGroup?: StudentGroup;
  scheduleEntries?: ScheduleEntry[];
}

// Schedule Entry
export interface ScheduleEntry {
  id: string;
  sectionId: string;
  day: Days;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  room?: string | null;
  section?: ClassSection;
  course?: Course;
  professor?: Professor | null;
}

// DTOs - Create
export interface CreateCourseDto {
  title: string;
  code: string;
  units: number;
  theoryHours: number;
  practicalHours: number;
  courseType: CourseType;
  prerequisiteIds?: string[];
  coRequisiteIds?: string[];
}

export interface CreateProfessorDto {
  name: string;
  type: ProfessorType;
  minUnits?: number | null;
  maxUnits: number;
  availableTimeSlots?: TimeSlot[];
  preferredDays?: Days[];
  teachableCourseIds?: string[] | null;
}

export interface CreateStudentGroupDto {
  entryYear: number;
  major: string;
  termNumber: number;
  population: number;
}

export interface CreateClassSectionDto {
  courseId: string;
  professorId?: string | null;
  studentGroupId: string;
  isFixed?: boolean;
}

export interface CreateScheduleEntryDto {
  sectionId: string;
  day: Days;
  startTime: string;
  endTime: string;
  room?: string | null;
}

// DTOs - Update (all fields optional)
export interface UpdateCourseDto extends Partial<CreateCourseDto> {}
export interface UpdateProfessorDto extends Partial<CreateProfessorDto> {}
export interface UpdateStudentGroupDto extends Partial<CreateStudentGroupDto> {}
export interface UpdateClassSectionDto extends Partial<CreateClassSectionDto> {}
export interface UpdateScheduleEntryDto extends Partial<CreateScheduleEntryDto> {}

// API Error Response
export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error: string;
}

// Scheduling
export interface GenerateScheduleDto {
  studentGroupIds: string[];
  termNumber: number;
}

export interface ScheduleGenerationJobStatus {
  jobId: string | number;
  status: 'pending' | 'active' | 'completed' | 'failed' | 'delayed' | 'waiting' | 'not_found';
  progress?: number;
  result?: ScheduleGenerationJobResult;
  error?: string;
}

export interface ScheduleGenerationJobResult {
  sections: Array<{
    id: string;
    courseId: string;
    professorId: string | null;
    studentGroupId: string;
  }>;
  entries: Array<{
    id: string;
    sectionId: string;
    day: string;
    startTime: string;
    endTime: string;
  }>;
  fitness: number;
}
