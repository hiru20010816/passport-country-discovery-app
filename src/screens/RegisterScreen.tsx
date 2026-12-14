import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { AuthStackParamList } from '../navigation/types';
import { registerSchema } from '../utils/validation';
import { colors, radius, spacing, typography } from '../theme/tokens';
export default function RegisterScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  const [name, setName] = useState(''); const [username, setUsername] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const register = async () => {
    const parsed = registerSchema.safeParse({ name: name.trim(), username: username.trim(), email: email.trim(), password });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your details.'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch('https://dummyjson.com/users/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ firstName: parsed.data.name, username: parsed.data.username, email: parsed.data.email, password: parsed.data.password }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.message || 'Registration could not be completed.');
      navigation.navigate('Login');
      Alert.alert('Registration simulated', 'DummyJSON simulates user creation and does not create a reusable login account. Use a supported demo account to sign in.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Registration failed. Please try again.'); }
    finally { setBusy(false); }
  };
  return <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"><View style={styles.brand}><Feather name="compass" size={22} color={colors.blue} /><Text style={styles.brandText}>Passport</Text></View><Text style={styles.title}>Create account</Text><Text style={styles.subtitle}>Start planning your next adventure.</Text><Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" /><Field label="Username" value={username} onChangeText={setUsername} placeholder="Choose a username" autoCapitalize="none" /><Field label="Email" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" /><Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />{!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}<Pressable accessibilityRole="button" disabled={busy} onPress={register} style={styles.button}>{busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Create account</Text>}</Pressable><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Login')} style={styles.loginLink}><Text style={styles.linkText}>Already have an account? Sign in</Text></Pressable><Text style={styles.note}>Registration is simulated by DummyJSON. A seeded demo account is needed to sign in.</Text></ScrollView>;
}
type FieldProps = { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; secureTextEntry?: boolean; keyboardType?: 'default' | 'email-address'; autoCapitalize?: 'none' | 'sentences' };
function Field({ label, ...props }: FieldProps) { return <View><Text style={styles.label}>{label}</Text><TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.muted} style={styles.input} /></View>; }
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: colors.background }, content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg }, brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl }, brandText: { color: colors.blue, fontWeight: '800', fontSize: 20 }, title: { fontSize: 30, fontWeight: '800', color: colors.navy }, subtitle: { color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.lg }, label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 6, marginTop: spacing.sm }, input: { minHeight: 49, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceRaised, paddingHorizontal: spacing.md, color: colors.text }, button: { minHeight: 50, backgroundColor: colors.blue, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg }, buttonText: { color: colors.background, fontWeight: '700' }, loginLink: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md }, linkText: { color: colors.blue, fontWeight: '600' }, error: { color: colors.red, marginTop: spacing.sm, fontSize: typography.caption }, note: { color: colors.muted, textAlign: 'center', fontSize: 11, lineHeight: 17, marginTop: spacing.md } });
