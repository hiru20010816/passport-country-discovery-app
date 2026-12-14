import React, { useMemo } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useGetCountriesQuery } from '../api/countriesApi';
import { getCountryRequestError } from '../api/countryMapper';
import CountryCard from '../components/CountryCard';
import DestinationCard from '../components/DestinationCard';
import { LoadingState, MessageState } from '../components/ScreenState';
import { toggleFavourite } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { FavouritesStackParamList } from '../navigation/types';
import { colors, radius, shadows, spacing, typography } from '../theme/tokens';
import { destinationByCountryCode } from '../utils/destinations';

export default function FavouritesScreen({
  navigation,
}: NativeStackScreenProps<FavouritesStackParamList, 'FavouritesHome'>) {
  const { data = [], error, isLoading, isError, refetch } = useGetCountriesQuery();
  const codes = useAppSelector(state => state.favourites.codes);
  const dispatch = useAppDispatch();
  const favourites = useMemo(
    () => data.filter(country => [country.code, country.cca3, country.cca2]
      .some(countryCode => countryCode !== undefined && codes.includes(countryCode))),
    [data, codes],
  );

  if (isLoading) return <LoadingState />;
  if (isError && data.length === 0) {
    return (
      <MessageState
        title="Favourites unavailable"
        detail={getCountryRequestError(error, 'Connect to the internet to load your saved countries.')}
        action={refetch}
      />
    );
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={favourites}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        keyExtractor={country => country.code}
        contentContainerStyle={styles.content}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headingRow}>
              <View style={styles.headingIcon}>
                <Feather name="heart" size={20} color={colors.blue} />
              </View>
              <View style={styles.headingCopy}>
                <Text style={styles.title}>Your favourites</Text>
                <Text style={styles.subtitle}>Places you would love to explore.</Text>
              </View>
            </View>
            <View style={styles.countCard}>
              <View>
                <Text style={styles.countLabel}>SAVED DESTINATIONS</Text>
                <Text style={styles.count}>{favourites.length} {favourites.length === 1 ? 'place' : 'places'}</Text>
              </View>
              <Feather name="bookmark" size={22} color={colors.blue} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Feather name="heart" size={28} color={colors.blue} />
            </View>
            <Text style={styles.emptyTitle}>Your travel list is waiting</Text>
            <Text style={styles.emptyText}>
              Save a country with the heart button and it will be ready for your next trip.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const destination = destinationByCountryCode.get(item.cca2 ?? '');
          const savedCode = [item.code, item.cca3, item.cca2]
            .find(countryCode => countryCode && codes.includes(countryCode));
          const onFavourite = () => dispatch(toggleFavourite(savedCode ?? item.code));
          const onPress = () => navigation.navigate('Details', { code: item.code });
          return destination ? (
            <DestinationCard
              country={item}
              destination={destination}
              favourite
              onFavourite={onFavourite}
              onPress={onPress}
            />
          ) : (
            <CountryCard country={item} favourite onFavourite={onFavourite} onPress={onPress} />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 112, flexGrow: 1 },
  gridRow: { gap: spacing.sm },
  header: { marginBottom: spacing.md },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  headingIcon: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  headingCopy: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', color: colors.navy },
  subtitle: { fontSize: typography.caption, color: colors.muted, marginTop: 4 },
  countCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  countLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  count: { color: colors.navy, fontSize: 18, fontWeight: '800', marginTop: 4 },
  empty: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, marginTop: spacing.xl, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  emptyIcon: { width: 60, height: 60, borderRadius: radius.pill, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.navy, marginTop: spacing.md, textAlign: 'center' },
  emptyText: { color: colors.muted, textAlign: 'center', lineHeight: 20, marginTop: spacing.xs },
});
