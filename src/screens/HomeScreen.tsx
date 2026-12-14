import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AccessibilityInfo,
  Animated,
  Alert,
  Easing,
  FlatList,
  ImageBackground,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Feather } from '@expo/vector-icons';
import { useGetCountriesQuery } from '../api/countriesApi';
import { getCountryRequestError } from '../api/countryMapper';
import type { Country } from '../api/countriesApi';
import CountryCard from '../components/CountryCard';
import DestinationCard from '../components/DestinationCard';
import { LoadingState, MessageState } from '../components/ScreenState';
import { toggleFavourite } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { HomeStackParamList } from '../navigation/types';
import { colors, radius, shadows, spacing, typography } from '../theme/tokens';
import { filterCountries } from '../utils/search';
import type { RegionFilter } from '../utils/search';
import { destinationByCountryCode, type Destination } from '../utils/destinations';

const regions: RegionFilter[] = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
type Props = NativeStackScreenProps<HomeStackParamList, 'Explore'>;

export default function HomeScreen({ navigation }: Props) {
  const { data = [], error, isLoading, isError, refetch, isFetching } = useGetCountriesQuery();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [region, setRegion] = useState<RegionFilter>('All');
  const [offline, setOffline] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const globeRotation = useRef(new Animated.Value(0)).current;
  const planeFloat = useRef(new Animated.Value(0)).current;
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.codes);
  const user = useAppSelector(state => state.auth.user);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => setOffline(state.isConnected === false));
    return unsubscribe;
  }, []);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => {
        if (mounted) setReduceMotion(true);
      });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion || isLoading || (isError && data.length === 0)) return undefined;
    const globeAnimation = Animated.loop(Animated.timing(globeRotation, {
      toValue: 1,
      duration: 30000,
      easing: Easing.linear,
      useNativeDriver: true,
    }));
    const planeAnimation = Animated.loop(Animated.sequence([
      Animated.timing(planeFloat, {
        toValue: 1,
        duration: 1600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(planeFloat, {
        toValue: 0,
        duration: 1600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ]));
    globeAnimation.start();
    planeAnimation.start();
    return () => {
      globeAnimation.stop();
      planeAnimation.stop();
    };
  }, [data.length, globeRotation, isError, isLoading, planeFloat, reduceMotion]);

  const visibleCountries = useMemo(
    () => {
      const countryMatches = new Set(filterCountries(data, debouncedQuery, region));
      const search = debouncedQuery.trim().toLocaleLowerCase();
      if (search) {
        data.forEach(country => {
          const destination = destinationByCountryCode.get(country.cca2 ?? '');
          const regionMatches = region === 'All' || country.region === region;
          if (regionMatches && destination?.name.toLocaleLowerCase().includes(search)) {
            countryMatches.add(country);
          }
        });
      }
      return data.filter(country => countryMatches.has(country));
    },
    [data, debouncedQuery, region],
  );
  const featuredCountry = data[0];
  const featuredDestination = featuredCountry
    ? destinationByCountryCode.get(featuredCountry.cca2 ?? '')
    : undefined;
  const hasActiveFilters = Boolean(debouncedQuery.trim()) || region !== 'All';
  const showFeaturedDestination = !hasActiveFilters
    && visibleCountries.length > 1
    && Boolean(featuredCountry && featuredDestination);
  const countriesForGrid = showFeaturedDestination && featuredCountry
    ? visibleCountries.filter(country => country.code !== featuredCountry.code)
    : visibleCountries;
  const displayName = user?.firstName || user?.username || 'traveller';

  if (isLoading) return <LoadingState />;
  if (isError && data.length === 0) {
    return (
      <MessageState
        title="Could not load countries"
        detail={getCountryRequestError(error, 'Check your internet connection and try again.')}
        action={refetch}
      />
    );
  }

  const clearFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setRegion('All');
  };

  return (
    <View style={styles.page}>
      <FlatList
        data={countriesForGrid}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        keyExtractor={country => country.code}
        contentContainerStyle={styles.listContent}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.blue} />
        }
        ListHeaderComponent={
          <>
            <View style={styles.intro}>
              <View
                style={styles.headerArtwork}
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Animated.View
                  style={{
                    transform: [{
                      rotate: globeRotation.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg'],
                      }),
                    }],
                  }}
                >
                  <Feather name="globe" size={142} color="#263A78" />
                </Animated.View>
                <Animated.View
                  style={[
                    styles.plane,
                    {
                      transform: [
                        { translateX: planeFloat.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) },
                        { translateY: planeFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) },
                        { rotate: '-22deg' },
                      ],
                    },
                  ]}
                >
                  <Feather name="navigation" size={20} color="#40569D" />
                </Animated.View>
              </View>
              <View style={styles.brand}>
                <View style={styles.brandIcon}>
                  <Feather name="compass" size={20} color={colors.white} />
                </View>
                <Text style={styles.brandText}>Passport</Text>
                <View style={styles.brandSpacer} />
                <Feather name="map" size={22} color={colors.muted} />
              </View>
              <Text style={styles.greeting}>Hello, {displayName}</Text>
              <Text style={styles.heading}>Where will you go next?</Text>
              <Text style={styles.subheading}>Find your next unforgettable place.</Text>
            </View>
            {offline && (
              <View style={styles.offline}>
                <Feather name="wifi-off" size={16} color={colors.warningText} />
                <Text style={styles.offlineText}>
                  You are offline. Showing destinations available in this session.
                </Text>
              </View>
            )}
            {isError && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>Refresh failed. Showing saved results.</Text>
                <Pressable accessibilityRole="button" onPress={refetch} style={styles.retry}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            )}

            <View style={styles.searchWrap}>
              <Feather name="search" size={19} color={colors.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search destinations, countries or capitals"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Search destinations"
                returnKeyType="search"
                style={styles.searchInput}
              />
              {query.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={() => {
                    setQuery('');
                    setDebouncedQuery('');
                  }}
                  style={styles.clearSearch}
                  hitSlop={4}
                >
                  <Feather name="x-circle" size={19} color={colors.muted} />
                </Pressable>
              )}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
              keyboardShouldPersistTaps="handled"
            >
              {regions.map(item => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: region === item }}
                  onPress={() => setRegion(item)}
                  style={({ pressed }) => [
                    styles.chip,
                    region === item && styles.activeChip,
                    pressed && styles.pressedChip,
                  ]}
                >
                  <Text style={[styles.chipText, region === item && styles.activeChipText]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {showFeaturedDestination && featuredCountry && featuredDestination && (
              <FeaturedDestination
                country={featuredCountry}
                destination={featuredDestination}
                onPress={() => navigation.navigate('Details', { code: featuredCountry.code })}
              />
            )}

            <View style={styles.resultsHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  {visibleCountries.length} {visibleCountries.length === 1 ? 'place' : 'places'} to add to your wishlist
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={clearFilters}
                style={styles.viewAll}
                hitSlop={8}
              >
                <Text style={styles.viewAllText}>View all</Text>
                <Feather name="arrow-right" size={17} color={colors.blue} />
              </Pressable>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Feather name="globe" size={28} color={colors.blue} />
            </View>
            <Text style={styles.emptyTitle}>No destinations found</Text>
            <Text style={styles.emptyText}>
              Try a different destination, country, capital or region, or clear your filters.
            </Text>
            <Pressable accessibilityRole="button" onPress={clearFilters} style={styles.resetButton}>
              <Text style={styles.resetText}>Clear search and filters</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const destination = destinationByCountryCode.get(item.cca2 ?? '');
          const savedCode = [item.code, item.cca3, item.cca2]
            .find(countryCode => countryCode && favourites.includes(countryCode));
          const favourite = Boolean(savedCode);
          const onPress = () => navigation.navigate('Details', { code: item.code });
          const onFavourite = () => dispatch(toggleFavourite(savedCode ?? item.code));
          return destination ? (
            <DestinationCard
              country={item}
              destination={destination}
              favourite={favourite}
              onFavourite={onFavourite}
              onPress={onPress}
            />
          ) : (
            <CountryCard country={item} favourite={favourite} onFavourite={onFavourite} onPress={onPress} />
          );
        }}
      />
    </View>
  );
}

function FeaturedDestination({
  country,
  destination,
  onPress,
}: {
  country: Country;
  destination: Destination;
  onPress: () => void;
}) {
  const openPhotoSource = async () => {
    try {
      await Linking.openURL(destination.photoSourceUrl);
    } catch {
      Alert.alert('Photo source unavailable', 'Please try opening the image credit again.');
    }
  };
  return (
    <View style={styles.featuredWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View featured destination ${destination.name}, ${country.name.common}`}
        onPress={onPress}
        style={({ pressed }) => [styles.featured, pressed && styles.featuredPressed]}
      >
        <ImageBackground
          source={destination.photo}
          style={styles.featuredImage}
          imageStyle={styles.featuredImageShape}
          resizeMode="cover"
        >
          <View style={styles.featuredShade} />
          <View style={styles.featuredBadge}>
            <Feather name="star" size={12} color={colors.white} />
            <Text style={styles.featuredBadgeText}>EDITOR&apos;S PICK</Text>
          </View>
          <View style={styles.featuredBottom}>
            <View style={styles.featuredCopy}>
              <Text style={styles.featuredName} numberOfLines={1}>
                {destination.name}, {country.name.common}
              </Text>
              <Text style={styles.featuredMeta} numberOfLines={2}>
                {destination.summary}
              </Text>
              <Text style={styles.featuredCredit} numberOfLines={1}>
                Photo: {destination.photoCredit} · {destination.photoLicense}
              </Text>
            </View>
            <View style={styles.featuredLink}>
              <Feather name="arrow-right" size={19} color={colors.blue} />
            </View>
          </View>
        </ImageBackground>
      </Pressable>
      <Pressable accessibilityRole="link" onPress={openPhotoSource} style={styles.sourceLink}>
        <Text style={styles.sourceLinkText}>Photo source and license</Text>
        <Feather name="external-link" size={11} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 112 },
  gridRow: { gap: spacing.sm },
  intro: { position: 'relative', overflow: 'hidden' },
  headerArtwork: { position: 'absolute', right: -42, top: 22, opacity: 0.45 },
  plane: { position: 'absolute', left: -20, top: 42, transform: [{ rotate: '-22deg' }] },
  brand: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  brandIcon: { width: 38, height: 38, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.blue, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  brandText: { color: colors.navy, fontSize: 20, fontWeight: '800', marginLeft: spacing.sm },
  brandSpacer: { flex: 1 },
  greeting: { color: colors.muted, fontSize: typography.body, fontWeight: '600' },
  heading: { color: colors.navy, fontSize: typography.title, fontWeight: '800', lineHeight: 34, marginTop: spacing.xs },
  subheading: { color: colors.muted, fontSize: typography.body, marginTop: spacing.xs, lineHeight: 22 },
  offline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.warningBg, padding: spacing.md, borderRadius: radius.md, marginTop: spacing.md },
  offlineText: { color: colors.warningText, fontSize: typography.caption, flex: 1, lineHeight: 18 },
  errorBanner: { marginTop: spacing.md, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: '#402B31', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  errorText: { color: colors.red, flex: 1, fontSize: typography.caption },
  retry: { paddingHorizontal: spacing.sm, minHeight: 48, justifyContent: 'center' },
  retryText: { color: colors.blue, fontWeight: '700' },
  featuredWrap: { marginTop: spacing.md },
  featured: { height: 204, borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, ...shadows.card },
  featuredPressed: { opacity: 0.84 },
  featuredImage: { flex: 1, justifyContent: 'space-between', padding: spacing.md },
  featuredImageShape: { borderRadius: radius.xl },
  featuredShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10, 12, 20, 0.48)' },
  featuredBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.blue, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radius.pill },
  featuredBadgeText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, color: colors.white },
  featuredBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm },
  featuredCopy: { flex: 1, minWidth: 0 },
  featuredName: { color: colors.white, fontSize: 21, fontWeight: '800' },
  featuredMeta: { color: colors.white, fontSize: typography.caption, lineHeight: 16, marginTop: 3 },
  featuredCredit: { color: '#E1E3E8', fontSize: 9, marginTop: 5 },
  featuredLink: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.white },
  sourceLink: { minHeight: 48, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4 },
  sourceLinkText: { color: colors.muted, fontSize: 9 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56, marginTop: spacing.lg, paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  searchInput: { flex: 1, color: colors.text, fontSize: typography.body, minHeight: 48 },
  clearSearch: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  chips: { gap: spacing.sm, paddingVertical: spacing.md },
  chip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  activeChip: { backgroundColor: colors.blue, borderColor: colors.blue },
  pressedChip: { opacity: 0.78 },
  chipText: { color: colors.navy, fontSize: typography.caption, fontWeight: '700' },
  activeChipText: { color: colors.white },
  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.md },
  resultsHint: { color: colors.muted, fontSize: typography.caption, marginTop: 3 },
  viewAll: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewAllText: { color: colors.blue, fontSize: typography.caption, fontWeight: '800' },
  countPill: { minWidth: 38, height: 34, paddingHorizontal: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  count: { color: colors.blue, fontSize: typography.caption, fontWeight: '800' },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, marginTop: spacing.sm, borderWidth: 1, borderColor: colors.border },
  emptyIcon: { width: 58, height: 58, borderRadius: radius.pill, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: colors.navy, fontSize: 18, fontWeight: '800', marginTop: spacing.md },
  emptyText: { color: colors.muted, textAlign: 'center', marginTop: spacing.xs, lineHeight: 20 },
  resetButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, marginTop: spacing.sm },
  resetText: { color: colors.blue, fontWeight: '700' },
});
