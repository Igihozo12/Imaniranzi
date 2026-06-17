import { createContext, useContext, useState, useEffect } from 'react';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  useEffect(() => {
    const s = localStorage.getItem('user');
    if (s) try { setUser(JSON.parse(s)); } catch {}
  }, []);
  const login = (u, t) => {
    setUser(u); setToken(t);
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(u));
  };
  const logout = () => {
    setUser(null); setToken(null);
    localStorage.removeItem('token'); localStorage.removeItem('user');
  };
  return <Ctx.Provider value={{ user, token, login, logout }}>{children}</Ctx.Provider>;
};
