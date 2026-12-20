import { Link } from 'react-router-dom';
import { ArrowRight, Car, Clock, MapPin, Shield, Star, Zap } from 'lucide-react';
import { formatCurrency } from '../utils/pricing.js';
import { getHourlyRate } from '../data/parkingLocations.js';

export default function ParkingCard({ location, availability, selectedVehicle, queryParamsString = '' }) {
  const displayRate =
    selectedVehicle && selectedVehicle !== 'All'
      ? getHourlyRate(location, selectedVehicle)
      : location.hourlyRate;

  const availableCount = availability ? availability.availableCount : location.slots.length;
  const totalCount = availability ? availability.totalCompatible : location.slots.length;
  const suffix = queryParamsString ? `?${queryParamsString}` : '';

  return (
    <article className="parking-card">
      <div className="parking-card-banner">
        <div>
          <div className="parking-card-area">{location.area}</div>
          <h3 className="parking-card-title">{location.name}</h3>
        </div>
        <span className="rating-badge" title="Sample rating">
          <Star size={13} fill="#fbbf24" color="#fbbf24" />
          {location.rating.toFixed(1)}
        </span>
      </div>

      <div className="parking-card-body">
        <div className="parking-card-address">
          <MapPin size={16} />
          <span>{location.address}</span>
        </div>

        <div className="parking-meta-row">
          <div>
            <div className="meta-label">
              {selectedVehicle && selectedVehicle !== 'All' ? `${selectedVehicle} Rate` : 'Hourly Rate'}
            </div>
            <div className="meta-value">
              {formatCurrency(displayRate)}
              <span className="meta-unit"> / hr</span>
            </div>
          </div>

          <div>
            <div className="meta-label">Demo Slots Free</div>
            <div className={`meta-value ${availableCount > 0 ? 'green' : 'danger'}`}>
              {availableCount}
              <span className="meta-unit"> / {totalCount}</span>
            </div>
          </div>
        </div>

        <div className="vehicle-badges">
          {location.vehicleTypes.map((type) => (
            <span
              key={type}
              className={`pill ${selectedVehicle === type ? 'pill-navy' : 'pill-muted'}`}
            >
              {type === 'EV' ? <Zap size={12} /> : <Car size={12} />}
              {type}
            </span>
          ))}
        </div>

        <div className="amenity-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} />
            {location.operatingHours}
          </span>
          {location.covered && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Shield size={12} />
              Covered
            </span>
          )}
        </div>

        <div className="parking-card-footer">
          <Link to={`/parking/${location.id}${suffix}`} className="btn btn-primary btn-block">
            View Details
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
