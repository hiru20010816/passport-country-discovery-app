import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  getCountryApiError,
  mapCountryPage,
  mapPublicCountryList,
  mapPublicCountryLookup,
} from './countryMapper';
import { selectDestinationCountries } from '../utils/destinations';
export interface Country {
  code: string;
  name: { common: string; official?: string };
  cca2?: string;
  cca3?: string;
  flags: { png: string; svg?: string; alt?: string };
  capital?: string[];
  region: string;
  subregion?: string;
  population?: number;
  area?: number;
  languages?: Record<string,string>;
  currencies?: Record<string,{name:string;symbol?:string}>;
  timezones?: string[];
  continents?: string[];
  maps?: { googleMaps?: string };
}
const fields = [
  'names.common', 'names.official', 'codes.alpha_2', 'codes.alpha_3',
  'flag.url_png', 'flag.url_svg', 'flag.description', 'capitals.name',
  'region', 'subregion', 'population', 'area.kilometers', 'languages',
  'currencies', 'timezones', 'continents', 'links.google_maps',
].join(',');
const configuredApiKey = process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY?.trim();
export const isUsingPublicCountryFallback = !configuredApiKey;
const requestHeaders = configuredApiKey ? { Authorization: `Bearer ${configuredApiKey}` } : undefined;
const baseQuery = fetchBaseQuery({ baseUrl: 'https://api.restcountries.com' });
const publicCountryBaseQuery = fetchBaseQuery({ baseUrl: 'https://countries.trevorblades.com' });
const pageSize = 100;
const publicCountryFields = 'code name capital continent { name code } languages { code name } currencies';

function invalidResponseError(response: unknown) {
  return { status: 'CUSTOM_ERROR' as const, error: getCountryApiError(response) };
}

export const countriesApi = createApi({
  reducerPath:'countriesApi', baseQuery,
  endpoints:(builder)=>({
    getCountries:builder.query<Country[],void>({
      async queryFn(_arg, api, extraOptions, runBaseQuery) {
        if (!configuredApiKey) {
          const result = await publicCountryBaseQuery({
            url: '',
            method: 'POST',
            body: { query: `{ countries { ${publicCountryFields} } }` },
          }, api, extraOptions);
          if (result.error) return { error: result.error };
          const countries = mapPublicCountryList(result.data, Number.MAX_SAFE_INTEGER);
          return countries
            ? { data: selectDestinationCountries(countries) }
            : { error: invalidResponseError(result.data) };
        }

        const countries: Country[] = [];
        let offset = 0;
        do {
          const result = await runBaseQuery({
            url: `/countries/v5?limit=${pageSize}&offset=${offset}&response_fields=${fields}`,
            headers: requestHeaders,
          });
          if (result.error) return { error: result.error };
          const page = mapCountryPage(result.data);
          if (!page) return { error: invalidResponseError(result.data) };
          countries.push(...page.countries);
          offset = page.offset + page.countries.length;
          if (!page.more || page.countries.length === 0) break;
        } while (true);
        return { data: selectDestinationCountries(countries) };
      },
      keepUnusedDataFor: 3600,
    }),
    getCountry:builder.query<Country[],string>({
      async queryFn(code, api, extraOptions, runBaseQuery) {
        if (!configuredApiKey) {
          if (!/^[A-Z]{2}$/i.test(code)) {
            return { error: { status: 'CUSTOM_ERROR', error: 'The country code is invalid for preview data.' } };
          }
          const result = await publicCountryBaseQuery({
            url: '',
            method: 'POST',
            body: { query: `{ country(code: "${code.toUpperCase()}") { ${publicCountryFields} } }` },
          }, api, extraOptions);
          if (result.error) return { error: result.error };
          const country = mapPublicCountryLookup(result.data);
          return country ? { data: [country] } : { error: invalidResponseError(result.data) };
        }

        const codeField = /^[A-Z]{2}$/i.test(code) ? 'codes.alpha_2' : 'codes.alpha_3';
        const result = await runBaseQuery({
          url: `/countries/v5/${codeField}/${encodeURIComponent(code)}?limit=1&response_fields=${fields}`,
          headers: requestHeaders,
        });
        if (result.error) return { error: result.error };
        const page = mapCountryPage(result.data);
        return page ? { data: page.countries } : { error: invalidResponseError(result.data) };
      },
    })
  })
});
export const {useGetCountriesQuery,useGetCountryQuery}=countriesApi;
