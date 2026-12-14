import type { Country } from './countriesApi';

type CountryPage = {
  countries: Country[];
  offset: number;
  more: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mapCountry(value: unknown): Country | null {
  if (!isRecord(value)) return null;
  const names = isRecord(value.names) ? value.names : null;
  const codes = isRecord(value.codes) ? value.codes : null;
  const flag = isRecord(value.flag) ? value.flag : null;
  const alpha2 = typeof codes?.alpha_2 === 'string' ? codes.alpha_2.toLowerCase() : '';
  const flagUrl = typeof flag?.url_png === 'string'
    ? flag.url_png
    : alpha2 ? `https://flags.restcountries.com/v5/w320/${alpha2}.png` : '';

  if (
    typeof names?.common !== 'string'
    || typeof names.official !== 'string'
    || typeof codes?.alpha_3 !== 'string'
    || !flagUrl
    || typeof value.region !== 'string'
    || typeof value.population !== 'number'
  ) return null;

  const capital = Array.isArray(value.capitals)
    ? value.capitals.flatMap(item => isRecord(item) && typeof item.name === 'string' ? [item.name] : [])
    : [];
  const languages: Record<string, string> = {};
  if (Array.isArray(value.languages)) {
    value.languages.forEach((language, index) => {
      if (!isRecord(language) || typeof language.name !== 'string') return;
      const code = typeof language.iso639_3 === 'string' ? language.iso639_3 : `language-${index}`;
      languages[code] = language.name;
    });
  }
  const currencies: Country['currencies'] = {};
  if (Array.isArray(value.currencies)) {
    value.currencies.forEach((currency, index) => {
      if (!isRecord(currency) || typeof currency.name !== 'string') return;
      const code = typeof currency.code === 'string' ? currency.code : `currency-${index}`;
      currencies[code] = {
        name: currency.name,
        ...(typeof currency.symbol === 'string' ? { symbol: currency.symbol } : {}),
      };
    });
  }
  const area = isRecord(value.area) && typeof value.area.kilometers === 'number'
    ? value.area.kilometers
    : undefined;
  const links = isRecord(value.links) ? value.links : null;

  return {
    code: codes.alpha_3,
    name: { common: names.common, official: names.official },
    cca2: typeof codes.alpha_2 === 'string' ? codes.alpha_2 : undefined,
    cca3: codes.alpha_3,
    flags: {
      png: flagUrl,
      ...(typeof flag?.url_svg === 'string' ? { svg: flag.url_svg } : {}),
      ...(typeof flag?.description === 'string' ? { alt: flag.description } : {}),
    },
    capital,
    region: value.region,
    ...(typeof value.subregion === 'string' ? { subregion: value.subregion } : {}),
    population: value.population,
    ...(area !== undefined ? { area } : {}),
    languages,
    currencies,
    timezones: Array.isArray(value.timezones)
      ? value.timezones.filter((timezone): timezone is string => typeof timezone === 'string')
      : [],
    continents: Array.isArray(value.continents)
      ? value.continents.filter((continent): continent is string => typeof continent === 'string')
      : [],
    ...(typeof links?.google_maps === 'string' ? { maps: { googleMaps: links.google_maps } } : {}),
  };
}

function mapPublicCountry(value: unknown): Country | null {
  if (!isRecord(value) || typeof value.code !== 'string' || typeof value.name !== 'string') return null;
  const alpha2 = value.code.toUpperCase();
  const continent = isRecord(value.continent) && typeof value.continent.name === 'string'
    ? value.continent.name
    : null;
  if (!/^[A-Z]{2}$/.test(alpha2) || !continent) return null;

  const region = continent === 'North America' || continent === 'South America'
    ? 'Americas'
    : continent === 'Australia' ? 'Oceania' : continent;
  const languages: Record<string, string> = {};
  if (Array.isArray(value.languages)) {
    value.languages.forEach(language => {
      if (!isRecord(language) || typeof language.code !== 'string' || typeof language.name !== 'string') return;
      languages[language.code] = language.name;
    });
  }
  const currencies: NonNullable<Country['currencies']> = {};
  if (Array.isArray(value.currencies)) {
    value.currencies.forEach(currency => {
      if (typeof currency === 'string') currencies[currency] = { name: currency };
    });
  }

  return {
    code: alpha2,
    cca2: alpha2,
    name: { common: value.name },
    flags: {
      png: `https://flagcdn.com/w320/${alpha2.toLowerCase()}.png`,
      alt: `${value.name} flag`,
    },
    ...(typeof value.capital === 'string' && value.capital ? { capital: [value.capital] } : {}),
    region,
    ...(region === 'Americas' ? { subregion: continent } : {}),
    ...(Object.keys(languages).length > 0 ? { languages } : {}),
    ...(Object.keys(currencies).length > 0 ? { currencies } : {}),
    continents: [continent],
  };
}

export function mapPublicCountryList(response: unknown, limit: number): Country[] | null {
  if (!isRecord(response) || !isRecord(response.data) || !Array.isArray(response.data.countries)) {
    return null;
  }
  const countries = response.data.countries
    .map(mapPublicCountry)
    .filter((country): country is Country => country !== null && Boolean(country.capital?.[0]))
    .sort((left, right) => left.name.common.localeCompare(right.name.common));
  return countries.length > 0 ? countries.slice(0, limit) : null;
}

export function mapPublicCountryLookup(response: unknown): Country | null {
  if (!isRecord(response) || !isRecord(response.data)) return null;
  return mapPublicCountry(response.data.country);
}

export function mapCountryPage(response: unknown): CountryPage | null {
  if (!isRecord(response) || !isRecord(response.data) || !Array.isArray(response.data.objects)) {
    return null;
  }

  const countries = response.data.objects
    .map(mapCountry)
    .filter((country): country is Country => country !== null);
  if (countries.length === 0) return null;

  const meta = isRecord(response.data.meta) ? response.data.meta : {};
  const offset = typeof meta.offset === 'number' ? meta.offset : 0;
  const count = typeof meta.count === 'number' ? meta.count : countries.length;
  const total = typeof meta.total === 'number' ? meta.total : offset + count;
  const more = typeof meta.more === 'boolean' ? meta.more : offset + count < total;

  return { countries, offset, more };
}

export function getCountryApiError(response: unknown): string {
  if (isRecord(response) && Array.isArray(response.errors)) {
    const messages = response.errors.flatMap(error =>
      isRecord(error) && typeof error.message === 'string' ? [error.message] : [],
    );
    if (messages.length > 0) return messages.join(' ');
  }
  return 'Country data was not in the expected format. Check your API key and try again.';
}

export function getCountryRequestError(error: unknown, fallback: string): string {
  if (!isRecord(error)) return fallback;
  if (typeof error.error === 'string') return error.error;
  if (isRecord(error.data)) return getCountryApiError(error.data);
  return fallback;
}
