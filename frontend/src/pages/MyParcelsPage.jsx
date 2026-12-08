import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch parcels');
        }

        const data = await res.json();
        if (active) {
          setParcels(Array.isArray(data) ? data : data.parcels || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target?._id) return;

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!res.ok) {
        setError('Unable to cancel parcel. Please try again.');
        return;
      }

      const data = await res.json();
      const updated = data.parcel || data;
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? { ...p, ...updated } : p))
      );
    } catch {
      setError('Unable to cancel parcel. Please try again.');
    }
  }

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="container">
      <div className="parcel-header">
        <h2>My Parcels</h2>
        <div className="form-group" style={{ marginBottom: 0, minWidth: '180px' }}>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p>No parcels found.</p>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
