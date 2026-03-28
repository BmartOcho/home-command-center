import React, { useState, useEffect } from 'react';
import { getAuthFromStorage } from '@/lib/auth';
import { format } from 'date-fns';

interface PTReminder {
  id: string;
  exercise_name: string;
  description?: string;
  frequency: string;
  sets?: number;
  reps?: number;
  notes?: string;
  active: boolean;
  created_at: string;
}

interface PTSession {
  id: string;
  reminder_id: string;
  session_date: string;
  completed: boolean;
  notes?: string;
  duration_minutes?: number;
}

export const PTTracker: React.FC = () => {
  const { userId } = getAuthFromStorage();
  const [reminders, setReminders] = useState<PTReminder[]>([]);
  const [sessions, setSessions] = useState<PTSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    exerciseName: '',
    description: '',
    frequency: 'daily',
    sets: '',
    reps: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [userId]);

  const fetchData = async () => {
    try {
      const [remindersRes, sessionsRes] = await Promise.all([
        fetch(`/api/pt?userId=${userId}`),
        fetch(`/api/pt?userId=${userId}&type=sessions`),
      ]);

      const remindersData = await remindersRes.json();
      const sessionsData = await sessionsRes.json();

      if (remindersData.success) {
        setReminders(remindersData.data || []);
      }

      if (sessionsData.success) {
        setSessions(sessionsData.data || []);
      }
    } catch (err) {
      setError('Failed to fetch PT data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.exerciseName.trim()) {
      setError('Exercise name required');
      return;
    }

    try {
      const response = await fetch('/api/pt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          exerciseName: formData.exerciseName,
          description: formData.description,
          frequency: formData.frequency,
          sets: formData.sets ? parseInt(formData.sets) : null,
          reps: formData.reps ? parseInt(formData.reps) : null,
          notes: formData.notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to create reminder');
        return;
      }

      setSuccess('Reminder created!');
      setFormData({ exerciseName: '', description: '', frequency: 'daily', sets: '', reps: '', notes: '' });
      setShowForm(false);
      await fetchData();
    } catch (err) {
      setError('Failed to create reminder');
    }
  };

  const logSession = async (reminderId: string) => {
    try {
      const response = await fetch(`/api/pt/${reminderId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          sessionDate: format(new Date(), 'yyyy-MM-dd'),
          completed: true,
        }),
      });

      if (response.ok) {
        setSuccess('Session logged! 💪');
        await fetchData();
      } else {
        setError('Failed to log session');
      }
    } catch (err) {
      setError('Failed to log session');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const today = format(new Date(), 'yyyy-MM-dd');
  const todaySessions = sessions.filter((s) => s.session_date === today);
  const completedToday = todaySessions.filter((s) => s.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">PT Reminder & Tracker</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : '+ New Exercise'}
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{success}</div>}

      {/* Progress Card */}
      {reminders.length > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
          <h3 className="font-semibold text-lg mb-2">Today's Progress</h3>
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold text-purple-600">
              {completedToday}/{reminders.length}
            </div>
            <div className="text-sm text-gray-600">
              Exercises completed today
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Add PT Exercise</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Exercise Name *</label>
              <input
                type="text"
                value={formData.exerciseName}
                onChange={(e) => setFormData({ ...formData, exerciseName: e.target.value })}
                placeholder="e.g., Knee Raises, Shoulder Rotations"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed instructions"
                rows={3}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label">Frequency</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  className="input-field"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="twice_weekly">Twice Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="label">Sets</label>
                <input
                  type="number"
                  value={formData.sets}
                  onChange={(e) => setFormData({ ...formData, sets: e.target.value })}
                  min="1"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Reps</label>
                <input
                  type="number"
                  value={formData.reps}
                  onChange={(e) => setFormData({ ...formData, reps: e.target.value })}
                  min="1"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any special notes or modifications"
                rows={2}
                className="input-field"
              />
            </div>

            <button type="submit" className="btn btn-success w-full">
              Add Exercise
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Active Exercises ({reminders.length})</h3>

        {reminders.length === 0 ? (
          <div className="card text-center text-gray-500">
            No exercises yet. Add one to get started!
          </div>
        ) : (
          reminders.map((reminder) => (
            <ExerciseCard
              key={reminder.id}
              reminder={reminder}
              onLog={() => logSession(reminder.id)}
              todayLogged={todaySessions.some((s) => s.reminder_id === reminder.id && s.completed)}
            />
          ))
        )}
      </div>

      {sessions.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Recent Sessions</h3>
          <div className="space-y-2">
            {sessions.slice(0, 10).map((session) => (
              <div key={session.id} className="card p-3 text-sm">
                <div className="flex justify-between items-center">
                  <span>{session.session_date}</span>
                  <span className="text-green-600">✓ Completed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface ExerciseCardProps {
  reminder: PTReminder;
  onLog: () => void;
  todayLogged: boolean;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ reminder, onLog, todayLogged }) => (
  <div className="card">
    <div className="flex justify-between items-start mb-2">
      <h4 className="text-lg font-semibold">{reminder.exercise_name}</h4>
      <button
        onClick={onLog}
        disabled={todayLogged}
        className={`btn ${todayLogged ? 'btn-secondary' : 'btn-success'}`}
      >
        {todayLogged ? '✓ Done Today' : 'Log Session'}
      </button>
    </div>

    {reminder.description && <p className="text-sm text-gray-700 mb-2">{reminder.description}</p>}

    <div className="grid grid-cols-2 gap-2 text-sm">
      <div>
        <span className="font-medium">Frequency:</span> {reminder.frequency}
      </div>
      {reminder.sets && (
        <div>
          <span className="font-medium">Sets:</span> {reminder.sets}
        </div>
      )}
      {reminder.reps && (
        <div>
          <span className="font-medium">Reps:</span> {reminder.reps}
        </div>
      )}
    </div>

    {reminder.notes && <p className="text-sm text-gray-600 mt-2 pt-2 border-t">{reminder.notes}</p>}
  </div>
);
