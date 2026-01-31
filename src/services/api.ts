import axios, { AxiosInstance, AxiosError } from "axios";
import type {
  Course,
  Professor,
  StudentGroup,
  ClassSection,
  ScheduleEntry,
  CreateCourseDto,
  UpdateCourseDto,
  CreateProfessorDto,
  UpdateProfessorDto,
  CreateStudentGroupDto,
  UpdateStudentGroupDto,
  CreateClassSectionDto,
  UpdateClassSectionDto,
  CreateScheduleEntryDto,
  UpdateScheduleEntryDto,
  ApiErrorResponse,
  GenerateScheduleDto,
  ScheduleGenerationJobStatus,
  ScheduleGenerationJobResult,
} from "../types";

const API_BASE_URL = "http://localhost:3005";

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Request interceptor for logging
    this.api.interceptors.request.use(
      (config) => {
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiErrorResponse>) => {
        if (error.response) {
          const apiError = error.response.data;
          console.error("[API Error]", apiError);
        } else if (error.request) {
          console.error("[API Error] No response received", error.request);
        } else {
          console.error("[API Error]", error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  // Courses API
  async getCourses(): Promise<Course[]> {
    const response = await this.api.get<Course[]>("/courses");
    return response.data;
  }

  async getCourseById(id: string): Promise<Course> {
    const response = await this.api.get<Course>(`/courses/${id}`);
    return response.data;
  }

  async createCourse(data: CreateCourseDto): Promise<Course> {
    const response = await this.api.post<Course>("/courses", data);
    return response.data;
  }

  async updateCourse(id: string, data: UpdateCourseDto): Promise<Course> {
    const response = await this.api.patch<Course>(`/courses/${id}`, data);
    return response.data;
  }

  async deleteCourse(id: string): Promise<void> {
    await this.api.delete(`/courses/${id}`);
  }

  // Professors API
  async getProfessors(): Promise<Professor[]> {
    const response = await this.api.get<Professor[]>("/professors");
    return response.data;
  }

  async getProfessorById(id: string): Promise<Professor> {
    const response = await this.api.get<Professor>(`/professors/${id}`);
    return response.data;
  }

  async createProfessor(data: CreateProfessorDto): Promise<Professor> {
    const response = await this.api.post<Professor>("/professors", data);
    return response.data;
  }

  async updateProfessor(
    id: string,
    data: UpdateProfessorDto
  ): Promise<Professor> {
    const response = await this.api.patch<Professor>(`/professors/${id}`, data);
    return response.data;
  }

  async deleteProfessor(id: string): Promise<void> {
    await this.api.delete(`/professors/${id}`);
  }

  // Student Groups API
  async getStudentGroups(): Promise<StudentGroup[]> {
    const response = await this.api.get<StudentGroup[]>("/student-groups");
    return response.data;
  }

  async getStudentGroupById(id: string): Promise<StudentGroup> {
    const response = await this.api.get<StudentGroup>(`/student-groups/${id}`);
    return response.data;
  }

  async createStudentGroup(data: CreateStudentGroupDto): Promise<StudentGroup> {
    const response = await this.api.post<StudentGroup>("/student-groups", data);
    return response.data;
  }

  async updateStudentGroup(
    id: string,
    data: UpdateStudentGroupDto
  ): Promise<StudentGroup> {
    const response = await this.api.patch<StudentGroup>(
      `/student-groups/${id}`,
      data
    );
    return response.data;
  }

  async deleteStudentGroup(id: string): Promise<void> {
    await this.api.delete(`/student-groups/${id}`);
  }

  // Class Sections API
  async getClassSections(): Promise<ClassSection[]> {
    const response = await this.api.get<ClassSection[]>("/class-sections");
    return response.data;
  }

  async getClassSectionById(id: string): Promise<ClassSection> {
    const response = await this.api.get<ClassSection>(`/class-sections/${id}`);
    return response.data;
  }

  async createClassSection(data: CreateClassSectionDto): Promise<ClassSection> {
    const response = await this.api.post<ClassSection>("/class-sections", data);
    return response.data;
  }

  async updateClassSection(
    id: string,
    data: UpdateClassSectionDto
  ): Promise<ClassSection> {
    const response = await this.api.patch<ClassSection>(
      `/class-sections/${id}`,
      data
    );
    return response.data;
  }

  async deleteClassSection(id: string): Promise<void> {
    await this.api.delete(`/class-sections/${id}`);
  }

  // Schedule Entries API
  async getScheduleEntries(): Promise<ScheduleEntry[]> {
    const response = await this.api.get<ScheduleEntry[]>("/schedule-entries");
    return response.data;
  }

  async getScheduleEntryById(id: string): Promise<ScheduleEntry> {
    const response = await this.api.get<ScheduleEntry>(
      `/schedule-entries/${id}`
    );
    return response.data;
  }

  async createScheduleEntry(
    data: CreateScheduleEntryDto
  ): Promise<ScheduleEntry> {
    const response = await this.api.post<ScheduleEntry>(
      "/schedule-entries",
      data
    );
    return response.data;
  }

  async updateScheduleEntry(
    id: string,
    data: UpdateScheduleEntryDto
  ): Promise<ScheduleEntry> {
    const response = await this.api.patch<ScheduleEntry>(
      `/schedule-entries/${id}`,
      data
    );
    return response.data;
  }

  async deleteScheduleEntry(id: string): Promise<void> {
    await this.api.delete(`/schedule-entries/${id}`);
  }

  // Scheduling API
  async generateSchedule(data: GenerateScheduleDto): Promise<{ jobId: string | number; status: string }> {
    const response = await this.api.post<{ jobId: string | number; status: string }>(
      "/scheduling/generate",
      data
    );
    return response.data;
  }

  async getScheduleJobStatus(jobId: string | number): Promise<ScheduleGenerationJobStatus> {
    const response = await this.api.get<ScheduleGenerationJobStatus>(
      `/scheduling/jobs/${jobId}`
    );
    return response.data;
  }

  async getScheduleJobResult(jobId: string | number): Promise<ScheduleGenerationJobResult> {
    const response = await this.api.get<ScheduleGenerationJobResult>(
      `/scheduling/jobs/${jobId}/result`
    );
    return response.data;
  }
}

export const apiService = new ApiService();
