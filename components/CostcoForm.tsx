import React, { useState, useEffect } from 'react';
import { getAuthFromStorage } from '@/lib/auth';

interface CostcoItem {
  item: string;
  quantity: number;
  notes: string;
}

interface Submission {
  id: string;
  submitted_by: string;
  items: CostcoItem[];
  total_items: number;
  notes: string;
  submitted_at: string;
}

export const CostcoForm: React.FC = () => {
  const { userId } = getAuthFromStorage();
  const [items, setItems] = useState<CostcoItem[]>([{ item: '', quantity: 1, notes: '' }]);
  const [notes, setNotes] = useState('');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await fetch('/api/costco');
      const data = await response.json();
      if (data.success) {
        setSubmissions(data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { item: '', quantity: 1, notes: '' }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validItems = items.filter((item) => item.item.trim());
    if (validItems.length === 0) {
      setError('Add at least one item');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/costco', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submittedBy: userId,
          items: validItems,
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to submit');
        return;
      }

      setSuccess('Submission received! 🛒');
      setItems([{ item: '', quantity: 1, notes: '' }]);
      setNotes('');
      await fetchSubmissions();
    } catch (err) {
      setError('Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Costco Submission Form</h2>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{success}</div>}

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Submit Grocery Request</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Items</label>
            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    value={item.item}
                    onChange={(e) => handleItemChange(index, 'item', e.target.value)}
                    placeholder="Item name (e.g., Milk, Bread)"
                    className="input-field flex-1"
                  />
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                    min="1"
                    className="input-field w-20"
                  />
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => handleItemChange(index, 'notes', e.target.value)}
                    placeholder="Notes (optional)"
                    className="input-field flex-1"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="btn btn-danger"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="btn btn-secondary mt-3 w-full"
            >
              + Add Item
            </button>
          </div>

          <div>
            <label className="label">General Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requests or notes"
              rows={3}
              className="input-field"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>

      {submissions.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Recent Submissions</h3>
          <div className="space-y-4">
            {submissions.slice(0, 10).map((submission) => (
              <div key={submission.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-sm text-gray-500">
                      {new Date(submission.submitted_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {submission.total_items} items
                  </span>
                </div>

                <ul className="text-sm space-y-1 mb-3">
                  {submission.items.map((item, idx) => (
                    <li key={idx}>
                      • {item.quantity}x {item.item}
                      {item.notes && ` - ${item.notes}`}
                    </li>
                  ))}
                </ul>

                {submission.notes && (
                  <p className="text-sm text-gray-600 border-t pt-2">
                    <strong>Notes:</strong> {submission.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
