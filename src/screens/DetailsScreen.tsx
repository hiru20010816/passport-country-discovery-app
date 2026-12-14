import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Image, ImageBackground, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useGetCountryQuery } from '../api/countriesApi';
import { getCountryRequestError } from '../api/countryMapper';
import { LoadingState, MessageState } from '../components/ScreenState';
import { toggleFavourite } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { FavouritesStackParamList, HomeStackParamList } from '../navigation/types';
import { colors, radius, shadows, spacing, typography } from '../theme/tokens';
import { destinationByCountryCode } from '../utils/destinations';

type Props =
  | NativeStackScreenProps<HomeStackParamList, 'Details'>
  | NativeStackScreenProps<FavouritesStackParamList, 'Details'>;

export default function DetailsScreen({ route }: Props) {
  const { code } = route.params;
  const { data = [], error, isLoading, isError, refetch } = useGetCountryQuery(code);
  const country = data[0];
  const destination = country
    ? destinationByCountryCode.get(country.cca2 ?? '')
    : undefined;
  const favourite = useAppSelector(state => state.favourites.codes.includes(code));
  const dispatch = useAppDispatch();
  const [flagFailed, setFlagFailed] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  if (isLoading) return <LoadingState />;
  if (isError || !country) {
    return (
      <MessageState
        title="Country unavailable"
        detail={getCountryRequestError(error, "We couldn't load this country's information. Please retry.")}
        action={refetch}
      />
    );
  }

  const languages = Object.values(country.languages ?? {}).join(', ');
  const currencies = Object.values(country.currencies ?? {})
    .map(currency => `${currency.name}${currency.symbol ? ` (${currency.symbol})` : ''}`)
    .join(', ');
  const mapQuery = destination
    ? `${destination.name}, ${country.name.common}`
    : country.name.common;
  const googleMapsUrl = country.maps?.googleMaps
    ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const countryFacts = [
    ...(country.capital?.length ? [{ label: 'Capital', value: country.capital.join(', ') }] : []),
    ...(country.population != null
      ? [{ label: 'Population', value: `${country.population.toLocaleString()} people` }]
      : []),
    ...(country.area != null ? [{ label: 'Area', value: `${country.area.toLocaleString()} km²` }] : []),
    ...(languages ? [{ label: 'Languages', value: languages }] : []),
    ...(currencies ? [{ label: 'Currencies', value: currencies }] : []),
    ...(country.timezones?.length
      ? [{ label: 'Time zones', value: country.timezones.join(', ') }]
      : []),
    ...(country.continents?.length
      ? [{ label: 'Continents', value: country.continents.join(', ') }]
      : []),
    { label: 'Country code', value: country.cca3 || country.cca2 || country.code },
  ];
  const openMaps = async () => {
    if (!googleMapsUrl) return;
    try {
      await Linking.openURL(googleMapsUrl);
    } catch {
      Alert.alert('Could not open map', 'Please try opening the map link again.');
    }
  };
  const openPhotoSource = async () => {
    if (!destination) return;
    try {
      await Linking.openURL(destination.photoSourceUrl);
    } catch {
      Alert.alert('Photo source unavailable', 'Please try opening the image credit again.');
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.flagCard}>
        {destination ? photoFailed ? (
          <View style={[styles.destinationPhoto, styles.photoUnavailable]}>
            <Feather name="image" size={32} color={colors.blue} />
            <Text style={styles.flagFallbackText}>Destination photo unavailable</Text>
          </View>
        ) : (
          <ImageBackground
            source={destination.photo}
            style={styles.destinationPhoto}
            imageStyle={styles.destinationPhotoShape}
            resizeMode="cover"
            onError={() => setPhotoFailed(true)}
          >
            <View style={styles.photoShade} />
            <View style={styles.heroTop}>
              <View style={styles.destinationBadge}>
                <Feather name="map-pin" size={12} color={colors.white} />
                <Text style={styles.destinationBadgeText}>{destination.name}</Text>
              </View>
              {!flagFailed && (
                <Image
                  source={{ uri: country.flags.png }}
                  style={styles.heroFlag}
                  resizeMode="contain"
                  accessibilityLabel={`${country.name.common} flag`}
                  onError={() => setFlagFailed(true)}
                />
              )}
            </View>
            <View>
              <Text style={styles.destinationCountry}>{country.name.common} · {country.region}</Text>
              <Pressable
                accessibilityRole="link"
                onPress={openPhotoSource}
                style={styles.photoCreditLink}
              >
                <Text style={styles.photoCredit}>
                  Photo: {destination.photoCredit} · {destination.photoLicense}
                </Text>
              </Pressable>
            </View>
          </ImageBackground>
        ) : flagFailed ? (
          <View style={styles.flagFallback}>
            <Feather name="globe" size={40} color={colors.blue} />
            <Text style={styles.flagFallbackText}>Flag unavailable</Text>
          </View>
        ) : (
          <Image
            source={{ uri: country.flags.png }}
            accessibilityLabel={`${country.name.common} flag`}
            style={styles.flag}
            resizeMode="contain"
            onError={() => setFlagFailed(true)}
          />
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.regionPill}>
          <Feather name="map-pin" size={13} color={colors.blue} />
          <Text style={styles.region}>
            {country.region}{country.subregion ? ` · ${country.subregion}` : ''}
          </Text>
        </View>
        <Text style={styles.title}>{country.name.common}</Text>
        <Text style={styles.official}>{country.name.official || country.name.common}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: favourite }}
          onPress={() => dispatch(toggleFavourite(code))}
          style={({ pressed }) => [
            styles.favouriteButton,
            favourite && styles.favouriteActive,
            pressed && styles.pressed,
          ]}
        >
          <Feather name="heart" size={18} color={favourite ? colors.background : colors.blue} />
          <Text style={[styles.favouriteText, favourite && styles.favouriteTextActive]}>
            {favourite ? 'Saved to favourites' : 'Add to favourites'}
          </Text>
        </Pressable>

        {destination && (
          <>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionIcon}>
                <Feather name="map" size={17} color={colors.blue} />
              </View>
              <View>
                <Text style={styles.section}>Visitor guide</Text>
                <Text style={styles.sectionHint}>Highlights and practical planning notes</Text>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Info label="About" value={destination.summary} />
              <Info label="Highlights" value={destination.highlights.join(' · ')} />
              <Info label="Getting around" value={destination.gettingAround} />
              <Info label="Visitor tip" value={destination.visitorTip} last />
            </View>
          </>
        )}

        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Feather name="info" size={17} color={colors.blue} />
          </View>
          <View>
            <Text style={styles.section}>Country overview</Text>
            <Text style={styles.sectionHint}>A few details about this destination</Text>
          </View>
        </View>
        <View style={styles.infoCard}>
          {countryFacts.map((fact, index) => (
            <Info
              key={fact.label}
              label={fact.label}
              value={fact.value}
              last={index === countryFacts.length - 1}
            />
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={openMaps}
          style={({ pressed }) => [styles.mapButton, pressed && styles.pressed]}
        >
          <Feather name="map" size={17} color={colors.blue} />
          <Text style={styles.mapText}>Open {destination?.name || country.name.common} in Maps</Text>
          <Feather name="external-link" size={15} color={colors.blue} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Info({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.info, last && styles.infoLast]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 160 },
  flagCard: { height: 220, margin: spacing.lg, marginBottom: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', ...shadows.card },
  flag: { width: '88%', height: '78%' },
  destinationPhoto: { flex: 1, width: '100%', justifyContent: 'space-between', padding: spacing.md },
  photoUnavailable: { justifyContent: 'center', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surfaceRaised },
  destinationPhotoShape: { borderRadius: radius.xl },
  photoShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10, 12, 18, 0.4)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  destinationBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: 'rgba(20, 22, 30, 0.72)' },
  destinationBadgeText: { color: colors.white, fontSize: typography.caption, fontWeight: '700' },
  heroFlag: { width: 62, height: 42, borderRadius: radius.sm, backgroundColor: colors.white },
  destinationCountry: { color: colors.white, fontSize: 17, fontWeight: '800' },
  photoCreditLink: { minHeight: 48, justifyContent: 'center' },
  photoCredit: { color: '#E1E3E8', fontSize: 9, marginTop: 4 },
  flagFallback: { alignItems: 'center', gap: spacing.sm },
  flagFallbackText: { color: colors.muted, fontSize: typography.caption },
  body: { paddingHorizontal: spacing.lg },
  regionPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.sky, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill, marginTop: spacing.sm },
  region: { fontSize: typography.caption, fontWeight: '700', color: colors.blue },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '800', color: colors.navy, marginTop: spacing.sm },
  official: { fontSize: typography.body, color: colors.muted, marginTop: 4, lineHeight: 21 },
  favouriteButton: { minHeight: 50, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.blue, paddingHorizontal: spacing.md, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9, backgroundColor: colors.surface },
  favouriteActive: { backgroundColor: colors.blue },
  favouriteText: { fontWeight: '700', color: colors.blue },
  favouriteTextActive: { color: colors.background },
  pressed: { opacity: 0.78 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.md },
  sectionIcon: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  section: { fontSize: 18, fontWeight: '800', color: colors.navy },
  sectionHint: { fontSize: 11, color: colors.muted, marginTop: 2 },
  infoCard: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  info: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLast: { borderBottomWidth: 0 },
  infoLabel: { fontSize: typography.caption, color: colors.muted },
  infoValue: { fontSize: typography.body, color: colors.text, fontWeight: '600', marginTop: 5, lineHeight: 21 },
  mapButton: { minHeight: 50, backgroundColor: colors.sky, padding: spacing.md, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: spacing.lg },
  mapText: { color: colors.blue, fontWeight: '700', flex: 1 },
});
