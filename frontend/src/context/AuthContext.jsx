import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const DEMO_USERS = {
  'customer@swiftparcel.in': {
    password: 'customer123',
    name: 'Max Patel',
    role: 'customer',
    token: 'demo-customer-token',
  },
  'agent@swiftparcel.in': {
    password: 'agent123',
    name: 'Agent Riya',
    role: 'agent',
    token: 'demo-agent-token',
  },
};

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  function login(email, password) {
    const user = DEMO_USERS[email.trim().toLowerCase()];
    if (!user || user.password !== password) {
      return { success: false, message: 'Invalid email or password.' };
    }
    setCustomer({ name: user.name, email: email.trim().toLowerCase() });
    setToken(user.token);
    setRole(user.role);
    return { success: true, role: user.role };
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
