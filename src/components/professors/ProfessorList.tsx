import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { Professor } from '../../types';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { Button } from '../shared/Button';
import { ProfessorForm } from './ProfessorForm';

export const ProfessorList: React.FC = () => {
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProfessor, setEditingProfessor] = useState<Professor | null>(null);

  const loadProfessors = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getProfessors();
      setProfessors(data);
    } catch (err) {
      setError('Failed to load professors');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfessors();
  }, []);

  const handleCreate = () => {
    setEditingProfessor(null);
    setIsFormOpen(true);
  };

  const handleEdit = (professor: Professor) => {
    setEditingProfessor(professor);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this professor?')) return;
    try {
      await apiService.deleteProfessor(id);
      await loadProfessors();
    } catch (err) {
      setError('Failed to delete professor');
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingProfessor(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadProfessors();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Professors</h1>
        <Button onClick={handleCreate}>Create Professor</Button>
      </div>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      {professors.length === 0 ? (
        <p>No professors found. Create your first professor!</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem',
          }}
        >
          {professors.map((professor) => (
            <div
              key={professor.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '1rem',
              }}
            >
              <h3 style={{ margin: '0 0 0.5rem 0' }}>{professor.name}</h3>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>Type: {professor.type}</p>
              <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                Units: {professor.minUnits !== null ? `${professor.minUnits}-${professor.maxUnits}` : `0-${professor.maxUnits}`}
              </p>
              {professor.preferredDays.length > 0 && (
                <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                  Preferred Days: {professor.preferredDays.join(', ')}
                </p>
              )}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => handleEdit(professor)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => handleDelete(professor.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <ProfessorForm
          professor={editingProfessor}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

