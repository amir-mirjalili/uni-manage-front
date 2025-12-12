import React, { useState, useEffect } from 'react';
import { Course, CourseType, CreateCourseDto, UpdateCourseDto } from '../../types';
import { apiService } from '../../services/api';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { validateCourseCode, validateUnits, validateHours } from '../../utils/validation';

interface CourseFormProps {
  course?: Course | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const CourseForm: React.FC<CourseFormProps> = ({ course, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<CreateCourseDto>({
    title: '',
    code: '',
    units: 3,
    theoryHours: 2,
    practicalHours: 2,
    courseType: CourseType.Main,
    prerequisiteIds: [],
    coRequisiteIds: [],
  });
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title,
        code: course.code,
        units: course.units,
        theoryHours: course.theoryHours,
        practicalHours: course.practicalHours,
        courseType: course.courseType,
        prerequisiteIds: course.prerequisites.map((p) => p.id),
        coRequisiteIds: course.coRequisites.map((c) => c.id),
      });
    }
    loadCourses();
  }, [course]);

  const loadCourses = async () => {
    try {
      const courses = await apiService.getCourses();
      setAllCourses(courses.filter((c) => c.id !== course?.id));
    } catch (err) {
      console.error('Failed to load courses for prerequisites', err);
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }

    if (!formData.code.trim()) {
      errors.code = 'Code is required';
    } else if (!validateCourseCode(formData.code)) {
      errors.code = 'Invalid course code format (e.g., CS401)';
    }

    if (!validateUnits(formData.units)) {
      errors.units = 'Units must be a positive integer';
    }

    if (!validateHours(formData.theoryHours)) {
      errors.theoryHours = 'Theory hours must be a non-negative integer';
    }

    if (!validateHours(formData.practicalHours)) {
      errors.practicalHours = 'Practical hours must be a non-negative integer';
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
      if (course) {
        await apiService.updateCourse(course.id, formData);
      } else {
        await apiService.createCourse(formData);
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
      title={course ? 'Edit Course' : 'Create Course'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : course ? 'Update' : 'Create'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <ErrorDisplay error={error} />

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.title ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
          {validationErrors.title && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.title}</span>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Code *
          </label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.code ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
          {validationErrors.code && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.code}</span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Units *
            </label>
            <input
              type="number"
              value={formData.units}
              onChange={(e) => setFormData({ ...formData, units: parseInt(e.target.value) || 0 })}
              min="1"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.units ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            {validationErrors.units && (
              <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.units}</span>
            )}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Course Type *
            </label>
            <select
              value={formData.courseType}
              onChange={(e) => setFormData({ ...formData, courseType: e.target.value as CourseType })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            >
              {Object.values(CourseType).map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Theory Hours *
            </label>
            <input
              type="number"
              value={formData.theoryHours}
              onChange={(e) => setFormData({ ...formData, theoryHours: parseInt(e.target.value) || 0 })}
              min="0"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.theoryHours ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            {validationErrors.theoryHours && (
              <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.theoryHours}</span>
            )}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Practical Hours *
            </label>
            <input
              type="number"
              value={formData.practicalHours}
              onChange={(e) => setFormData({ ...formData, practicalHours: parseInt(e.target.value) || 0 })}
              min="0"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.practicalHours ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            {validationErrors.practicalHours && (
              <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.practicalHours}</span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Prerequisites
          </label>
          <select
            multiple
            value={formData.prerequisiteIds}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions, (option) => option.value);
              setFormData({ ...formData, prerequisiteIds: selected });
            }}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              minHeight: '100px',
            }}
          >
            {allCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>
          <small style={{ color: '#666' }}>Hold Ctrl/Cmd to select multiple</small>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Co-requisites
          </label>
          <select
            multiple
            value={formData.coRequisiteIds}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions, (option) => option.value);
              setFormData({ ...formData, coRequisiteIds: selected });
            }}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              minHeight: '100px',
            }}
          >
            {allCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>
          <small style={{ color: '#666' }}>Hold Ctrl/Cmd to select multiple</small>
        </div>
      </form>
    </Modal>
  );
};

