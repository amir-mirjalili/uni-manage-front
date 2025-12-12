import React, { useState, useEffect } from 'react';
import { ScheduleEntry, Days, CreateScheduleEntryDto, ClassSection } from '../../types';
import { apiService } from '../../services/api';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { validateTimeSlot } from '../../utils/validation';

interface ScheduleEntryFormProps {
  entry?: ScheduleEntry | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ScheduleEntryForm: React.FC<ScheduleEntryFormProps> = ({ entry, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<CreateScheduleEntryDto>({
    sectionId: '',
    day: Days.Monday,
    startTime: '08:00',
    endTime: '10:00',
    room: '',
  });
  const [sections, setSections] = useState<ClassSection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (entry) {
      setFormData({
        sectionId: entry.sectionId,
        day: entry.day,
        startTime: entry.startTime,
        endTime: entry.endTime,
        room: entry.room || '',
      });
    }
    loadSections();
  }, [entry]);

  const loadSections = async () => {
    try {
      const data = await apiService.getClassSections();
      setSections(data);
    } catch (err) {
      setError('Failed to load class sections');
      console.error(err);
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.sectionId) {
      errors.sectionId = 'Class section is required';
    }

    if (!validateTimeSlot(formData.day, formData.startTime, formData.endTime)) {
      errors.time = 'Invalid time slot. Time must be in HH:mm format and end time must be after start time.';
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
        room: formData.room || null,
      };
      if (entry) {
        await apiService.updateScheduleEntry(entry.id, submitData);
      } else {
        await apiService.createScheduleEntry(submitData);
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
      title={entry ? 'Edit Schedule Entry' : 'Create Schedule Entry'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : entry ? 'Update' : 'Create'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <ErrorDisplay error={error} />

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Class Section *
          </label>
          <select
            value={formData.sectionId}
            onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: validationErrors.sectionId ? '1px solid #e74c3c' : '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            <option value="">Select a class section</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.course?.code || 'N/A'} - {section.course?.title || 'Unknown'} ({section.studentGroup?.major || 'N/A'})
              </option>
            ))}
          </select>
          {validationErrors.sectionId && (
            <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.sectionId}</span>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Day *
          </label>
          <select
            value={formData.day}
            onChange={(e) => setFormData({ ...formData, day: e.target.value as Days })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          >
            {Object.values(Days).map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Start Time * (HH:mm)
            </label>
            <input
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.time ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              End Time * (HH:mm)
            </label>
            <input
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: validationErrors.time ? '1px solid #e74c3c' : '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>
        </div>
        {validationErrors.time && (
          <span style={{ color: '#e74c3c', fontSize: '0.875rem' }}>{validationErrors.time}</span>
        )}

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
            Room
          </label>
          <input
            type="text"
            value={formData.room}
            onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            placeholder="e.g., Room 101"
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
        </div>
      </form>
    </Modal>
  );
};

