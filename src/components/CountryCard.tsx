import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import type { Country } from '../api/countriesApi';
import { colors, radius, shadows, spacing, typography } from '../theme/tokens';
type Props = { country: Country; onPress: () => void; favourite?: boolean; onFavourite?: () => void };
export default function CountryCard({ country, onPress, favourite = false, onFavourite }: Props) {
  const [flagFailed, setFlagFailed] = useState(false);
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${country.name.common} details`}
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        {flagFailed ? (
          <View style={styles.flagFallback} accessibilityLabel={`${country.name.common} flag unavailable`}>
            <Feather name="globe" size={24} color={colors.muted} />
          </View>
        ) : (
          <Image
            source={{ uri: country.flags.png }}
            style={styles.flag}
            accessibilityLabel={`${country.name.common} flag`}
            onError={() => setFlagFailed(true)}
          />
        )}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{country.name.common}</Text>
          <Text style={styles.region}>{country.region}</Text>
          <Text style={styles.meta} numberOfLines={1}>{country.capital?.[0] || 'Capital unavailable'}</Text>
          <Text style={styles.population}>
            {country.population != null ? `Population · ${country.population.toLocaleString()}` : 'Explore this destination'}
          </Text>
        </View>
      </Pressable>
      {onFavourite && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favourite ? `Remove ${country.name.common} from favourites` : `Add ${country.name.common} to favourites`}
          accessibilityState={{ selected: favourite }}
          onPress={onFavourite}
          style={({ pressed }) => [styles.heart, pressed && styles.heartPressed]}
          hitSlop={4}
        >
          <Feather name="heart" size={20} color={favourite ? colors.red : colors.muted} />
        </Pressable>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  main: { flex: 1, minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pressed: { opacity: 0.78 },
  flag: { width: 96, height: 76, borderRadius: radius.md, backgroundColor: colors.background, resizeMode: 'contain' },
  flagFallback: { width: 96, height: 76, borderRadius: radius.md, backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '800', color: colors.navy },
  region: { color: colors.blue, fontSize: typography.caption, fontWeight: '700', marginTop: 4 },
  meta: { fontSize: typography.caption, color: colors.muted, marginTop: 3 },
  population: { fontSize: 11, color: colors.text, marginTop: 5 },
  heart: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  heartPressed: { backgroundColor: colors.sky },
});
