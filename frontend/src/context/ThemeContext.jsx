import { createContext, useContext, useState, useEffect } from 'react';
const Ctx = createContext();
export const useTheme = () => useContext(Ctx);
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light');
  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
};
