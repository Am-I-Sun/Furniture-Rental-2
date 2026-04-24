import React, { useState } from 'react';
import { furnitureAPI } from '../services/api';

function AddFurniture({ onClose }) {
  const [formData, setFormData] = useState({
  name: '',
  category: 'Sofa',
  totalQuantity: 1,
  availableQuantity: 1,
  rentalPricePerDay: 0,
  deposit: 0,
  description: '',
  status: 'available'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setLoading(true);
    setError('');

    try {
      await furnitureAPI.create({
        ...formData,
        availableQuantity: formData.quantity
      });

      // Close modal on success
      onClose();

    } catch (err) {
      console.error('Add furniture error:', err);
      setError(err.response?.data?.message || 'Failed to add furniture');
      setLoading(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add New Furniture</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="Sofa">Sofa</option>
              <option value="Bed">Bed</option>
              <option value="Table">Table</option>
              <option value="Chair">Chair</option>
              <option value="Desk">Desk</option>
              <option value="Cabinet">Cabinet</option>
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>Price per Day ($) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.rentalPricePerDay}
                onChange={(e) => setFormData({ ...formData, rentalPricePerDay: parseFloat(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Deposit ($) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={formData.deposit}
              onChange={(e) => setFormData({ ...formData, deposit: parseFloat(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Adding...' : 'Add Furniture'}
            </button>
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddFurniture;