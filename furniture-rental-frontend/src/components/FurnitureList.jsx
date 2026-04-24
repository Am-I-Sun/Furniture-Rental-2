import React, { useState, useEffect } from 'react';
import { furnitureAPI } from '../services/api';
import socketService from '../services/socket';

function FurnitureList() {
  const [furniture, setFurniture] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchFurniture();

    // Listen for real-time updates
    socketService.on('furnitureAdded', () => fetchFurniture());
    socketService.on('furnitureUpdated', () => fetchFurniture());
    socketService.on('furnitureDeleted', () => fetchFurniture());
    socketService.on('inventoryUpdated', () => fetchFurniture());

    return () => {
      socketService.off('furnitureAdded');
      socketService.off('furnitureUpdated');
      socketService.off('furnitureDeleted');
      socketService.off('inventoryUpdated');
    };
  }, []);

  const fetchFurniture = async () => {
    try {
      const response = await furnitureAPI.getAll();
      setFurniture(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching furniture:', error);
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await furnitureAPI.delete(id);
        fetchFurniture();
      } catch (error) {
        console.error('Error deleting furniture:', error);
      }
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);

    setEditForm({
      name: item.name || '',
      category: item.category || '',
      totalQuantity: item.totalQuantity || item.quantity || 0,
      availableQuantity: item.availableQuantity || 0,
      rentalPricePerDay: item.rentalPricePerDay || 0,
      deposit: item.deposit || 0,
      status: item.status || 'available'
    });
  };
  
  const handleUpdate = async (id) => {
      console.log("SENDING:", editForm);
    try {
      const payload = {
        ...editForm,
        totalQuantity: Number(editForm.totalQuantity),
        availableQuantity: Number(editForm.availableQuantity),
        rentalPricePerDay: Number(editForm.rentalPricePerDay),
        deposit: Number(editForm.deposit)
      };

      await furnitureAPI.update(id, payload);
      setEditingId(null);
      fetchFurniture();
    } catch (error) {
      console.error(error.response?.data);
    }
  };


  if (loading) return <div className="loading">Loading furniture...</div>;

  return (
    <div className="furniture-list">
      <h2>Furniture Inventory</h2>
      
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Total Quantity</th>
            <th>Available</th>
            <th>Price/Day</th>
            <th>Deposit</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {furniture.map(item => (
            <tr key={item._id}>
              {editingId === item._id ? (
                <>
                  <td><input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} /></td>
                  <td>
                    <select value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})}>
                      <option value="Sofa">Sofa</option>
                      <option value="Bed">Bed</option>
                      <option value="Table">Table</option>
                      <option value="Chair">Chair</option>
                      <option value="Desk">Desk</option>
                      <option value="Cabinet">Cabinet</option>
                    </select>
                  </td>
                  <td>
                    <input 
                      type="number" 
                      value={editForm.totalQuantity}
                      onChange={e => setEditForm({
                        ...editForm, 
                        totalQuantity: Number(e.target.value)
                      })} 
                    />
                  </td>
                  <td>{item.availableQuantity}</td>
                  <td><input type="number" value={editForm.rentalPricePerDay} onChange={e => setEditForm({...editForm, rentalPricePerDay: parseFloat(e.target.value)})} /></td>
                  <td><input type="number" value={editForm.deposit} onChange={e => setEditForm({...editForm, deposit: parseFloat(e.target.value)})} /></td>
                  <td>
                    <select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})}>
                      <option value="available">Available</option>
                      <option value="rented">Rented</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </td>
                  <td>
                    <button onClick={() => handleUpdate(item._id)} className="save-btn">Save</button>
                    <button onClick={() => setEditingId(null)} className="cancel-btn">Cancel</button>
                  </td>
                </>
              ) : (
                <>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.totalQuantity}</td>
                  <td className={item.availableQuantity === 0 ? 'out-of-stock' : ''}>
                    {item.availableQuantity}
                  </td>
                  <td>${item.rentalPricePerDay}</td>
                  <td>${item.deposit}</td>
                  <td>
                    <span className={`status-badge ${item.status}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleEdit(item)} className="edit-btn">Edit</button>
                    <button onClick={() => handleDelete(item._id)} className="delete-btn">Delete</button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default FurnitureList;