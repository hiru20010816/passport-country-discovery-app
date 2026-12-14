import { filterCountries } from '../utils/search';
import type { Country } from '../api/countriesApi';
const sample: Country[] = [
  { code: 'LKA', name: { common: 'Sri Lanka', official: 'Democratic Socialist Republic of Sri Lanka' }, cca3: 'LKA', flags: { png: 'https://example.com/lka.png' }, capital: ['Colombo'], region: 'Asia', population: 22000000 },
  { code: 'FRA', name: { common: 'France', official: 'French Republic' }, cca3: 'FRA', flags: { png: 'https://example.com/fra.png' }, capital: ['Paris'], region: 'Europe', population: 68000000 },
];
describe('filterCountries', () => {
  it('filters countries by name without case sensitivity', () => { expect(filterCountries(sample, 'sRi', 'All').map(country => country.cca3)).toEqual(['LKA']); });
  it('filters by region chips', () => { expect(filterCountries(sample, '', 'Europe').map(country => country.cca3)).toEqual(['FRA']); });
  it('matches capital names', () => { expect(filterCountries(sample, 'colombo', 'All')).toHaveLength(1); });
  it('matches official names and combines the query with the region filter', () => {
    expect(filterCountries(sample, 'french republic', 'Europe').map(country => country.cca3)).toEqual(['FRA']);
    expect(filterCountries(sample, 'french republic', 'Asia')).toEqual([]);
  });
  it('returns an empty list when nothing matches', () => { expect(filterCountries(sample, 'Atlantis', 'All')).toHaveLength(0); });
  it('safely returns no matches for a non-array API payload', () => {
    expect(filterCountries(undefined, '', 'All')).toEqual([]);
    expect(filterCountries({ message: 'API failure' }, '', 'All')).toEqual([]);
  });
});
