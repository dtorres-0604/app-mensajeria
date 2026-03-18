import React, { PropsWithChildren, createContext, useContext, useMemo } from 'react';
import { AppContainer, createAppContainer } from '../di/AppContainer';

const AppContext = createContext<AppContainer | null>(null);

export const AppProvider = ({ children }: PropsWithChildren): React.JSX.Element => {
  const container = useMemo(() => createAppContainer(), []);
  return <AppContext.Provider value={container}>{children}</AppContext.Provider>;
};

export const useAppContainer = (): AppContainer => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContainer debe usarse dentro de AppProvider');
  }

  return context;
};
