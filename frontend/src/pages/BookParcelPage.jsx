import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        if (!res.ok) throw new Error('Failed to load hubs');
        const data = await res.json();
        const hubList = Array.isArray(data) ? data : data.hubs || [];
        if (active) {
          setHubs(hubList);
          if (hubList.length > 0) {
            setOriginHubId(hubList[0]._id);
          }
        }
      } catch {
        if (active) {
          setError('Unable to load origin hubs. Backend may be offline.');
        }
      }
    }

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  const estimatedCharge = Math.round(
    (50 + 20 * Number(weightKg)) * (serviceType === 'express' ? 1.5 : 1)
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!originHubId || !destinationCity.trim() || Number(weightKg) <= 0) return;

    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || 'Unable to book parcel.');
        return;
      }

      const created = data.parcel || data;
      setBookedTrackingId(created.trackingId || '');
      setDestinationCity('');
    } catch {
      setError('Unable to connect to server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card form-card">
        <h2>Book a Parcel</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              {hubs.length === 0 && <option value="">No hubs available</option>}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name || hub.city || hub._id}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              min="0.5"
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="estimate-box">
            Estimated Charge: ₹{estimatedCharge}
          </div>

          {error && <p className="error-text">{error}</p>}
          {bookedTrackingId && (
            <p className="estimate-box">
              Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>
            </p>
          )}

          <button type="submit" className="btn" disabled={submitting || hubs.length === 0}>
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
