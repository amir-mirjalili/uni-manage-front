import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { ClassSection } from '../../types';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { Button } from '../shared/Button';
import { ClassSectionForm } from './ClassSectionForm';

export const ClassSectionList: React.FC = () => {
  const [sections, setSections] = useState<ClassSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<ClassSection | null>(null);

  const loadSections = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getClassSections();
      setSections(data);
    } catch (err) {
      setError('Failed to load class sections');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  const handleCreate = () => {
    setEditingSection(null);
    setIsFormOpen(true);
  };

  const handleEdit = (section: ClassSection) => {
    setEditingSection(section);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this class section?')) return;
    try {
      await apiService.deleteClassSection(id);
      await loadSections();
    } catch (err) {
      setError('Failed to delete class section');
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingSection(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadSections();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Class Sections</h1>
        <Button onClick={handleCreate}>Create Class Section</Button>
      </div>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      {sections.length === 0 ? (
        <p>No class sections found. Create your first class section!</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '1rem',
          }}
        >
          {sections.map((section) => (
            <div
              key={section.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0 }}>
                  {section.course?.code || 'N/A'} - {section.course?.title || 'Unknown Course'}
                </h3>
                {section.isFixed && (
                  <span style={{ backgroundColor: '#f39c12', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                    Fixed
                  </span>
                )}
              </div>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                Professor: {section.professor?.name || 'Unassigned'}
              </p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                Student Group: {section.studentGroup?.major || 'N/A'} - Term {section.studentGroup?.termNumber || 'N/A'}
              </p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                Schedule Entries: {section.scheduleEntries?.length || 0}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => handleEdit(section)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => handleDelete(section.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <ClassSectionForm
          section={editingSection}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

