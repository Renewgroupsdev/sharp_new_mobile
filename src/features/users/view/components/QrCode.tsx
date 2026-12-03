import React, { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '../../../../core/theme/colors';
import { qrMatrix } from '../../../../core/utils/qrCode';

/** Real, scannable QR code drawn with react-native-svg (no extra package) */
const QrCode = ({ value, size = 104 }: { value: string; size?: number }) => {
  const { d, n } = useMemo(() => {
    const m = qrMatrix(value);
    let path = '';
    m.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark) {
          path += `M${x} ${y}h1v1h-1z`;
        }
      }),
    );
    return { d: path, n: m.length };
  }, [value]);

  return (
    <View style={styles.box}>
      <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
        <Path d={d} fill={colors.text} />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    padding: 10,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

export default memo(QrCode);
