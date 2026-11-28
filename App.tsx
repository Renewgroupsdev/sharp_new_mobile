/**
 * App entry: providers + navigation.
 * Flow: Splash -> Login -> role -> tabs (Home dashboard + Profile)
 *
 * @format
 */
import React from 'react';

import AppProviders from './src/app/providers/AppProviders';
import AppNavigator from './src/navigation/AppNavigator';
import { AppAlertHost } from './src/shared/alert';

const App = () => (
  <AppProviders>
    <AppNavigator />
    <AppAlertHost />
  </AppProviders>
);

export default App;
