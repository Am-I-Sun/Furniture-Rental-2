import React, { createContext, useContext, useState, useCallback } from 'react';

const ModalContext = createContext();

export function ModalProvider({ children }) {
  const [modalType, setModalType] = useState(null); // 'furniture', 'customer', 'rental'
  const [modalProps, setModalProps] = useState({});

  const openModal = useCallback((type, props = {}) => {
    setModalType(type);
    setModalProps(props);
  }, []);

  const closeModal = useCallback(() => {
    setModalType(null);
    setModalProps({});
  }, []);

  return (
    <ModalContext.Provider value={{ modalType, modalProps, openModal, closeModal }}>
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
}