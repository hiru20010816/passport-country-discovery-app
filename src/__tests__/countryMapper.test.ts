import { getCountryApiError, mapCountryPage, mapPublicCountryList, mapPublicCountryLookup } from '../api/countryMapper';

const response = {
  data: {
    objects: [{
      names: { common: 'Canada', official: 'Canada' },
      codes: { alpha_2: 'CA', alpha_3: 'CAN' },
      flag: {
        url_png: 'https://flags.restcountries.com/v5/w320/ca.png',
        url_svg: 'https://flags.restcountries.com/v5/svg/ca.svg',
        description: 'Canada flag',
      },
      capitals: [{ name: 'Ottawa' }],
      region: 'Americas',
      subregion: 'North America',
      population: 41798407,
      area: { kilometers: 9984670 },
      languages: [{ iso639_3: 'eng', name: 'English' }],
      currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
      timezones: ['UTC-05:00'],
      continents: ['North America'],
      links: { google_maps: 'https://maps.example/canada' },
    }],
    meta: { total: 1, count: 1, offset: 0, more: false },
  },
};

describe('REST Countries v5 response mapping', () => {
  it('maps v5 fields into the app country model', () => {
    const page = mapCountryPage(response);

    expect(page?.countries[0]).toMatchObject({
      code: 'CAN',
      name: { common: 'Canada', official: 'Canada' },
      cca2: 'CA',
      cca3: 'CAN',
      flags: { png: 'https://flags.restcountries.com/v5/w320/ca.png' },
      capital: ['Ottawa'],
      area: 9984670,
      languages: { eng: 'English' },
      currencies: { CAD: { name: 'Canadian dollar', symbol: '$' } },
      maps: { googleMaps: 'https://maps.example/canada' },
    });
    expect(page?.more).toBe(false);
  });

  it('rejects legacy and error envelopes without throwing', () => {
    expect(mapCountryPage({ success: false, data: null, errors: [{ message: 'Deprecated' }] })).toBeNull();
    expect(getCountryApiError({ errors: [{ message: 'Deprecated' }] })).toBe('Deprecated');
  });
});

describe('public country fallback mapping', () => {
  const publicCountry = {
    code: 'CA',
    name: 'Canada',
    capital: 'Ottawa',
    continent: { name: 'North America', code: 'NA' },
    languages: [{ code: 'en', name: 'English' }],
    currencies: ['CAD'],
  };

  it('maps public records and returns only the requested number', () => {
    const records = Array.from({ length: 12 }, (_, index) => ({
      ...publicCountry,
      code: `C${String.fromCharCode(65 + index)}`,
      name: `Country ${index + 1}`,
    }));
    const countries = mapPublicCountryList({ data: { countries: records } }, 10);

    expect(countries).toHaveLength(10);
    expect(countries?.[0]).toMatchObject({
      code: 'CA',
      cca2: 'CA',
      name: { common: 'Country 1' },
      region: 'Americas',
      capital: ['Ottawa'],
    });
    expect(countries?.[0].flags.png).toBe('https://flagcdn.com/w320/ca.png');
  });

  it('maps an individual public country for Details', () => {
    expect(mapPublicCountryLookup({ data: { country: publicCountry } }))
      .toMatchObject({ code: 'CA', name: { common: 'Canada' }, region: 'Americas' });
  });
});
