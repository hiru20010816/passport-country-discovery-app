import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import CountryCard from '../components/CountryCard';
import type { Country } from '../api/countriesApi';
jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));
const country: Country = { code: 'LKA', name: { common: 'Sri Lanka', official: 'Democratic Socialist Republic of Sri Lanka' }, cca3: 'LKA', flags: { png: 'https://example.com/lka.png' }, capital: ['Colombo'], region: 'Asia', population: 22000000 };
describe('CountryCard component', () => {
  it('shows the country name and invokes the details action', () => {
    const onPress = jest.fn(); const screen = render(<CountryCard country={country} onPress={onPress} />);
    expect(screen.getByText('Sri Lanka')).toBeTruthy(); fireEvent.press(screen.getByLabelText('View Sri Lanka details')); expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('invokes the favourite action independently from opening details', () => {
    const onPress = jest.fn(); const onFavourite = jest.fn(); const screen = render(<CountryCard country={country} onPress={onPress} onFavourite={onFavourite} />);
    fireEvent.press(screen.getByLabelText('Add Sri Lanka to favourites')); expect(onFavourite).toHaveBeenCalledTimes(1); expect(onPress).not.toHaveBeenCalled();
  });
});
