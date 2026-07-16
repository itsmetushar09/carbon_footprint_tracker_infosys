import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const getStorage = () => sessionStorage;

export function getDefaultRouteForRole(role) {
  return role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/user/dashboard';
}

export function AuthProvider({ children }) {
  const [auth, setAuthState] = useState(() => JSON.parse(getStorage().getItem('carbon-auth') || 'null'));

  const setAuth = (value) => {
    setAuthState(value);
    if (value) {
      getStorage().setItem('carbon-auth', JSON.stringify(value));
    } else {
      getStorage().removeItem('carbon-auth');
    }
  };

  const logout = () => setAuth(null);
  const isAuthenticated = Boolean(auth?.token);

  const value = useMemo(() => ({ auth, setAuth, logout, isAuthenticated }), [auth, isAuthenticated]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
