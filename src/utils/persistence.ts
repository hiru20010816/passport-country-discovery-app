import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { UserProfileChanges } from '../features/auth/authSlice';
const FAVOURITES_KEY = 'passport:favourites:v1';
const TOKEN_KEY = 'passport.auth-token.v1';
const profileKey = (userId: number) => `passport:user-profile:v1:${userId}`;
export async function saveFavourites(codes: string[]): Promise<void> { await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(codes)); }
export async function loadFavourites(): Promise<string[]> { try { const raw = await AsyncStorage.getItem(FAVOURITES_KEY); const value: unknown = raw ? JSON.parse(raw) : []; return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []; } catch { return []; } }
export function saveToken(token: string): Promise<void> { return SecureStore.setItemAsync(TOKEN_KEY, token); }
export function loadToken(): Promise<string | null> { return SecureStore.getItemAsync(TOKEN_KEY); }
export function removeToken(): Promise<void> { return SecureStore.deleteItemAsync(TOKEN_KEY); }
export async function saveUserProfile(userId: number, profile: UserProfileChanges): Promise<void> {
  await AsyncStorage.setItem(profileKey(userId), JSON.stringify(profile));
}
export async function loadUserProfile(userId: number): Promise<UserProfileChanges | null> {
  const raw = await AsyncStorage.getItem(profileKey(userId));
  if (!raw) return null;
  const value: unknown = JSON.parse(raw);
  if (
    typeof value !== 'object'
    || value === null
    || !('firstName' in value)
    || typeof value.firstName !== 'string'
    || !('lastName' in value)
    || typeof value.lastName !== 'string'
    || !('email' in value)
    || typeof value.email !== 'string'
    || !('profilePhotoUri' in value)
    || (typeof value.profilePhotoUri !== 'string' && value.profilePhotoUri !== null)
  ) {
    throw new Error('Saved profile details are invalid.');
  }
  return {
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    profilePhotoUri: value.profilePhotoUri,
  };
}
