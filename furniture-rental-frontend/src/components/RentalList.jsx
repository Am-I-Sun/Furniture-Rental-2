import React, { useState, useEffect, useCallback } from 'react';
import { rentalAPI } from '../services/api';
import socketService from '../services/socket';
import PickupSchedule from './PickupSchedule';

function RentalList() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showPickupModal, setShowPickupModal] = useState(null);

  // Define fetchRentals with useCallback to avoid recreating
  const fetchRentals = useCallback(async () => {
    setLoading(true);
    try {
      let response;
      if (filter === 'active') {
        response = await rentalAPI.getActive();
      } else if (filter === 'overdue') {
        response = await rentalAPI.getOverdue();
      } else {
        response = await rentalAPI.getAll();
      }
      setRentals(response.data);
    } catch (error) {
      console.error('Error fetching rentals:', error);
    } finally {
      setLoading(false);
    }
  }, [filter]); // Add filter as dependency

  // Initial fetch and fetch when filter changes
  useEffect(() => {
    fetchRentals();
  }, [filter, fetchRentals]); // Add dependencies

  // Socket events - refresh when real-time updates happen
  useEffect(() => {
    const handleRefresh = () => {
      fetchRentals();
    };

    socketService.on('rentalCreated', handleRefresh);
    socketService.on('rentalReturned', handleRefresh);
    socketService.on('rentalCancelled', handleRefresh);
    socketService.on('pickupScheduled', handleRefresh);

    return () => {
      socketService.off('rentalCreated', handleRefresh);
      socketService.off('rentalReturned', handleRefresh);
      socketService.off('rentalCancelled', handleRefresh);
      socketService.off('pickupScheduled', handleRefresh);
    };
  }, [fetchRentals]); // Add fetchRentals as dependency

  const handleReturn = async (id) => {
    if (window.confirm('Mark this rental as returned?')) {
      try {
        await rentalAPI.returnFurniture(id);
        fetchRentals(); // Refresh after return
      } catch (error) {
        console.error('Error returning furniture:', error);
        alert('Error returning furniture: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Cancel this rental?')) {
      try {
        await rentalAPI.cancel(id);
        fetchRentals(); // Refresh after cancel
      } catch (error) {
        console.error('Error cancelling rental:', error);
        alert('Error cancelling rental: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  if (loading) return <div className="loading">Loading rentals...</div>;

  return (
    <div className="rental-list">
      <h2>Rentals Management</h2>
      
      <div className="filter-buttons">
        <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>All</button>
        <button onClick={() => setFilter('active')} className={filter === 'active' ? 'active' : ''}>Active</button>
        <button onClick={() => setFilter('overdue')} className={filter === 'overdue' ? 'active' : ''}>Overdue</button>
      </div>

      {rentals.length === 0 ? (
        <div className="no-data">No rentals found</div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Furniture</th>
              <th>Quantity</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Pickup</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rentals.map(rental => (
              <tr key={rental._id}>
                <td>{rental.customer?.name}</td>
                <td>{rental.furniture?.name}</td>
                <td>{rental.quantity}</td>
                <td>{new Date(rental.startDate).toLocaleDateString()}</td>
                <td>{new Date(rental.endDate).toLocaleDateString()}</td>
                <td>${rental.totalAmount}</td>
                <td>
                  <span className={`status-badge ${rental.status}`}>
                    {rental.status}
                  </span>
                </td>
                <td>
                  {rental.status === 'active' && !rental.pickupScheduled?.confirmed && (
                    <button onClick={() => setShowPickupModal(rental)} className="pickup-btn">
                      Schedule Pickup
                    </button>
                  )}
                  {rental.pickupScheduled?.confirmed && (
                    <span className="pickup-scheduled">
                      📅 {new Date(rental.pickupScheduled.date).toLocaleDateString()}
                    </span>
                  )}
                </td>
                <td>
                  {rental.status === 'active' && (
                    <>
                      <button onClick={() => handleReturn(rental._id)} className="return-btn">
                        Return
                      </button>
                      <button onClick={() => handleCancel(rental._id)} className="cancel-btn">
                        Cancel
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showPickupModal && (
        <PickupSchedule 
          rental={showPickupModal} 
          onClose={() => setShowPickupModal(null)}
          onSchedule={fetchRentals}
        />
      )}
    </div>
  );
}

export default RentalList;