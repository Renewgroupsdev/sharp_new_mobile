import React, { useMemo } from 'react';

import { useNavConfig } from '../../../navigation/dynamic/navConfigStore';
import AccessRestrictedScreen from '../../access/view/AccessRestrictedScreen';
import { DASHBOARD_REGISTRY } from '../registry/dashboardRegistry';

/**
 * The common Home tab. Shows the dashboard named in the role's nav config
 * (admin -> AdminDashboardScreen). Unknown dashboard id -> restricted screen.
 */
const DashboardHostScreen = (props: object) => {
  const { dashboard } = useNavConfig();

  const Dashboard = useMemo(() => DASHBOARD_REGISTRY[dashboard]?.() ?? null, [dashboard]);

  if (!Dashboard) {
    return <AccessRestrictedScreen />;
  }
  return <Dashboard {...props} />;
};

export default DashboardHostScreen;
