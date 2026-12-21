import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { USER_STORAGE_KEY } from '../api/axiosClient';
import type { LoginPayload, User } from '../types/auth';
import { AuthContext } from './useAuth';

function readCachedUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readCachedUser());
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);

  useEffect(() => {
    let isCancelled = false;

    authApi
      .getMe()
      .then((me) => {
        if (isCancelled) return;
        if (me) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me));
          setUser(me);
        }
      })
      .catch(() => {
        if (isCancelled) return;
        localStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
      })
      .finally(() => {
        if (!isCancelled) {
          setIsCheckingSession(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const setSession = useCallback((nextUser: User) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const updateUser = useCallback((nextUser: User) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const me = await authApi.getMe();
    updateUser(me);
    return me;
  }, [updateUser]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const authData = await authApi.login(payload);
      const maybeDirectUser = authData as unknown as User;

      let loggedInUser = authData?.user;
      if (
        !loggedInUser &&
        maybeDirectUser &&
        typeof maybeDirectUser === 'object' &&
        ('id' in maybeDirectUser || 'username' in maybeDirectUser)
      ) {
        loggedInUser = maybeDirectUser;
      }

      if (!loggedInUser) {
        loggedInUser = await authApi.getMe();
      }

      setSession(loggedInUser);
      return loggedInUser;
    },
    [setSession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Always clear local cached user even if session already expired
    } finally {
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading: isCheckingSession && !user,
        login,
        setSession,
        updateUser,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
