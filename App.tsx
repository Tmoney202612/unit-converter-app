import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import mobileAds, {
  BannerAd,
  BannerAdSize,
  TestIds,
} from 'react-native-google-mobile-ads';

type CategoryKey = 'length' | 'weight' | 'temperature' | 'volume' | 'speed';

type CategoryDefinition = {
  label: string;
  units: string[];
  convert: (value: number, from: string, to: string) => number;
};

const DEMO_BANNER_UNIT_ID = __DEV__
  ? TestIds.BANNER
  : 'ca-app-pub-3940256099942544/6300978111';

const categories: Record<CategoryKey, CategoryDefinition> = {
  length: {
    label: 'Length',
    units: ['miles', 'km', 'feet', 'meters'],
    convert: (value, from, to) => {
      const toMeters: Record<string, number> = {
        miles: 1609.344,
        km: 1000,
        feet: 0.3048,
        meters: 1,
      };
      return (value * toMeters[from]) / toMeters[to];
    },
  },
  weight: {
    label: 'Weight',
    units: ['lbs', 'kg', 'oz', 'grams'],
    convert: (value, from, to) => {
      const toGrams: Record<string, number> = {
        lbs: 453.59237,
        kg: 1000,
        oz: 28.349523125,
        grams: 1,
      };
      return (value * toGrams[from]) / toGrams[to];
    },
  },
  temperature: {
    label: 'Temp',
    units: ['F', 'C', 'K'],
    convert: (value, from, to) => {
      const toCelsius = (() => {
        if (from === 'F') return ((value - 32) * 5) / 9;
        if (from === 'K') return value - 273.15;
        return value;
      })();

      if (to === 'F') return (toCelsius * 9) / 5 + 32;
      if (to === 'K') return toCelsius + 273.15;
      return toCelsius;
    },
  },
  volume: {
    label: 'Volume',
    units: ['gallons', 'liters', 'cups', 'ml'],
    convert: (value, from, to) => {
      const toMilliliters: Record<string, number> = {
        gallons: 3785.411784,
        liters: 1000,
        cups: 236.5882365,
        ml: 1,
      };
      return (value * toMilliliters[from]) / toMilliliters[to];
    },
  },
  speed: {
    label: 'Speed',
    units: ['mph', 'kmh'],
    convert: (value, from, to) => {
      const toKmh: Record<string, number> = {
        mph: 1.609344,
        kmh: 1,
      };
      return (value * toKmh[from]) / toKmh[to];
    },
  },
};

function formatValue(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return '--';
  }

  return Number(value.toFixed(6)).toString();
}

type TabButtonProps = {
  active: boolean;
  label: string;
  onPress: () => void;
};

function TabButton({ active, label, onPress }: TabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tabButton,
        active && styles.tabButtonActive,
        pressed && styles.tabButtonPressed,
      ]}
    >
      <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

type OptionButtonProps = {
  active: boolean;
  label: string;
  onPress: () => void;
};

function OptionButton({ active, label, onPress }: OptionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionButton,
        active && styles.optionButtonActive,
        pressed && styles.optionButtonPressed,
      ]}
    >
      <Text style={[styles.optionButtonText, active && styles.optionButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [category, setCategory] = useState<CategoryKey>('length');
  const [inputValue, setInputValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('miles');
  const [toUnit, setToUnit] = useState('km');

  useEffect(() => {
    mobileAds().initialize().catch(() => {
      // Keep conversions working if ad services are unavailable.
    });
  }, []);

  useEffect(() => {
    const categoryUnits = categories[category].units;
    setFromUnit(categoryUnits[0]);
    setToUnit(categoryUnits[1] ?? categoryUnits[0]);
  }, [category]);

  const result = useMemo(() => {
    const numericValue = Number(inputValue);
    if (!Number.isFinite(numericValue)) {
      return null;
    }

    return categories[category].convert(numericValue, fromUnit, toUnit);
  }, [category, fromUnit, inputValue, toUnit]);

  const currentCategory = categories[category];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.screen}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.heroCard}>
              <Text style={styles.kicker}>Everyday conversions</Text>
              <Text style={styles.title}>Unit Converter Pro</Text>
              <Text style={styles.subtitle}>
                Switch between length, weight, temperature, volume, and speed with fast category
                tabs and a clean dark interface.
              </Text>
            </View>

            <View style={styles.tabRow}>
              {(Object.keys(categories) as CategoryKey[]).map((key) => (
                <TabButton
                  active={category === key}
                  key={key}
                  label={categories[key].label}
                  onPress={() => setCategory(key)}
                />
              ))}
            </View>

            <View style={styles.card}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Value</Text>
                <TextInput
                  keyboardType="decimal-pad"
                  onChangeText={setInputValue}
                  placeholder="Enter value"
                  placeholderTextColor="#64748B"
                  selectionColor="#14B8A6"
                  style={styles.input}
                  value={inputValue}
                />
              </View>

              <View style={styles.unitSection}>
                <Text style={styles.sectionTitle}>From</Text>
                <View style={styles.optionGrid}>
                  {currentCategory.units.map((unit) => (
                    <OptionButton
                      active={fromUnit === unit}
                      key={`from-${unit}`}
                      label={unit}
                      onPress={() => setFromUnit(unit)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.unitSection}>
                <Text style={styles.sectionTitle}>To</Text>
                <View style={styles.optionGrid}>
                  {currentCategory.units.map((unit) => (
                    <OptionButton
                      active={toUnit === unit}
                      key={`to-${unit}`}
                      label={unit}
                      onPress={() => setToUnit(unit)}
                    />
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.resultsCard}>
              <Text style={styles.sectionTitle}>Converted Result</Text>
              <Text style={styles.resultValue}>{formatValue(result)}</Text>
              <Text style={styles.resultMeta}>
                {fromUnit} to {toUnit}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.adContainer}>
            <Text style={styles.adLabel}>AdMob banner placeholder</Text>
            <BannerAd
              requestOptions={{ requestNonPersonalizedAdsOnly: true }}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              unitId={DEMO_BANNER_UNIT_ID}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  adContainer: {
    backgroundColor: '#0F172A',
    borderTopColor: '#1E293B',
    borderTopWidth: 1,
    gap: 10,
    paddingBottom: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  adLabel: {
    color: '#94A3B8',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: '#111827',
    borderColor: '#1F2937',
    borderRadius: 24,
    borderWidth: 1,
    gap: 20,
    padding: 20,
  },
  flex: {
    flex: 1,
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderColor: '#1E293B',
    borderRadius: 28,
    borderWidth: 1,
    gap: 10,
    padding: 24,
  },
  input: {
    backgroundColor: '#020617',
    borderColor: '#1F2937',
    borderRadius: 16,
    borderWidth: 1,
    color: '#F8FAFC',
    fontSize: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600',
  },
  kicker: {
    color: '#14B8A6',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  optionButton: {
    alignItems: 'center',
    backgroundColor: '#020617',
    borderColor: '#1F2937',
    borderRadius: 16,
    borderWidth: 1,
    minWidth: '30%',
    paddingHorizontal: 10,
    paddingVertical: 14,
  },
  optionButtonActive: {
    backgroundColor: '#042F2E',
    borderColor: '#14B8A6',
  },
  optionButtonPressed: {
    opacity: 0.85,
  },
  optionButtonText: {
    color: '#CBD5E1',
    fontSize: 15,
    fontWeight: '700',
  },
  optionButtonTextActive: {
    color: '#CCFBF1',
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  resultMeta: {
    color: '#94A3B8',
    fontSize: 16,
  },
  resultValue: {
    color: '#F8FAFC',
    fontSize: 42,
    fontWeight: '800',
  },
  resultsCard: {
    backgroundColor: '#101826',
    borderColor: '#22314A',
    borderRadius: 24,
    borderWidth: 1,
    gap: 10,
    padding: 20,
  },
  safeArea: {
    backgroundColor: '#020617',
    flex: 1,
  },
  screen: {
    backgroundColor: '#020617',
    flex: 1,
  },
  scrollContent: {
    gap: 18,
    padding: 20,
    paddingBottom: 28,
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
    lineHeight: 23,
  },
  tabButton: {
    alignItems: 'center',
    backgroundColor: '#111827',
    borderColor: '#1F2937',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tabButtonActive: {
    backgroundColor: '#0F3D3E',
    borderColor: '#14B8A6',
  },
  tabButtonPressed: {
    opacity: 0.85,
  },
  tabButtonText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '700',
  },
  tabButtonTextActive: {
    color: '#CCFBF1',
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
  },
  unitSection: {
    gap: 10,
  },
});
