import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_HUBS } from '../data/demoData';

export default function BookParcelPage({ onBookParcel }) {
  const [originHub, setOriginHub] = useState(DEMO_HUBS[0]);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');
  const navigate = useNavigate();

  const estimatedCharge = Math.round(
    (50 + 20 * Number(weightKg)) * (serviceType === 'express' ? 1.5 : 1)
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (!destinationCity.trim() || Number(weightKg) <= 0) return;

    onBookParcel({
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: Number(weightKg),
      serviceType,
      charge: estimatedCharge,
    });

    navigate('/my-parcels');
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
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {DEMO_HUBS.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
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

          <button type="submit" className="btn">
            Confirm Booking
          </button>
        </form>
      </div>
    </div>
  );
}
