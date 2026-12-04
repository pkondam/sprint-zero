import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  clearStoredToken,
  getStoredToken,
  setUnauthorizedHandler,
  storeToken,
} from '../api/client.js';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [accessToken, setAccessToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signOut = useCallback(() => {
    clearStoredToken();
    setAccessToken(null);
    setUser(null);
  }, []);

  // Any 401 from a protected call ends the session (ProtectedRoute then sends the user to /login).
  useEffect(() => {
    setUnauthorizedHandler(signOut);
  }, [signOut]);

  // On load, restore the session from the saved token via GET /auth/me.
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me(token)
      .then((data) => setUser(data.user))
      .catch(() => {
        // 401 is already handled by the unauthorized handler (token cleared).
      })
      .finally(() => setLoading(false));
  }, []);

  const startSession = (data) => {
    storeToken(data.access_token);
    setAccessToken(data.access_token);
    setUser(data.user);
  };

  const signIn = async (email, password) => startSession(await authApi.login(email, password));
  const signUp = async (name, email, password) => startSession(await authApi.signup(name, email, password));

  const session = accessToken ? { access_token: accessToken, user } : null;

  return (
    <SessionContext.Provider value={{ session, user, accessToken, signIn, signUp, signOut, loading }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
