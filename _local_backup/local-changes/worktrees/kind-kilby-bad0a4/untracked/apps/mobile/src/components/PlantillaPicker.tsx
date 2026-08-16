import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from './Badge';
import { PLANTILLAS, type IdPlantilla } from '@/lib/types';
import { colors } from '@/theme/tokens';

interface Props {
  value: IdPlantilla;
  onChange: (id: IdPlantilla) => void;
}

export function PlantillaPicker({ value, onChange }: Props) {
  return (
    <View style={styles.col}>
      {PLANTILLAS.map((p) => {
        const activo = p.id === value;
        return (
          <Pressable
            key={p.id}
            onPress={() => onChange(p.id)}
            style={[styles.item, activo && styles.itemActivo]}
          >
            <View style={styles.row}>
              <Text style={styles.titulo}>{p.nombre}</Text>
              {activo ? <Badge tono="info">Elegida</Badge> : null}
            </View>
            <Text style={styles.descripcion}>{p.descripcion}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  col: { gap: 8 },
  item: {
    borderWidth: 1,
    borderColor: '#0F172A1A',
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.white,
  },
  itemActivo: {
    borderColor: colors.brand,
    backgroundColor: '#F2F5F8',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { fontWeight: '600', color: colors.ink, fontSize: 14 },
  descripcion: { color: colors.inkMuted, fontSize: 12, marginTop: 4, lineHeight: 16 },
});
