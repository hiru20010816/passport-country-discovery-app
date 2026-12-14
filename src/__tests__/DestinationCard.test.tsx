import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import DestinationCard from '../components/DestinationCard';
import type { Country } from '../api/countriesApi';
import { destinations } from '../utils/destinations';

jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));

const destination = destinations[0];
const country: Country = {
  code: 'GRC',
  cca2: 'GR',
  cca3: 'GRC',
  name: { common: 'Greece', official: 'Hellenic Republic' },
  flags: { png: 'https://example.com/gr.png' },
  capital: ['Athens'],
  region: 'Europe',
};

describe('DestinationCard component', () => {
  it('renders the bundled destination photo and destination labels', () => {
    const screen = render(
      <DestinationCard
        country={country}
        destination={destination}
        favourite={false}
        onPress={jest.fn()}
        onFavourite={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Santorini destination photo').props.source).toBe(destination.photo);
    expect(screen.getByText('Santorini')).toBeTruthy();
    expect(screen.getByText('Greece')).toBeTruthy();
    expect(screen.getByText('Photo: Mustang Joe · CC0')).toBeTruthy();
  });

  it('keeps opening details and toggling a favourite as separate actions', () => {
    const onPress = jest.fn();
    const onFavourite = jest.fn();
    const screen = render(
      <DestinationCard
        country={country}
        destination={destination}
        favourite={false}
        onPress={onPress}
        onFavourite={onFavourite}
      />,
    );

    fireEvent.press(screen.getByLabelText('View Santorini, Greece'));
    expect(onPress).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByLabelText('Add Santorini to favourites'));
    expect(onFavourite).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows a destination-image fallback instead of a country flag if the photo fails', () => {
    const screen = render(
      <DestinationCard
        country={country}
        destination={destination}
        favourite={true}
        onPress={jest.fn()}
        onFavourite={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Remove Santorini from favourites').props.accessibilityState.selected).toBe(true);
    fireEvent(screen.getByLabelText('Santorini destination photo'), 'error');
    expect(screen.getByLabelText('Destination photo unavailable')).toBeTruthy();
  });
});
