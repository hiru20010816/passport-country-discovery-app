import { loadUserProfile, saveUserProfile } from '../utils/persistence';

const mockStoredValues = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockStoredValues.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      mockStoredValues.set(key, value);
      return Promise.resolve();
    }),
  },
}));

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('saved user profile persistence', () => {
  beforeEach(() => mockStoredValues.clear());

  it('round-trips edits and photos separately for each account', async () => {
    const profile = {
      firstName: 'Evelyn',
      lastName: 'Johnson',
      email: 'evelyn@example.com',
      profilePhotoUri: 'file:///profile-photo.jpg',
    };

    await saveUserProfile(1, profile);

    await expect(loadUserProfile(1)).resolves.toEqual(profile);
    await expect(loadUserProfile(2)).resolves.toBeNull();
  });
});
