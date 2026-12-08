import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    const result = login(email, password);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setError('');
    navigate(result.role === 'agent' ? '/agent' : '/my-parcels');
  }

  function fillDemo(demoEmail, demoPass) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  }

  return (
    <div className="container">
      <div className="card form-card">
        <h2>SwiftParcel Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn">
            Login
          </button>
        </form>

        <div className="demo-box">
          <p>
            <strong>Demo Credentials:</strong>
          </p>
          <p>Customer: customer@swiftparcel.in / customer123</p>
          <p>Agent: agent@swiftparcel.in / agent123</p>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fillDemo('customer@swiftparcel.in', 'customer123')}
            >
              Fill Customer
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fillDemo('agent@swiftparcel.in', 'agent123')}
            >
              Fill Agent
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
