import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { ScheduleEntry } from '../../types';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorDisplay } from '../shared/ErrorDisplay';
import { Button } from '../shared/Button';
import { ScheduleEntryForm } from './ScheduleEntryForm';

export const ScheduleEntryList: React.FC = () => {
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ScheduleEntry | null>(null);

  const loadEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getScheduleEntries();
      setEntries(data);
    } catch (err) {
      setError('Failed to load schedule entries');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleCreate = () => {
    setEditingEntry(null);
    setIsFormOpen(true);
  };

  const handleEdit = (entry: ScheduleEntry) => {
    setEditingEntry(entry);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this schedule entry?')) return;
    try {
      await apiService.deleteScheduleEntry(id);
      await loadEntries();
    } catch (err) {
      setError('Failed to delete schedule entry');
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadEntries();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Schedule Entries</h1>
        <Button onClick={handleCreate}>Create Schedule Entry</Button>
      </div>

      <ErrorDisplay error={error} onDismiss={() => setError(null)} />

      {entries.length === 0 ? (
        <p>No schedule entries found. Create your first schedule entry!</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ddd' }}>Course</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ddd' }}>Professor</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ddd' }}>Day</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ddd' }}>Time</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ddd' }}>Room</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                    {entry.course?.code || 'N/A'} - {entry.course?.title || 'Unknown'}
                  </td>
                  <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                    {entry.professor?.name || 'Unassigned'}
                  </td>
                  <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>{entry.day}</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                    {entry.startTime} - {entry.endTime}
                  </td>
                  <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>{entry.room || '-'}</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #ddd' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Button variant="secondary" onClick={() => handleEdit(entry)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                        Edit
                      </Button>
                      <Button variant="danger" onClick={() => handleDelete(entry.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isFormOpen && (
        <ScheduleEntryForm
          entry={editingEntry}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

