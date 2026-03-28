// Simple PIN-based authentication
const APP_PIN = process.env.NEXT_PUBLIC_APP_PIN || '1234';

export const verifyPin = (pin: string): boolean => {
  return pin === APP_PIN;
};

export const getAuthFromStorage = (): { authenticated: boolean; userId: string | null; userName: string | null } => {
  if (typeof window === 'undefined') {
    return { authenticated: false, userId: null, userName: null };
  }

  const auth = localStorage.getItem('app_auth');
  if (!auth) {
    return { authenticated: false, userId: null, userName: null };
  }

  try {
    const parsed = JSON.parse(auth);
    return {
      authenticated: !!parsed.token,
      userId: parsed.userId || null,
      userName: parsed.userName || null,
    };
  } catch {
    return { authenticated: false, userId: null, userName: null };
  }
};

export const setAuthInStorage = (userId: string, userName: string): void => {
  if (typeof window === 'undefined') return;

  const auth = {
    token: 'pin-verified',
    userId,
    userName,
    timestamp: Date.now(),
  };

  localStorage.setItem('app_auth', JSON.stringify(auth));
};

export const clearAuthFromStorage = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('app_auth');
};

export const isAuthenticated = (): boolean => {
  const { authenticated } = getAuthFromStorage();
  return authenticated;
};
