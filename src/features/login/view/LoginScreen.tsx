import React, { memo, useEffect, useRef } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../../core/theme/colors';
import { AppButton, AppTextField, RememberCheckbox } from '../../../shared/components';
import { useLoginViewModel } from '../viewmodel/useLoginViewModel';

const CURRENT_YEAR = new Date().getFullYear();

/** Colored top section with soft decorative circles + logo badge */
const LoginHero = memo(() => (
  <View style={styles.hero}>
    <View style={[styles.blob, styles.blobTopRight]} />
    <View style={[styles.blob, styles.blobBottomLeft]} />
    <View style={[styles.ring, styles.ringTopLeft]} />

    <SafeAreaView edges={['top']} style={styles.heroInner}>
      <View style={styles.logoRing}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>S</Text>
        </View>
      </View>
      <Text style={styles.brand}>Sharp</Text>
    </SafeAreaView>
  </View>
));

const LoginScreen = () => {
  const vm = useLoginViewModel();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Keep the password field and button above the keyboard.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => sub.remove();
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <LoginHero />

        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <Text style={styles.title} accessibilityRole="header">
            Welcome back
          </Text>
          <Text style={styles.subtitle}>Log in with your employee ID to continue</Text>

          <View style={styles.form}>
            <AppTextField
              label="Employee ID"
              placeholder="e.g. EMP001"
              value={vm.empCode}
              onChangeText={vm.onChangeEmpCode}
              onBlur={vm.onBlurEmpCode}
              error={vm.empCodeError}
              returnKeyType="next"
              onSubmitEditing={vm.focusPassword}
              editable={!vm.isLoading}
            />

            <AppTextField
              ref={vm.passwordRef}
              label="Password"
              placeholder="Enter your password"
              value={vm.password}
              onChangeText={vm.onChangePassword}
              onBlur={vm.onBlurPassword}
              error={vm.passwordError}
              secureTextEntry={!vm.showPassword}
              onToggleSecure={vm.toggleShowPassword}
              returnKeyType="go"
              onSubmitEditing={vm.onSubmit}
              editable={!vm.isLoading}
            />
          </View>

          <View style={styles.optionsRow}>
            <RememberCheckbox
              checked={vm.remember}
              onToggle={vm.toggleRemember}
              disabled={vm.isLoading}
            />
            <Pressable
              onPress={vm.onForgotPassword}
              hitSlop={8}
              style={styles.linkHit}
              accessibilityRole="link"
            >
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
          </View>

          {vm.generalError ? (
            <View style={styles.banner} accessibilityLiveRegion="polite">
              <Text style={styles.bannerIcon}>!</Text>
              <Text style={styles.bannerText}>{vm.generalError}</Text>
            </View>
          ) : null}

          <AppButton
            title="Log in"
            onPress={vm.onSubmit}
            loading={vm.isLoading}
            style={styles.button}
          />

          <View style={styles.spacer} />

          <Text style={styles.footer}>© {CURRENT_YEAR} Sharp. All rights reserved.</Text>
        </SafeAreaView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { flexGrow: 1 },

  // ---- Hero ----
  hero: {
    height: 300,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  heroInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 36,
  },
  blob: { position: 'absolute', borderRadius: 999 },
  blobTopRight: {
    width: 240,
    height: 240,
    top: -90,
    right: -70,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  blobBottomLeft: {
    width: 200,
    height: 200,
    bottom: -60,
    left: -80,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1.5 },
  ringTopLeft: {
    width: 70,
    height: 70,
    top: 60,
    left: 30,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  logoRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: { elevation: 10 },
    }),
  },
  logoCircle: {
    flex: 1,
    borderRadius: 46,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 42, fontWeight: '900', color: colors.primary },
  brand: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: colors.onPrimary,
  },

  // ---- Sheet ----
  sheet: {
    flexGrow: 1,
    marginTop: -36,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: colors.surface,
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14.5,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  form: { marginTop: 28, gap: 18 },
  optionsRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkHit: { minHeight: 44, justifyContent: 'center' },
  link: { fontSize: 14, fontWeight: '700', color: colors.primary },
  banner: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.errorSoft,
  },
  bannerIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    textAlign: 'center',
    lineHeight: 20,
    fontSize: 13,
    fontWeight: '800',
    color: colors.surface,
    backgroundColor: colors.error,
    overflow: 'hidden',
  },
  bannerText: { flex: 1, fontSize: 13.5, lineHeight: 19, color: colors.error },
  button: {
    marginTop: 24,
    height: 56,
    borderRadius: 16,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
  },
  spacer: { flexGrow: 1, minHeight: 24 },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
});

export default memo(LoginScreen);
