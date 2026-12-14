import type {Country} from '../api/countriesApi';
export type RegionFilter='All'|'Africa'|'Americas'|'Asia'|'Europe'|'Oceania';
export function filterCountries(countries:unknown,query:string,region:RegionFilter):Country[]{
 const q=query.trim().toLocaleLowerCase();
 if (!Array.isArray(countries)) return [];
 const validCountries = countries.filter((value: unknown): value is Country => {
  if (typeof value !== 'object' || value === null) return false;
  const country = value as Partial<Country>;
  return typeof country.name?.common === 'string'
   && typeof country.region === 'string';
 });
 return validCountries.filter(country=>{
  const matchesName=!q||
    country.name.common.toLocaleLowerCase().includes(q)||
    country.name.official?.toLocaleLowerCase().includes(q)||
    country.capital?.some(c=>c.toLocaleLowerCase().includes(q))||
    country.region.toLocaleLowerCase().includes(q)||
    country.subregion?.toLocaleLowerCase().includes(q);
  return matchesName&&(region==='All'||country.region===region);
 });
}
