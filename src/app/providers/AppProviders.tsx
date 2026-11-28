import React, { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

interface Props {
  children: ReactNode;
}

/** All app-wide providers in one place */
const AppProviders = ({ children }: Props) => <SafeAreaProvider>{children}</SafeAreaProvider>;

export default AppProviders;
