import type { Country } from '../api/countriesApi';
import type { ImageSourcePropType } from 'react-native';
import santoriniPhoto from '../../assets/destinations/gr.jpg';
import parisPhoto from '../../assets/destinations/fr.jpg';
import baliPhoto from '../../assets/destinations/id.jpg';
import kyotoPhoto from '../../assets/destinations/jp.jpg';
import maldivesPhoto from '../../assets/destinations/mv.jpg';
import amalfiPhoto from '../../assets/destinations/it.jpg';
import cappadociaPhoto from '../../assets/destinations/tr.jpg';
import swissAlpsPhoto from '../../assets/destinations/ch.jpg';
import haLongBayPhoto from '../../assets/destinations/vn.jpg';
import sigiriyaPhoto from '../../assets/destinations/lk.jpg';

export type Destination = {
  name: string;
  countryCode: string;
  photo: ImageSourcePropType;
  summary: string;
  highlights: string[];
  gettingAround: string;
  visitorTip: string;
  photoCredit: string;
  photoLicense: string;
  photoSourceUrl: string;
};

export const destinations: Destination[] = [
  {
    name: 'Santorini',
    countryCode: 'GR',
    photo: santoriniPhoto,
    summary: 'A Cycladic island known for caldera views, whitewashed villages and volcanic landscapes.',
    highlights: ['Oia and Fira', 'Akrotiri archaeological site', 'Caldera viewpoints'],
    gettingAround: 'Island buses connect through Fira; allow extra time during busy periods.',
    visitorTip: 'Village lanes can be steep and uneven. Wear comfortable shoes and plan popular sunset stops ahead.',
    photoCredit: 'Mustang Joe',
    photoLicense: 'CC0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:The_island_of_Santorini,_Greece.jpg',
  },
  {
    name: 'Paris',
    countryCode: 'FR',
    photo: parisPhoto,
    summary: 'A city of landmark architecture, major museums and neighborhoods along the Seine.',
    highlights: ['Eiffel Tower', 'Louvre Museum', 'Musée d’Orsay'],
    gettingAround: 'The Metro, RER and buses connect major areas; walking works well between nearby central sights.',
    visitorTip: 'Reserve timed entry for popular museums and check official opening information before you go.',
    photoCredit: 'Drew Coffman',
    photoLicense: 'CC0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:View_of_Paris_skyline_(Unsplash).jpg',
  },
  {
    name: 'Bali',
    countryCode: 'ID',
    photo: baliPhoto,
    summary: 'An Indonesian island of Hindu temples, rice terraces, beaches and volcanic scenery.',
    highlights: ['Ubud', 'Tanah Lot', 'Tegallalang rice terraces'],
    gettingAround: 'Travel times vary with traffic; group nearby sights together rather than planning too many cross-island trips.',
    visitorTip: 'Temples are active religious sites. Follow local dress rules and posted visitor guidance.',
    photoCredit: 'Vyacheslav Argenberg',
    photoLicense: 'CC BY 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Bali,_Rice_fields,_Rice_terraces_in_East_Bali,_Indonesia.jpg',
  },
  {
    name: 'Kyoto',
    countryCode: 'JP',
    photo: kyotoPhoto,
    summary: 'Japan’s former capital is known for historic temples, shrines, gardens and traditional streets.',
    highlights: ['Fushimi Inari Taisha', 'Kiyomizu-dera', 'Arashiyama'],
    gettingAround: 'Use trains for longer trips and check bus routes for temples; popular buses can be crowded.',
    visitorTip: 'Visit popular sites early and be considerate in residential neighborhoods and sacred spaces.',
    photoCredit: 'Basile Morin',
    photoLicense: 'CC BY-SA 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg',
  },
  {
    name: 'Maldives',
    countryCode: 'MV',
    photo: maldivesPhoto,
    summary: 'An Indian Ocean archipelago of coral islands, lagoons and reef experiences.',
    highlights: ['Malé', 'Baa Atoll', 'South Ari Atoll'],
    gettingAround: 'Inter-island transfers are commonly by boat or seaplane and may run on fixed schedules.',
    visitorTip: 'Confirm transfer arrangements with your accommodation before booking flights and onward travel.',
    photoCredit: 'Priyaflorenceshah',
    photoLicense: 'CC BY-SA 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Beach_at_Medhufushi_Island_Resort_in_the_Maldives3.jpg',
  },
  {
    name: 'Amalfi Coast',
    countryCode: 'IT',
    photo: amalfiPhoto,
    summary: 'A southern Italian coastline of cliffside villages, historic towns and sea views.',
    highlights: ['Amalfi', 'Positano', 'Ravello'],
    gettingAround: 'Ferries and buses serve the coast; check seasonal schedules before planning connections.',
    visitorTip: 'Roads are narrow and parking is limited. Compare transport options and book accommodation early.',
    photoCredit: 'Bruno Rijsman',
    photoLicense: 'CC BY-SA 2.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Amalfi_Coast_(Italy,_October_2020)_-_75_(5055835441).jpg',
  },
  {
    name: 'Cappadocia',
    countryCode: 'TR',
    photo: cappadociaPhoto,
    summary: 'A central Türkiye region shaped by volcanic valleys, rock formations and cave heritage.',
    highlights: ['Göreme Open-Air Museum', 'Uçhisar Castle', 'Paşabağ'],
    gettingAround: 'Towns and valleys are spread out; arrange local transport or check tour routes in advance.',
    visitorTip: 'Hot-air balloon flights depend on weather. Leave a spare morning in your itinerary in case plans change.',
    photoCredit: 'Benh Lieu Song',
    photoLicense: 'CC BY-SA 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Cappadocia_Aerial_View_Landscape.jpg',
  },
  {
    name: 'Swiss Alps',
    countryCode: 'CH',
    photo: swissAlpsPhoto,
    summary: 'An alpine region of mountain villages, hiking routes, high peaks and scenic railways.',
    highlights: ['Zermatt and the Matterhorn', 'Jungfraujoch', 'Lauterbrunnen Valley'],
    gettingAround: 'Regional trains, buses and cable cars connect many mountain areas; check seasonal operating times.',
    visitorTip: 'Check local weather, trail conditions and lift status before setting out into the mountains.',
    photoCredit: 'George Eastman House',
    photoLicense: 'No restrictions',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Matterhorn,_Swiss_Alps,_Switzerland_(2678242824).jpg',
  },
  {
    name: 'Ha Long Bay',
    countryCode: 'VN',
    photo: haLongBayPhoto,
    summary: 'A northern Vietnam seascape known for limestone islands, caves and sheltered waters.',
    highlights: ['Sung Sot Cave', 'Ti Top Island', 'Limestone karsts'],
    gettingAround: 'Most visitors explore by boat; confirm the departure port, transfers and itinerary before booking.',
    visitorTip: 'Cruise routes and inclusions vary. Check the operator’s current itinerary and safety information.',
    photoCredit: 'Vyacheslav Argenberg',
    photoLicense: 'CC BY 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Ha_Long_Bay,_Vietnam,_Rock_formations.jpg',
  },
  {
    name: 'Sigiriya',
    countryCode: 'LK',
    photo: sigiriyaPhoto,
    summary: 'A Sri Lankan heritage site centered on an ancient rock fortress and surrounding gardens.',
    highlights: ['Sigiriya Rock Fortress', 'Pidurangala viewpoint', 'Nearby Dambulla Cave Temple'],
    gettingAround: 'Local drivers and tuk-tuks can connect nearby cultural sites; agree on the route and fare in advance.',
    visitorTip: 'Start the rock climb early to avoid the hottest part of the day; bring water and sun protection.',
    photoCredit: 'Thushara Nadeeja',
    photoLicense: 'CC BY-SA 4.0',
    photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Sigiriya_Fortress.jpg',
  },
];

export const destinationByCountryCode = new Map(
  destinations.map(destination => [destination.countryCode, destination]),
);

export function selectDestinationCountries(countries: Country[]): Country[] {
  const countriesByAlpha2 = new Map(
    countries.map(country => [(country.cca2 ?? country.code).toUpperCase(), country]),
  );
  return destinations.flatMap(destination => {
    const country = countriesByAlpha2.get(destination.countryCode);
    return country ? [country] : [];
  });
}
