import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Course } from '../../types';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { Button } from '../shared/Button';
import { CourseForm } from './CourseForm';
import { CourseDetail } from './CourseDetail';

export const CourseList: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const loadCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getCourses();
      setCourses(data);
    } catch (err) {
      setError('Failed to load courses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreate = () => {
    setEditingCourse(null);
    setIsFormOpen(true);
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await apiService.deleteCourse(id);
      await loadCourses();
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingCourse(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadCourses();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Courses</h1>
        <Button onClick={handleCreate}>Create Course</Button>
      </div>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      {courses.length === 0 ? (
        <p>No courses found. Create your first course!</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem',
          }}
        >
          {courses.map((course) => (
            <div
              key={course.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1rem',
                cursor: 'pointer',
                transition: 'box-shadow 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
              onClick={() => setSelectedCourse(course)}
            >
              <h3 style={{ margin: '0 0 0.5rem 0' }}>{course.code}</h3>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>{course.title}</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={(e) => { e.stopPropagation(); handleEdit(course); }}>
                  Edit
                </Button>
                <Button variant="danger" onClick={(e) => { e.stopPropagation(); handleDelete(course.id); }}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <CourseForm
          course={editingCourse}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      {selectedCourse && (
        <CourseDetail
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
    </div>
  );
};

