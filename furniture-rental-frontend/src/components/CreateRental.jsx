import React, { useState, useEffect, useCallback } from 'react';
import { furnitureAPI, customerAPI, rentalAPI } from '../services/api';

function CreateRental({ onClose, onSuccess }) {
  const [furniture, setFurniture] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    customerId: '',
    furnitureId: '',
    quantity: 1,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    depositPaid: 0,
    notes: ''
  });
  const [selectedFurniture, setSelectedFurniture] = useState(null);
  const [totalCost, setTotalCost] = useState(0);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [furnitureRes, customersRes] = await Promise.all([
        furnitureAPI.getAll(),
        customerAPI.getAll()
      ]);
      setFurniture(furnitureRes.data);
      setCustomers(customersRes.data);
    } catch (err) {
      setError('Failed to load data. Please try again.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = useCallback(() => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = end - start;
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  }, [formData.startDate, formData.endDate]);

  const calculateTotal = useCallback(() => {
    if (!formData.furnitureId || !formData.startDate || !formData.endDate) {
      setTotalCost(0);
      return;
    }

    const item = furniture.find(f => f._id === formData.furnitureId);
    if (!item) {
      setTotalCost(0);
      return;
    }

    const days = calculateDays();
    if (days <= 0) {
      setTotalCost(0);
      return;
    }

    const cost = item.rentalPricePerDay * formData.quantity * days;
    setTotalCost(cost);
    
    // Auto-calculate deposit based on selected furniture and quantity
    const deposit = item.deposit * formData.quantity;
    setFormData(prev => ({ ...prev, depositPaid: deposit }));
  }, [formData.furnitureId, formData.startDate, formData.endDate, formData.quantity, furniture, calculateDays]);

  useEffect(() => {
    calculateTotal();
  }, [calculateTotal]);

  const validateForm = () => {
    const errors = {};
    
    if (!formData.customerId) {
      errors.customerId = 'Please select a customer';
    }
    
    if (!formData.furnitureId) {
      errors.furnitureId = 'Please select furniture';
    }
    
    if (formData.quantity < 1) {
      errors.quantity = 'Quantity must be at least 1';
    }
    
    if (selectedFurniture && formData.quantity > selectedFurniture.availableQuantity) {
      errors.quantity = `Only ${selectedFurniture.availableQuantity} available`;
    }
    
    if (!formData.startDate) {
      errors.startDate = 'Start date is required';
    }
    
    if (!formData.endDate) {
      errors.endDate = 'End date is required';
    }
    
    if (formData.startDate && formData.endDate && new Date(formData.endDate) <= new Date(formData.startDate)) {
      errors.endDate = 'End date must be after start date';
    }
    
    if (totalCost <= 0) {
      errors.totalCost = 'Total cost must be greater than 0';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    
    try {
      const rentalData = {
        customerId: formData.customerId,
        furnitureId: formData.furnitureId,
        quantity: parseInt(formData.quantity),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        depositPaid: parseFloat(formData.depositPaid),
        notes: formData.notes.trim()
      };

      await rentalAPI.create(rentalData);
      
      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create rental';
      setError(errorMessage);
      console.error('Error creating rental:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleFurnitureChange = (e) => {
    const furnitureId = e.target.value;
    const item = furniture.find(f => f._id === furnitureId);
    
    setSelectedFurniture(item);
    setFormData(prev => ({ 
      ...prev, 
      furnitureId,
      // Reset quantity to 1 when changing furniture
      quantity: 1
    }));
    
    if (validationErrors.furnitureId) {
      setValidationErrors(prev => ({ ...prev, furnitureId: null }));
    }
  };

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="loading">Loading data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="modal-title">Create New Rental</h2>
          <button 
            className="modal-close" 
            onClick={onClose} 
            aria-label="Close modal"
            type="button"
          >
            ×
          </button>
        </div>
        
        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="customerId">Customer *</label>
            <select 
              id="customerId"
              name="customerId" 
              required 
              value={formData.customerId} 
              onChange={handleChange}
              aria-required="true"
              aria-invalid={!!validationErrors.customerId}
            >
              <option value="">Select Customer</option>
              {customers.length === 0 ? (
                <option disabled>No customers available</option>
              ) : (
                customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)
              )}
            </select>
            {validationErrors.customerId && (
              <span className="field-error">{validationErrors.customerId}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="furnitureId">Furniture *</label>
            <select 
              id="furnitureId"
              value={formData.furnitureId} 
              onChange={handleFurnitureChange}
              required
              aria-required="true"
              aria-invalid={!!validationErrors.furnitureId}
            >
              <option value="">Select Furniture</option>
              {furniture.length === 0 ? (
                <option disabled>No furniture available</option>
              ) : (
                furniture
                  .filter(f => f.availableQuantity > 0)
                  .map(f => (
                    <option key={f._id} value={f._id}>
                      {f.name} (${f.rentalPricePerDay}/day) - Available: {f.availableQuantity}
                    </option>
                  ))
              )}
            </select>
            {validationErrors.furnitureId && (
              <span className="field-error">{validationErrors.furnitureId}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="quantity">Quantity *</label>
            <input
              id="quantity"
              type="number"
              name="quantity"
              min="1"
              max={selectedFurniture?.availableQuantity || undefined}
              required
              value={formData.quantity}
              onChange={handleChange}
              aria-required="true"
              aria-invalid={!!validationErrors.quantity}
            />
            {selectedFurniture && (
              <small className="field-hint">
                Maximum available: {selectedFurniture.availableQuantity}
              </small>
            )}
            {validationErrors.quantity && (
              <span className="field-error">{validationErrors.quantity}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Start Date *</label>
              <input 
                id="startDate"
                type="date" 
                name="startDate" 
                required 
                value={formData.startDate} 
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                aria-required="true"
                aria-invalid={!!validationErrors.startDate}
              />
              {validationErrors.startDate && (
                <span className="field-error">{validationErrors.startDate}</span>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="endDate">End Date *</label>
              <input 
                id="endDate"
                type="date" 
                name="endDate" 
                required 
                value={formData.endDate} 
                onChange={handleChange} 
                min={formData.startDate}
                aria-required="true"
                aria-invalid={!!validationErrors.endDate}
              />
              {validationErrors.endDate && (
                <span className="field-error">{validationErrors.endDate}</span>
              )}
            </div>
          </div>

          <div className="form-group info-group">
            <label>Deposit Amount</label>
            <div className="info-value">${parseFloat(formData.depositPaid).toFixed(2)}</div>
          </div>

          <div className="form-group info-group">
            <label>Total Cost</label>
            <div className="info-value total-value">${totalCost.toFixed(2)}</div>
            {validationErrors.totalCost && (
              <span className="field-error">{validationErrors.totalCost}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes (Optional)</label>
            <textarea 
              id="notes"
              name="notes" 
              value={formData.notes} 
              onChange={handleChange} 
              rows="3"
              maxLength="1000"
              placeholder="Add any special instructions or notes..."
            />
            <small className="field-hint">
              {formData.notes.length}/1000 characters
            </small>
          </div>

          <div className="modal-actions">
            <button 
              type="submit" 
              className="submit-btn" 
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? 'Creating...' : 'Create Rental'}
            </button>
            <button 
              type="button" 
              className="cancel-btn" 
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateRental;