import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [selectedPostToShare, setSelectedPostToShare] = useState(null);
  const [feedRefreshTrigger, setFeedRefreshTrigger] = useState(0);

  const triggerFeedRefresh = () => {
    setFeedRefreshTrigger((prev) => prev + 1);
  };

  return (
    <AppContext.Provider
      value={{
        selectedPostToShare,
        setSelectedPostToShare,
        feedRefreshTrigger,
        triggerFeedRefresh,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
