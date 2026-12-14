import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { updateUserProfile } from '../features/auth/authSlice';
import type { TabParamList } from '../navigation/types';
import ProfileScreen from '../screens/ProfileScreen';

jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));
const mockSaveUserProfile = jest.fn().mockResolvedValue(undefined);
const mockDispatch = jest.fn();
const mockImagePicker = jest.mocked(ImagePicker);
jest.mock('../store/hooks', () => ({
  useAppSelector: (selector: (state: unknown) => unknown) => selector({
    auth: {
      user: {
        id: 1,
        username: 'emilys',
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily@example.com',
      },
    },
    favourites: { codes: ['GR', 'FR'] },
  }),
  useAppDispatch: () => mockDispatch,
}));
jest.mock('../utils/persistence', () => ({
  removeToken: jest.fn(),
  saveUserProfile: (...args: unknown[]) => mockSaveUserProfile(...args),
}));
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  launchImageLibraryAsync: jest.fn().mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///profile-photo.jpg' }],
  }),
}));

const navigate = jest.fn();
const navigation = { navigate } as unknown as BottomTabScreenProps<TabParamList, 'Profile'>['navigation'];

describe('ProfileScreen component', () => {
  beforeEach(() => {
    mockSaveUserProfile.mockClear();
    mockDispatch.mockClear();
    mockImagePicker.requestMediaLibraryPermissionsAsync.mockClear();
    mockImagePicker.launchImageLibraryAsync.mockClear();
  });

  it('shows account details and saved destination progress', () => {
    const screen = render(
      <ProfileScreen navigation={navigation} route={{ key: 'profile', name: 'Profile' }} />,
    );

    expect(screen.getByText('Emily Johnson')).toBeTruthy();
    expect(screen.getByText('emily@example.com')).toBeTruthy();
    expect(screen.getByText('Account ID')).toBeTruthy();
    expect(screen.getByText('2 of 10 curated destinations saved')).toBeTruthy();
  });

  it('navigates to the wishlist and destination explorer from quick actions', () => {
    navigate.mockClear();
    const screen = render(
      <ProfileScreen navigation={navigation} route={{ key: 'profile', name: 'Profile' }} />,
    );

    fireEvent.press(screen.getByLabelText('My wishlist: 2 saved places'));
    expect(navigate).toHaveBeenLastCalledWith('Favourites');

    fireEvent.press(screen.getByLabelText('Explore places: Find your next destination'));
    expect(navigate).toHaveBeenLastCalledWith('Home');
  });

  it('validates and saves edited account details locally', async () => {
    const screen = render(
      <ProfileScreen navigation={navigation} route={{ key: 'profile', name: 'Profile' }} />,
    );

    fireEvent.press(screen.getByLabelText('Edit profile'));
    fireEvent.changeText(screen.getByLabelText('First name'), '  Evelyn  ');
    fireEvent.changeText(screen.getByLabelText('Email'), 'evelyn@example.com');
    fireEvent.press(screen.getByText('Done'));

    await waitFor(() => {
      expect(mockSaveUserProfile).toHaveBeenCalledWith(1, {
        firstName: 'Evelyn',
        lastName: 'Johnson',
        email: 'evelyn@example.com',
        profilePhotoUri: null,
      });
    });
    expect(mockDispatch).toHaveBeenCalledWith(updateUserProfile({
      firstName: 'Evelyn',
      lastName: 'Johnson',
      email: 'evelyn@example.com',
      profilePhotoUri: null,
    }));
  });

  it('selects a library photo without opening the hard-to-see native crop toolbar', async () => {
    const screen = render(
      <ProfileScreen navigation={navigation} route={{ key: 'profile', name: 'Profile' }} />,
    );

    fireEvent.press(screen.getByLabelText('Edit profile'));
    fireEvent.press(screen.getByLabelText('Choose profile photo'));
    await waitFor(() => expect(mockImagePicker.launchImageLibraryAsync).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText('Remove photo')).toBeTruthy());
    expect(mockImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    expect(screen.getByText('Your photo is fitted to the profile circle automatically.')).toBeTruthy();
    fireEvent.press(screen.getByText('Done'));

    await waitFor(() => {
      expect(mockSaveUserProfile).toHaveBeenCalledWith(1, {
        firstName: 'Emily',
        lastName: 'Johnson',
        email: 'emily@example.com',
        profilePhotoUri: 'file:///profile-photo.jpg',
      });
    });
  });
});
