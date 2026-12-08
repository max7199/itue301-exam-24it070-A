import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  async function login(email, password) {
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          message: data.message || 'Invalid email or password.',
        };
      }

      const user = data.user || data.customer || {};
      const userRole = data.role || user.role || 'customer';

      setCustomer(user);
      setToken(data.token);
      setRole(userRole);
      return { success: true, role: userRole };
    } catch {
      return {
        success: false,
        message: 'Unable to connect to server. Please try again.',
      };
    }
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
