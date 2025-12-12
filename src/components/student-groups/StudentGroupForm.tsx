import React, { useState, useEffect } from 'react';
import { StudentGroup, CreateStudentGroupDto } from '../../types';
import { apiService } from '../../services/api';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { validateEntryYear, validatePopulation, validateTermNumber } from '../../utils/validation';

interface StudentGroupFormProps {
  studentGroup?: StudentGroup | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const StudentGroupForm: React.FC<StudentGroupFormProps> = ({ studentGroup, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<CreateStudentGroupDto>({
    entryYear: 1402,
    major: '',
    termNumber: 1,
    population: 30,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (studentGroup) {
      setFormData({
        entryYear: studentGroup.entryYear,
        major: studentGroup.major,
        termNumber: studentGroup.termNumber,
        population: studentGroup.population,
      });
    }
  }, [studentGroup]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.major.trim()) {
      errors.major = 'Major is required';
    }

    if (!validateEntryYear(formData.entryYear)) {
      errors.entryYear = 'Entry year must be between 1300 and 1500';
    }

    if (!validateTermNumber(formData.termNumber)) {
      errors.termNumber = 'Term number must be a positive integer';
    }

    if (!validatePopulation(formData.population)) {
      errors.population = 'Population must be a positive integer';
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
      if (studentGroup) {
        await apiService.updateStudentGroup(studentGroup.id, formData);
      } else {
        await apiService.createStudentGroup(formData);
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
      title={studentGroup ? 'Edit Student Group' : 'Create Student Group'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : studentGroup ? 'Update' : 'Create'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <ErrorDisplay error={error} />

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Major *
          </label>
          <input
            type="text"
            value={formData.major}
            onChange={(e) => setFormData({ ...formData, major: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.major ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
          {validationErrors.major && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.major}</span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Entry Year *
            </label>
            <input
              type="number"
              value={formData.entryYear}
              onChange={(e) => setFormData({ ...formData, entryYear: parseInt(e.target.value) || 0 })}
              min="1300"
              max="1500"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.entryYear ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            {validationErrors.entryYear && (
              <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.entryYear}</span>
            )}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Term Number *
            </label>
            <input
              type="number"
              value={formData.termNumber}
              onChange={(e) => setFormData({ ...formData, termNumber: parseInt(e.target.value) || 0 })}
              min="1"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.termNumber ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            {validationErrors.termNumber && (
              <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.termNumber}</span>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Population *
          </label>
          <input
            type="number"
            value={formData.population}
            onChange={(e) => setFormData({ ...formData, population: parseInt(e.target.value) || 0 })}
            min="1"
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.population ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
          {validationErrors.population && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.population}</span>
          )}
        </div>
      </form>
    </Modal>
  );
};

