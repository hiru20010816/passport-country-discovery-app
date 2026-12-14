import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { Country } from '../api/countriesApi';
import type { Destination } from '../utils/destinations';
import { colors, radius, shadows, spacing } from '../theme/tokens';

type Props = {
  country: Country;
  destination: Destination;
  favourite: boolean;
  onPress: () => void;
  onFavourite: () => void;
};

export default function DestinationCard({
  country,
  destination,
  favourite,
  onPress,
  onFavourite,
}: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [flagFailed, setFlagFailed] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${destination.name}, ${country.name.common}`}
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={styles.photoFrame}>
          {photoFailed ? (
            <View style={styles.photoFallback} accessible accessibilityLabel="Destination photo unavailable">
              <Feather name="image" size={26} color={colors.blue} />
            </View>
          ) : (
            <Image
              source={destination.photo}
              style={styles.photo}
              resizeMode="cover"
              accessibilityLabel={`${destination.name} destination photo`}
              onError={() => setPhotoFailed(true)}
            />
          )}
        </View>
        <View style={styles.info}>
          {!flagFailed && (
            <Image
              source={{ uri: country.flags.png }}
              style={styles.flag}
              resizeMode="cover"
              accessibilityLabel={`${country.name.common} flag`}
              onError={() => setFlagFailed(true)}
            />
          )}
          {flagFailed && <Feather name="map-pin" size={17} color={colors.blue} />}
          <View style={styles.infoCopy}>
            <Text style={styles.destination} numberOfLines={1}>{destination.name}</Text>
            <Text style={styles.country} numberOfLines={1}>{country.name.common}</Text>
            <Text style={styles.summary} numberOfLines={1}>{destination.summary}</Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={favourite
          ? `Remove ${destination.name} from favourites`
          : `Add ${destination.name} to favourites`}
        accessibilityState={{ selected: favourite }}
        onPress={onFavourite}
        style={({ pressed }) => [styles.heart, pressed && styles.heartPressed]}
        hitSlop={4}
      >
        <Feather
          name="heart"
          size={21}
          color={favourite ? colors.red : colors.white}
          fill={favourite ? colors.red : 'transparent'}
        />
      </Pressable>
      <View style={styles.credit}>
        <Feather name="camera" size={11} color={colors.muted} />
        <Text style={styles.creditText} numberOfLines={1}>
          Photo: {destination.photoCredit} · {destination.photoLicense}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    maxWidth: '49%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.card,
  },
  main: { minWidth: 0 },
  pressed: { opacity: 0.8 },
  photoFrame: { width: '100%', height: 112, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  photoFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.sky },
  info: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.sm, paddingRight: 52, backgroundColor: colors.surfaceRaised },
  flag: { width: 22, height: 16, borderRadius: 3, backgroundColor: colors.surface },
  infoCopy: { flex: 1, minWidth: 0 },
  destination: { color: colors.navy, fontSize: 12, fontWeight: '800' },
  country: { color: colors.muted, fontSize: 11, marginTop: 2 },
  summary: { color: colors.muted, fontSize: 9, marginTop: 2 },
  heart: { position: 'absolute', right: 2, bottom: 25, width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  heartPressed: { backgroundColor: colors.sky },
  credit: { minHeight: 20, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.xs, backgroundColor: colors.surface },
  creditText: { flex: 1, color: colors.muted, fontSize: 9 },
});
