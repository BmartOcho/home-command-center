import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { setAuthInStorage } from '@/lib/auth';

export const Login: React.FC = () => {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, userName }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid PIN');
        setLoading(false);
        return;
      }

      // Store auth and redirect
      setAuthInStorage(data.userId, data.userName);
      router.push('/dashboard');
    } catch (err) {
      setError('Failed to authenticate');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="card max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-600 mb-2">Home Command Center</h1>
          <p className="text-gray-600">Manage projects, groceries, and PT together</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Benjamin, Wife, or Father-in-law"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label">PIN</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter 4-digit PIN"
              className="input-field"
              maxLength={4}
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !pin || !userName}
            className="btn btn-primary w-full"
          >
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>Demo PIN: <code className="bg-gray-100 px-2 py-1 rounded">1234</code></p>
        </div>
      </div>
    </div>
  );
};
