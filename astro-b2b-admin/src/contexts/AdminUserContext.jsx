import React, { createContext, useContext } from 'react';

const AdminUserContext = createContext();

export const AdminUserProvider = ({ children, value }) => {
  return (
    <AdminUserContext.Provider value={value}>
      {children}
    </AdminUserContext.Provider>
  );
};

export const useAdminUser = () => {
  const context = useContext(AdminUserContext);
  if (!context) {
    throw new Error('useAdminUser must be used within an AdminUserProvider');
  }
  return context;
};

export default AdminUserContext;
