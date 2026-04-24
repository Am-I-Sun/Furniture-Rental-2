import React, { useState } from 'react';
import { rentalAPI } from '../services/api';

function PickupSchedule({ rental, onClose, onSchedule }) {
  const [formData, setFormData] = useState({
    pickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    pickupAddress: rental.customer?.address?.street || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await rentalAPI.schedulePickup(rental._id, {
        pickupDate: formData.pickupDate,
        pickupAddress: formData.pickupAddress
      });
      alert('Pickup scheduled successfully!');
      onSchedule();
      onClose();
    } catch (error) {
      console.error('Error scheduling pickup:', error);
      alert('Error scheduling pickup');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Schedule Pickup for {rental.customer?.name}</h2>
        <p><strong>Furniture:</strong> {rental.furniture?.name} x{rental.quantity}</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Pickup Date *</label>
            <input
              type="date"
              required
              value={formData.pickupDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setFormData({ ...formData, pickupDate: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Pickup Address *</label>
            <textarea
              required
              value={formData.pickupAddress}
              onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
              rows="3"
              placeholder="Enter complete pickup address"
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="submit-btn">Schedule Pickup</button>
            <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PickupSchedule;