import React, { useState, useEffect } from 'react';
import { ClassSection, CreateClassSectionDto } from '../../types';
import { apiService } from '../../services/api';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { Course, Professor, StudentGroup } from '../../types';

interface ClassSectionFormProps {
  section?: ClassSection | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ClassSectionForm: React.FC<ClassSectionFormProps> = ({ section, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<CreateClassSectionDto>({
    courseId: '',
    professorId: null,
    studentGroupId: '',
    isFixed: false,
  });
  const [courses, setCourses] = useState<Course[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [studentGroups, setStudentGroups] = useState<StudentGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (section) {
      setFormData({
        courseId: section.courseId,
        professorId: section.professorId,
        studentGroupId: section.studentGroupId,
        isFixed: section.isFixed,
      });
    }
    loadOptions();
  }, [section]);

  const loadOptions = async () => {
    try {
      const [coursesData, professorsData, groupsData] = await Promise.all([
        apiService.getCourses(),
        apiService.getProfessors(),
        apiService.getStudentGroups(),
      ]);
      setCourses(coursesData);
      setProfessors(professorsData);
      setStudentGroups(groupsData);
    } catch (err) {
      setError('Failed to load options');
      console.error(err);
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.courseId) {
      errors.courseId = 'Course is required';
    }

    if (!formData.studentGroupId) {
      errors.studentGroupId = 'Student group is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError(null);

    try {
      const submitData = {
        ...formData,
        professorId: formData.professorId || null,
      };
      if (section) {
        await apiService.updateClassSection(section.id, submitData);
      } else {
        await apiService.createClassSection(submitData);
      }
      onSuccess();
    } catch (err: unknown) {
      const errorMessage = err && typeof err === 'object' && 'response' in err
        ? (err.response?.data as { message?: string | string[] })?.message || 'An error occurred'
        : 'An unexpected error occurred';
      setError(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={section ? 'Edit Class Section' : 'Create Class Section'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : section ? 'Update' : 'Create'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <ErrorDisplay error={error} />

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Course *
          </label>
          <select
            value={formData.courseId}
            onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.courseId ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            <option value="">Select a course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.title}
              </option>
            ))}
          </select>
          {validationErrors.courseId && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.courseId}</span>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Professor
          </label>
          <select
            value={formData.professorId || ''}
            onChange={(e) => setFormData({ ...formData, professorId: e.target.value || null })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            <option value="">Unassigned</option>
            {professors.map((professor) => (
              <option key={professor.id} value={professor.id}>
                {professor.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Student Group *
          </label>
          <select
            value={formData.studentGroupId}
            onChange={(e) => setFormData({ ...formData, studentGroupId: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.studentGroupId ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            <option value="">Select a student group</option>
            {studentGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.major} - Term {group.termNumber} ({group.entryYear})
              </option>
            ))}
          </select>
          {validationErrors.studentGroupId && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.studentGroupId}</span>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={formData.isFixed}
              onChange={(e) => setFormData({ ...formData, isFixed: e.target.checked })}
            />
            <span>Fixed (manually edited by manager)</span>
          </label>
        </div>
      </form>
    </Modal>
  );
};

