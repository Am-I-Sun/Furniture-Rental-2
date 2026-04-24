import React from 'react';
import { useModal } from '../contexts/ModalContext';
import AddFurniture from './AddFurniture';
import AddCustomer from './AddCustomer';
import CreateRental from './CreateRental';

function ModalContainer() {
  const { modalType, closeModal } = useModal();

  if (!modalType) return null;

  const renderModal = () => {
    switch (modalType) {
      case 'furniture':
        return <AddFurniture onClose={closeModal} />;
      case 'customer':
        return <AddCustomer onClose={closeModal} />;
      case 'rental':
        return <CreateRental onClose={closeModal} />;
      default:
        return null;
    }
  };

  return renderModal();
}

export default ModalContainer;