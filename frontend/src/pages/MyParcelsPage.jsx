import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage({ parcels, onCancelParcel }) {
  return (
    <div className="container">
      <h2>My Parcels</h2>
      {parcels.length === 0 ? (
        <p>No parcels booked yet.</p>
      ) : (
        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={onCancelParcel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
