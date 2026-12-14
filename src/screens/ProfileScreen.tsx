import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { clearSession, updateUserProfile } from '../features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { removeToken, saveUserProfile } from '../utils/persistence';
import { colors, radius, shadows, spacing, typography } from '../theme/tokens';
import type { TabParamList } from '../navigation/types';
import { destinations } from '../utils/destinations';
import { profileSchema } from '../utils/validation';

type Props = BottomTabScreenProps<TabParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const user = useAppSelector(state => state.auth.user);
  const savedCount = useAppSelector(state => state.favourites.codes.length);
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);
  const placesLeft = Math.max(destinations.length - savedCount, 0);
  const progress: `${number}%` = destinations.length
    ? `${Math.min(savedCount / destinations.length, 1) * 100}%`
    : '0%';
  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
    || user?.username
    || 'Traveller';
  const initials = [user?.firstName?.charAt(0), user?.lastName?.charAt(0)]
    .filter(Boolean)
    .join('')
    .toUpperCase()
    || user?.username?.slice(0, 2).toUpperCase()
    || 'P';
  const avatarUri = user?.profilePhotoUri !== undefined ? user.profilePhotoUri : user?.image ?? null;

  const openEditor = () => {
    setFirstName(user?.firstName ?? '');
    setLastName(user?.lastName ?? '');
    setEmail(user?.email ?? '');
    setProfilePhotoUri(avatarUri);
    setProfileError('');
    setEditorVisible(true);
  };

  const choosePhoto = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Photo access needed', 'Allow Passport to access your photos to choose a profile picture.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setProfilePhotoUri(result.assets[0].uri);
        setImageFailed(false);
      }
    } catch (cause) {
      Alert.alert(
        'Could not open photos',
        cause instanceof Error ? cause.message : 'Please try selecting a profile picture again.',
      );
    }
  };

  const saveProfile = async () => {
    const parsed = profileSchema.safeParse({ firstName, lastName, email });
    if (!parsed.success) {
      setProfileError(parsed.error.issues[0]?.message ?? 'Check your profile details.');
      return;
    }
    if (!user) {
      setProfileError('Your account is unavailable. Please sign in again.');
      return;
    }
    setSavingProfile(true);
    setProfileError('');
    const profile = { ...parsed.data, profilePhotoUri };
    try {
      await saveUserProfile(user.id, profile);
      dispatch(updateUserProfile(profile));
      setEditorVisible(false);
    } catch (cause) {
      setProfileError(cause instanceof Error ? cause.message : 'Could not save your profile. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  const logout = () => Alert.alert('Sign out', 'Are you sure you want to sign out?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Sign out',
      style: 'destructive',
      onPress: async () => {
        setBusy(true);
        try {
          await removeToken();
          dispatch(clearSession());
        } catch {
          Alert.alert('Sign-out failed', 'The saved secure token could not be removed. Please try again.');
        } finally {
          setBusy(false);
        }
      },
    },
  ]);

  return (
    <View style={styles.screen}>
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR PASSPORT</Text>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          {avatarUri && !imageFailed ? (
            <Image
              source={{ uri: avatarUri }}
              style={styles.avatarImage}
              accessibilityLabel={`${displayName} profile photo`}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <Text style={styles.initials}>{initials}</Text>
          )}
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.username}>@{user?.username || 'traveller'}</Text>
        <View style={styles.memberBadge}>
          <Feather name="check-circle" size={14} color={colors.accentText} />
          <Text style={styles.memberText}>Passport explorer</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
          onPress={openEditor}
          style={({ pressed }) => [styles.editProfileButton, pressed && styles.pressed]}
        >
          <Feather name="edit-2" size={15} color={colors.blue} />
          <Text style={styles.editProfileText}>Edit profile</Text>
        </Pressable>
      </View>

      <View style={styles.snapshotCard}>
        <View style={styles.snapshotHeading}>
          <View style={styles.sectionIcon}>
            <Feather name="map" size={17} color={colors.blue} />
          </View>
          <View style={styles.snapshotCopy}>
            <Text style={styles.sectionTitle}>Your travel snapshot</Text>
            <Text style={styles.snapshotHint}>Your saved destinations, all in one place</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <Stat value={String(savedCount)} label="Saved places" />
          <View style={styles.statDivider} />
          <Stat value={String(placesLeft)} label="Still to explore" />
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`${savedCount} of ${destinations.length} destinations saved`}
          accessibilityValue={{ min: 0, max: destinations.length, now: Math.min(savedCount, destinations.length) }}
          style={styles.progressTrack}
        >
          <View style={[styles.progressFill, { width: progress }]} />
        </View>
        <Text style={styles.progressLabel}>
          {savedCount} of {destinations.length} curated destinations saved
        </Text>
      </View>

      <View style={styles.quickActions}>
        <QuickAction
          icon="heart"
          title="My wishlist"
          detail={`${savedCount} saved ${savedCount === 1 ? 'place' : 'places'}`}
          onPress={() => navigation.navigate('Favourites')}
        />
        <QuickAction
          icon="compass"
          title="Explore places"
          detail="Find your next destination"
          onPress={() => navigation.navigate('Home')}
        />
      </View>

      <View style={styles.accountCard}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Feather name="user" size={17} color={colors.blue} />
          </View>
          <Text style={styles.sectionTitle}>Account information</Text>
        </View>
        <AccountRow icon="mail" label="Email" value={user?.email || 'Not provided'} />
        <AccountRow icon="at-sign" label="Username" value={user?.username || 'Not provided'} />
        <AccountRow icon="hash" label="Account ID" value={user?.id != null ? String(user.id) : 'Not provided'} />
        <View style={styles.lastRow}>
          <Text style={styles.cardText}>
            Your account helps keep your saved destinations together across sessions.
          </Text>
        </View>
      </View>

      <View style={styles.securityNote}>
        <Feather name="lock" size={17} color={colors.success} />
        <View style={styles.securityCopy}>
          <Text style={styles.securityTitle}>Secure sign-in</Text>
          <Text style={styles.securityText}>Your session token is protected with device secure storage.</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={logout}
        style={({ pressed }) => [styles.logout, pressed && styles.pressed, busy && styles.disabled]}
      >
        {busy ? (
          <ActivityIndicator color={colors.red} />
        ) : (
          <>
            <Feather name="log-out" size={17} color={colors.red} />
            <Text style={styles.logoutText}>Sign out</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
    <Modal
      visible={editorVisible}
      transparent
      animationType="slide"
      onRequestClose={() => setEditorVisible(false)}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalBackdrop}
      >
        <ScrollView
          contentContainerStyle={styles.modalScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.editorCard}>
            <View style={styles.editorHeading}>
              <View style={styles.editorHeadingCopy}>
                <Text style={styles.sectionTitle}>Edit your profile</Text>
                <Text style={styles.editorHint}>Update your photo and personal details</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close profile editor"
                onPress={() => setEditorVisible(false)}
                style={styles.closeButton}
              >
                <Feather name="x" size={20} color={colors.navy} />
              </Pressable>
            </View>
            <View style={styles.photoEditor}>
              <View style={styles.avatar}>
                {profilePhotoUri ? (
                  <Image source={{ uri: profilePhotoUri }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.initials}>{initials}</Text>
                )}
              </View>
              <View style={styles.photoActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Choose profile photo"
                  onPress={choosePhoto}
                  style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}
                >
                  <Feather name="camera" size={15} color={colors.blue} />
                  <Text style={styles.photoButtonText}>Choose photo</Text>
                </Pressable>
                <Text style={styles.photoHint}>Your photo is fitted to the profile circle automatically.</Text>
                {profilePhotoUri && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setProfilePhotoUri(null);
                      setImageFailed(false);
                    }}
                    style={styles.removePhotoButton}
                  >
                    <Text style={styles.removePhotoText}>Remove photo</Text>
                  </Pressable>
                )}
              </View>
            </View>
            <ProfileInput label="First name" value={firstName} onChangeText={setFirstName} />
            <ProfileInput label="Last name" value={lastName} onChangeText={setLastName} />
            <ProfileInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.usernameNote}>
              Username and account ID are managed by your sign-in account.
            </Text>
            {!!profileError && <Text accessibilityRole="alert" style={styles.profileError}>{profileError}</Text>}
            <View style={styles.editorActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setEditorVisible(false)}
                disabled={savingProfile}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={saveProfile}
                disabled={savingProfile}
                style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, savingProfile && styles.disabled]}
              >
                {savingProfile
                  ? <ActivityIndicator color={colors.white} />
                  : <Text style={styles.saveButtonText}>Done</Text>}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
    </View>
  );
}

function ProfileInput({
  label,
  value,
  onChangeText,
  autoCapitalize,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address';
}) {
  return (
    <View style={styles.profileField}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize={autoCapitalize ?? 'words'}
        autoCorrect={false}
        keyboardType={keyboardType ?? 'default'}
        style={styles.profileInput}
        placeholder={label}
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

function QuickAction({
  icon,
  title,
  detail,
  onPress,
}: {
  icon: 'heart' | 'compass';
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${detail}`}
      onPress={onPress}
      style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
    >
      <View style={styles.quickIcon}>
        <Feather name={icon} size={18} color={colors.blue} />
      </View>
      <View style={styles.quickCopy}>
        <Text style={styles.quickTitle}>{title}</Text>
        <Text style={styles.quickDetail} numberOfLines={1}>{detail}</Text>
      </View>
      <Feather name="chevron-right" size={17} color={colors.muted} />
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function AccountRow({ icon, label, value }: { icon: 'mail' | 'at-sign' | 'hash'; label: string; value: string }) {
  return (
    <View style={styles.accountRow}>
      <Feather name={icon} size={16} color={colors.muted} />
      <View style={styles.accountCopy}>
        <Text style={styles.accountLabel}>{label}</Text>
        <Text style={styles.accountValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 112 },
  header: { marginBottom: spacing.md },
  eyebrow: { color: colors.blue, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.navy, fontSize: 28, fontWeight: '800', marginTop: 4 },
  profileCard: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  avatar: { width: 92, height: 92, borderRadius: radius.pill, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 3, borderColor: colors.white },
  avatarImage: { width: 92, height: 92, resizeMode: 'cover' },
  initials: { color: colors.blue, fontSize: 30, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', color: colors.navy, marginTop: spacing.md, textAlign: 'center' },
  username: { color: colors.muted, fontSize: typography.body, marginTop: 3 },
  memberBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accent, paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.pill, marginTop: spacing.md },
  memberText: { color: colors.accentText, fontSize: typography.caption, fontWeight: '700' },
  editProfileButton: { minHeight: 48, minWidth: 132, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, marginTop: spacing.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  editProfileText: { color: colors.blue, fontSize: typography.caption, fontWeight: '800' },
  snapshotCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  snapshotHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  snapshotCopy: { flex: 1 },
  snapshotHint: { fontSize: 11, color: colors.muted, marginTop: 2 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.sm },
  stat: { flex: 1, alignItems: 'center', paddingVertical: spacing.xs },
  statValue: { color: colors.navy, fontSize: 23, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: colors.border },
  progressTrack: { height: 7, borderRadius: radius.pill, backgroundColor: colors.sky, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.blue },
  progressLabel: { color: colors.muted, fontSize: 10, textAlign: 'right', marginTop: spacing.xs },
  quickActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  quickAction: { flex: 1, minWidth: 0, minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  quickIcon: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sky },
  quickCopy: { flex: 1, minWidth: 0 },
  quickTitle: { color: colors.navy, fontSize: 12, fontWeight: '800' },
  quickDetail: { color: colors.muted, fontSize: 9, marginTop: 3 },
  accountCard: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingTop: spacing.md, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingBottom: spacing.sm },
  sectionIcon: { width: 34, height: 34, borderRadius: radius.sm, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  accountRow: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: spacing.sm },
  accountCopy: { flex: 1 },
  accountLabel: { color: colors.muted, fontSize: typography.caption },
  accountValue: { color: colors.text, fontSize: typography.body, fontWeight: '600', marginTop: 3 },
  lastRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: spacing.md },
  cardText: { color: colors.muted, fontSize: typography.caption, lineHeight: 19 },
  securityNote: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginTop: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  securityCopy: { flex: 1 },
  securityTitle: { color: colors.text, fontSize: typography.caption, fontWeight: '800' },
  securityText: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 2 },
  logout: { minHeight: 52, marginTop: spacing.lg, width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.surface },
  logoutText: { color: colors.red, fontWeight: '800' },
  modalBackdrop: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(23, 43, 77, 0.48)' },
  modalScroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.md },
  editorCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  editorHeading: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  editorHeadingCopy: { flex: 1 },
  editorHint: { color: colors.muted, fontSize: typography.caption, marginTop: 4 },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  photoEditor: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.sm },
  photoActions: { flex: 1, alignItems: 'flex-start', gap: spacing.xs },
  photoButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.sky },
  photoButtonText: { color: colors.blue, fontSize: typography.caption, fontWeight: '800' },
  photoHint: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  removePhotoButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
  removePhotoText: { color: colors.red, fontSize: typography.caption, fontWeight: '700' },
  profileField: { marginTop: spacing.sm },
  inputLabel: { color: colors.text, fontSize: typography.caption, fontWeight: '700', marginBottom: spacing.xs },
  profileInput: { minHeight: 50, color: colors.text, fontSize: typography.body, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceRaised },
  usernameNote: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: spacing.md },
  profileError: { color: colors.red, fontSize: typography.caption, marginTop: spacing.sm },
  editorActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  cancelButton: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  cancelText: { color: colors.text, fontSize: typography.body, fontWeight: '700' },
  saveButton: { flex: 1.3, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.blue },
  saveButtonText: { color: colors.white, fontSize: typography.body, fontWeight: '800' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.6 },
});
