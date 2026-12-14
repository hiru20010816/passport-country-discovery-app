import type { Country } from '../api/countriesApi';
import { destinations, selectDestinationCountries } from '../utils/destinations';

describe('curated destination list', () => {
  it('provides visitor guidance for every destination', () => {
    destinations.forEach(destination => {
      expect(destination.summary).toBeTruthy();
      expect(destination.highlights.length).toBeGreaterThan(0);
      expect(destination.gettingAround).toBeTruthy();
      expect(destination.visitorTip).toBeTruthy();
    });
  });

  it('uses the requested places in order and selects their matching API countries', () => {
    expect(destinations.map(destination => destination.name)).toEqual([
      'Santorini',
      'Paris',
      'Bali',
      'Kyoto',
      'Maldives',
      'Amalfi Coast',
      'Cappadocia',
      'Swiss Alps',
      'Ha Long Bay',
      'Sigiriya',
    ]);

    const countries: Country[] = [...destinations].reverse().map(destination => ({
      code: destination.countryCode,
      cca2: destination.countryCode,
      name: { common: destination.countryCode },
      flags: { png: `https://flags.example/${destination.countryCode}.png` },
      region: 'Europe',
    }));

    expect(selectDestinationCountries(countries).map(country => country.cca2)).toEqual(
      destinations.map(destination => destination.countryCode),
    );
  });
});
