import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { AuthStackParamList } from '../navigation/types';
import { useAppDispatch } from '../store/hooks';
import { setSession } from '../features/auth/authSlice';
import type { UserProfileChanges } from '../features/auth/authSlice';
import { loadUserProfile, saveToken } from '../utils/persistence';
import { loginSchema } from '../utils/validation';
import { colors, radius, spacing, typography } from '../theme/tokens';
export default function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const [username, setUsername] = useState(''); const [password, setPassword] = useState(''); const [showPassword, setShowPassword] = useState(false); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const dispatch = useAppDispatch();
  const login = async () => {
    const parsed = loginSchema.safeParse({ username: username.trim(), password });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your details.'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch('https://dummyjson.com/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: parsed.data.username, password: parsed.data.password, expiresInMins: 60 }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Login failed. Check your username and password.');
      const token = data.accessToken || data.token;
      if (typeof token !== 'string' || !token) throw new Error('The authentication service did not return a token.');
      let profile: UserProfileChanges | null = null;
      try {
        profile = await loadUserProfile(data.id);
      } catch (cause) {
        console.warn('Could not restore saved profile edits.', cause);
      }
      await saveToken(token);
      dispatch(setSession({
        user: { id: data.id, username: data.username, firstName: data.firstName, lastName: data.lastName, email: data.email, image: data.image, ...(profile ?? {}) },
        token,
      }));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to sign in. Please try again.'); }
    finally { setBusy(false); }
  };
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.page}><ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled"><View style={styles.hero}><View style={styles.brand}><Feather name="compass" size={22} color={colors.blue} /><Text style={styles.logo}>Passport</Text></View><Text style={styles.heading}>Explore the world.</Text><Text style={styles.subheading}>Discover your next destination, one country at a time.</Text></View><View style={styles.form}><Text style={styles.label}>Username</Text><TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} autoComplete="username" accessibilityLabel="Username" placeholder="Enter username" placeholderTextColor={colors.muted} style={styles.input} returnKeyType="next" /><Text style={styles.label}>Password</Text><View style={styles.passwordInput}><TextInput value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoComplete="password" accessibilityLabel="Password" placeholder="Enter password" placeholderTextColor={colors.muted} style={styles.passwordTextInput} onSubmitEditing={login} returnKeyType="go" /><Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'} accessibilityState={{ selected: showPassword }} onPress={() => setShowPassword(visible => !visible)} style={styles.passwordToggle}><Feather name={showPassword ? 'eye-off' : 'eye'} size={20} color={colors.muted} /></Pressable></View>{!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}<Pressable accessibilityRole="button" disabled={busy} onPress={login} style={[styles.primary, busy && styles.disabled]}>{busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryText}>Sign in</Text>}</Pressable><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Register')} style={styles.link}><Text style={styles.linkText}>New here? Create an account</Text></Pressable><View style={styles.hintBox}><Feather name="info" size={14} color={colors.muted} /><Text style={styles.hint}>Demo account: emilys / emilyspass</Text></View></View></ScrollView></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: colors.background }, scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg }, hero: { marginBottom: spacing.xl }, brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, logo: { fontSize: 20, fontWeight: '800', color: colors.blue }, heading: { fontSize: 34, fontWeight: '800', color: colors.navy, marginTop: spacing.xl }, subheading: { fontSize: typography.body, color: colors.muted, marginTop: spacing.sm, lineHeight: 22 }, form: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }, label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.sm, marginTop: spacing.sm }, input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, marginBottom: spacing.sm, color: colors.text, backgroundColor: colors.surfaceRaised }, passwordInput: { minHeight: 50, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingLeft: spacing.md, paddingRight: spacing.xs, marginBottom: spacing.sm, backgroundColor: colors.surfaceRaised }, passwordTextInput: { flex: 1, minHeight: 48, color: colors.text }, passwordToggle: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, primary: { minHeight: 52, backgroundColor: colors.blue, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md }, disabled: { opacity: 0.65 }, primaryText: { color: colors.background, fontWeight: '700', fontSize: typography.body }, link: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm }, linkText: { color: colors.blue, fontWeight: '700' }, error: { color: colors.red, fontSize: typography.caption, marginTop: spacing.xs }, hintBox: { flexDirection: 'row', gap: spacing.xs, justifyContent: 'center', alignItems: 'center', marginTop: spacing.sm }, hint: { textAlign: 'center', fontSize: 11, color: colors.muted } });
