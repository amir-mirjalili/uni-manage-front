import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { StudentGroup } from '../../types';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { Button } from '../shared/Button';
import { StudentGroupForm } from './StudentGroupForm';

export const StudentGroupList: React.FC = () => {
  const [studentGroups, setStudentGroups] = useState<StudentGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<StudentGroup | null>(null);

  const loadStudentGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getStudentGroups();
      setStudentGroups(data);
    } catch (err) {
      setError('Failed to load student groups');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentGroups();
  }, []);

  const handleCreate = () => {
    setEditingGroup(null);
    setIsFormOpen(true);
  };

  const handleEdit = (group: StudentGroup) => {
    setEditingGroup(group);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this student group?')) return;
    try {
      await apiService.deleteStudentGroup(id);
      await loadStudentGroups();
    } catch (err) {
      setError('Failed to delete student group');
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingGroup(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadStudentGroups();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Student Groups</h1>
        <Button onClick={handleCreate}>Create Student Group</Button>
      </div>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      {studentGroups.length === 0 ? (
        <p>No student groups found. Create your first student group!</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem',
          }}
        >
          {studentGroups.map((group) => (
            <div
              key={group.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1rem',
              }}
            >
              <h3 style={{ margin: '0 0 0.5rem 0' }}>
                {group.major} - Term {group.termNumber}
              </h3>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>Entry Year: {group.entryYear}</p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>Population: {group.population}</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => handleEdit(group)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => handleDelete(group.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <StudentGroupForm
          studentGroup={editingGroup}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

