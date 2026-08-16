// Entry point local: evita que Metro genere URLs de bundle con `../../` que
// apuntan al store de pnpm (cosa que Expo Go en Android rechaza por path traversal).
// Re-exporta el entry oficial de expo-router como si fuese parte del project root.
import 'expo-router/entry';
