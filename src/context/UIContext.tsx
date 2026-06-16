'use client';

import React, { createContext, useContext, useState } from 'react';

interface UIContextType {
  isNotesOpen: boolean;
  setIsNotesOpen: (open: boolean) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  const value = React.useMemo(() => ({ isNotesOpen, setIsNotesOpen }), [isNotesOpen]);

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
}

export function useUIState() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUIState must be used within a UIProvider');
  }
  return context;
}
