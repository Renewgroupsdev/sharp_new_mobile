import React, { memo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import AppButton from './AppButton';

interface Props {
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/** Full-screen loading spinner or error message with a Retry button */
const StateView = ({ loading, error, onRetry }: Props) => (
  <View style={styles.box}>
    {loading ? (
      <ActivityIndicator size="large" color={colors.primary} />
    ) : (
      <>
        <Text style={styles.title}>Could not load</Text>
        <Text style={styles.message}>{error}</Text>
        {onRetry ? <AppButton title="Retry" variant="outline" onPress={onRetry} /> : null}
      </>
    )}
  </View>
);

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  message: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginBottom: 6 },
});

export default memo(StateView);
