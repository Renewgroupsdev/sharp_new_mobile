import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../../core/theme/colors';
import AlertToneIcon from './AlertIcons';
import { AlertButton, AlertItem, AppAlert } from './AppAlert';

/** Every alert follows the app theme; only the icon shape changes with the tone. */
const THEME = { main: colors.primary, soft: colors.primarySoft };

/** Mount once (App.tsx). Draws the alert at the front of AppAlert's queue. */
const AppAlertHost = () => {
  const item = useSyncExternalStore(AppAlert.subscribe, AppAlert.current);

  // Keep the last alert on screen while it animates out
  const [shown, setShown] = useState<AlertItem | undefined>(item);
  const backdrop = useRef(new Animated.Value(0)).current;
  const card = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (item) {
      setShown(item);
      backdrop.setValue(0);
      card.setValue(0);
      Animated.parallel([
        Animated.timing(backdrop, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(card, { toValue: 1, friction: 7, tension: 90, useNativeDriver: true }),
      ]).start();
    } else if (shown) {
      Animated.parallel([
        Animated.timing(backdrop, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(card, { toValue: 0, duration: 150, useNativeDriver: true }),
      ]).start(() => setShown(undefined));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item]);

  const onButton = useCallback((b: AlertButton) => item && AppAlert.close(item, b), [item]);

  const onDismiss = useCallback(() => {
    if (item?.cancelable) {
      const cancel = item.buttons.find(b => b.style === 'cancel');
      AppAlert.close(item, cancel);
    }
  }, [item]);

  if (!shown) {
    return null;
  }

  const tone = THEME;
  const stacked = shown.buttons.length > 2;

  const cardStyle = {
    opacity: card,
    transform: [
      { scale: card.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
      { translateY: card.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
    ],
  };

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onDismiss}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdrop }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessible={false} />
        </Animated.View>

        <Animated.View style={[styles.card, cardStyle]} accessibilityViewIsModal>
          {/* Coloured strip on top */}
          <View style={[styles.strip, { backgroundColor: tone.main }]} />

          {/* Icon with halo */}
          <View style={[styles.halo, { backgroundColor: tone.soft }]}>
            <View style={[styles.iconCircle, { backgroundColor: tone.main }]}>
              <AlertToneIcon tone={shown.tone} color={colors.onPrimary} size={28} />
            </View>
          </View>

          <Text style={styles.title} accessibilityRole="header">
            {shown.title}
          </Text>
          {shown.message ? <Text style={styles.message}>{shown.message}</Text> : null}

          <View style={[styles.buttons, stacked && styles.buttonsStacked]}>
            {shown.buttons.map((b, i) => {
              const isCancel = b.style === 'cancel';
              const fill = tone.main;
              return (
                <Pressable
                  key={`${b.text}-${i}`}
                  onPress={() => onButton(b)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.button,
                    !stacked && styles.buttonFlex,
                    isCancel ? styles.cancelButton : [styles.filledButton, { backgroundColor: fill, shadowColor: fill }],
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.buttonText, isCancel ? styles.cancelText : styles.filledText]}>
                    {b.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  backdrop: { backgroundColor: 'rgba(10, 22, 40, 0.55)' },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingTop: 30,
    paddingHorizontal: 22,
    paddingBottom: 22,
    alignItems: 'center',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.25,
        shadowRadius: 30,
      },
      android: { elevation: 16 },
    }),
  },
  strip: { position: 'absolute', top: 0, left: 0, right: 0, height: 5 },
  halo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  message: {
    marginTop: 8,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  buttons: { marginTop: 24, flexDirection: 'row', gap: 12, alignSelf: 'stretch' },
  buttonsStacked: { flexDirection: 'column' },
  button: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonFlex: { flex: 1 },
  cancelButton: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  filledButton: {
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10 },
      android: { elevation: 3 },
    }),
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  buttonText: { fontSize: 15.5, fontWeight: '700' },
  cancelText: { color: colors.text },
  filledText: { color: colors.onPrimary },
});

export default AppAlertHost;
