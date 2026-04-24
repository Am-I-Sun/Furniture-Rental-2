import React, { useState, useEffect } from 'react';
import { ModalProvider, useModal } from './contexts/ModalContext';

import ModalContainer from './components/ModalContainer';
import Dashboard from './components/Dashboard';

import FurnitureList from './components/FurnitureList';
import CustomerList from './components/CustomerList';

import RentalList from './components/RentalList';
import socketService from './services/socket';
import './App.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);
  const { openModal } = useModal();

  useEffect(() => {
    socketService.connect();

    const handleRefresh = () => {
      setRefreshKey(prev => prev + 1);
    };

    window.addEventListener('refreshData', handleRefresh);
    
    socketService.on('furnitureAdded', handleRefresh);
    socketService.on('rentalCreated', handleRefresh);
    socketService.on('inventoryUpdated', handleRefresh);

    return () => {
      socketService.disconnect();
      window.removeEventListener('refreshData', handleRefresh);
    };
  }, []);

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return <Dashboard key={refreshKey} />;
      case 'furniture':
        return <FurnitureList key={refreshKey} />;
      case 'customers':
        return <CustomerList key={refreshKey} />;
      case 'rentals':
        return <RentalList key={refreshKey} />;
      default:
        return <Dashboard key={refreshKey} />;
    }
  };

  return (
    <div className="App">
      <nav className="navbar">
        <div className="nav-container">
          <h1 className="nav-title"> Furniture Rental Manager</h1>
          <div className="nav-tabs">
            <button 
              className={activeTab === 'dashboard' ? 'active' : ''} 
              onClick={() => setActiveTab('dashboard')}
            >
               Dashboard
            </button>
            <button 
              className={activeTab === 'furniture' ? 'active' : ''} 
              onClick={() => setActiveTab('furniture')}
            >
               Furniture
            </button>
            <button 
              className={activeTab === 'customers' ? 'active' : ''} 
              onClick={() => setActiveTab('customers')}
            >
               Customers
            </button>
            <button 
              className={activeTab === 'rentals' ? 'active' : ''} 
              onClick={() => setActiveTab('rentals')}
            >
               Rentals
            </button>
          </div>
        </div>
      </nav>

      <div className="main-content">
        {renderContent()}
      </div>

      <div className="fab-container">
        <button className="fab" onClick={() => openModal('furniture')}>
           Add Furniture
        </button>
        <button className="fab customer" onClick={() => openModal('customer')}>
           Add Customer
        </button>
        <button className="fab rental" onClick={() => openModal('rental')}>
           New Rental
        </button>
      </div>

      <ModalContainer />
    </div>
  );
}

function App() {
  return (
    <ModalProvider>
      <AppContent />
    </ModalProvider>
  );
}

export default App;
