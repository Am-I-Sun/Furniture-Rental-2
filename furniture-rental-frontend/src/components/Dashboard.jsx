import React, { useState, useEffect } from 'react';
import { furnitureAPI, customerAPI, rentalAPI } from '../services/api';
import socketService from '../services/socket';

function Dashboard() {
  const [stats, setStats] = useState({
    totalFurniture: 0,
    availableFurniture: 0,
    totalCustomers: 0,
    activeRentals: 0,
    overdueRentals: 0,
    monthlyRevenue: 0
  });
  const [recentRentals, setRecentRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRental, setEditingRental] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [furnitureList, setFurnitureList] = useState([]);
  const [customerList, setCustomerList] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    loadReferenceData();

    // Listen for real-time updates
    socketService.on('rentalCreated', () => fetchDashboardData());
    socketService.on('rentalReturned', () => fetchDashboardData());
    socketService.on('inventoryUpdated', () => fetchDashboardData());
    socketService.on('rentalUpdated', () => fetchDashboardData());

    return () => {
      socketService.off('rentalCreated');
      socketService.off('rentalReturned');
      socketService.off('inventoryUpdated');
      socketService.off('rentalUpdated');
    };
  }, []);

  const loadReferenceData = async () => {
    try {
      const [furnitureRes, customersRes] = await Promise.all([
        furnitureAPI.getAll(),
        customerAPI.getAll()
      ]);
      setFurnitureList(furnitureRes.data);
      setCustomerList(customersRes.data);
    } catch (error) {
      console.error('Error loading reference data:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [furnitureRes, customersRes, rentalsRes] = await Promise.all([
        furnitureAPI.getAll(),
        customerAPI.getAll(),
        rentalAPI.getAll()
      ]);

      const furniture = furnitureRes.data;
      const customers = customersRes.data;
      const rentals = rentalsRes.data;

      const availableFurniture = furniture.reduce((sum, item) => sum + item.availableQuantity, 0);
      const activeRentals = rentals.filter(r => r.status === 'active');
      const overdueRentals = rentals.filter(r => r.status === 'overdue');

      // Calculate monthly revenue (current month)
      const currentMonth = new Date().getMonth();
      const monthlyRevenue = rentals
        .filter(r => new Date(r.createdAt).getMonth() === currentMonth && r.status === 'completed')
        .reduce((sum, r) => sum + r.totalAmount, 0);

      setStats({
        totalFurniture: furniture.length,
        availableFurniture,
        totalCustomers: customers.length,
        activeRentals: activeRentals.length,
        overdueRentals: overdueRentals.length,
        monthlyRevenue
      });

      setRecentRentals(rentals.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const handleEdit = (rental) => {
    setEditingRental(rental._id);
    setEditForm({
      customerId: rental.customer?._id || '',
      furnitureId: rental.furniture?._id || '',
      quantity: rental.availableQuantity,
      startDate: new Date(rental.startDate).toISOString().split('T')[0],
      endDate: new Date(rental.endDate).toISOString().split('T')[0],
      status: rental.status
    });
  };

  const handleUpdate = async (rentalId) => {
    try {
      await rentalAPI.update(rentalId, editForm);
      setEditingRental(null);
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating rental:', error);
      alert('Failed to update rental. Please try again.');
    }
  };

  const handleDelete = async (rentalId) => {
    if (window.confirm('Are you sure you want to delete this rental? This action cannot be undone.')) {
      try {
        await rentalAPI.delete(rentalId);
        fetchDashboardData();
      } catch (error) {
        console.error('Error deleting rental:', error);
        alert('Failed to delete rental. Please try again.');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingRental(null);
    setEditForm({});
  };

  const handleEditChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.totalFurniture}</h3>
            <p>Total Furniture Items</p>
            <small>{stats.availableFurniture} available</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.totalCustomers}</h3>
            <p>Total Customers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.activeRentals}</h3>
            <p>Active Rentals</p>
            {stats.overdueRentals > 0 && (
              <small className="overdue">{stats.overdueRentals} overdue</small>
            )}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>${stats.monthlyRevenue}</h3>
            <p>Revenue This Month</p>
          </div>
        </div>
      </div>

      <div className="recent-rentals">
        <h3>Recent Rentals</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Furniture</th>
              <th>Quantity</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {recentRentals.map(rental => (
              <tr key={rental._id}>
                {editingRental === rental._id ? (
                  <>
                    <td>
                      <select 
                        value={editForm.customerId} 
                        onChange={(e) => handleEditChange('customerId', e.target.value)}
                      >
                        <option value="">Select Customer</option>
                        {customerList.map(c => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select 
                        value={editForm.furnitureId} 
                        onChange={(e) => handleEditChange('furnitureId', e.target.value)}
                      >
                        <option value="">Select Furniture</option>
                        {furnitureList.map(f => (
                          <option key={f._id} value={f._id}>{f.name}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input 
                        type="number" 
                        value={editForm.quantity} 
                        onChange={(e) => handleEditChange('quantity', parseInt(e.target.value))}
                        min="1"
                      />
                    </td>
                    <td>
                      <input 
                        type="date" 
                        value={editForm.startDate} 
                        onChange={(e) => handleEditChange('startDate', e.target.value)}
                      />
                    </td>
                    <td>
                      <input 
                        type="date" 
                        value={editForm.endDate} 
                        onChange={(e) => handleEditChange('endDate', e.target.value)}
                        min={editForm.startDate}
                      />
                    </td>
                    <td>
                      <select 
                        value={editForm.status} 
                        onChange={(e) => handleEditChange('status', e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="overdue">Overdue</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button disabled onClick={() => handleUpdate(rental._id)} className="save-btn">Save</button>
                      <button onClick={handleCancelEdit} className="cancel-btn">Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{rental.customer?.name}</td>
                    <td>{rental.furniture?.name}</td>
                    <td>{rental.quantity}</td>
                    <td>{new Date(rental.startDate).toLocaleDateString()}</td>
                    <td>{new Date(rental.endDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${rental.status}`}>
                        {rental.status}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleEdit(rental)} className="edit-btn">Edit</button>
                      <button 
                        onClick={() => handleDelete(rental._id)} 
                        className="delete-btn"
                        title="Delete rental"
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
