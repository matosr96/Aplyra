import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/theme/tokens';

interface Props {
  valor: number;
  tamano?: number;
}

export function ScoreCircle({ valor, tamano = 96 }: Props) {
  const stroke = 8;
  const radio = (tamano - stroke) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const offset = circunferencia * (1 - Math.max(0, Math.min(100, valor)) / 100);
  const color = valor >= 70 ? colors.emerald : valor >= 40 ? colors.amber : colors.rose;
  return (
    <View style={[styles.wrap, { width: tamano, height: tamano }]}>
      <Svg width={tamano} height={tamano} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={colors.surfaceStrong}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circunferencia} ${circunferencia}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.valor}>{Math.round(valor)}</Text>
        <Text style={styles.label}>Score</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valor: { fontSize: 24, fontWeight: '700', color: colors.ink },
  label: { fontSize: 9, letterSpacing: 1, color: colors.inkMuted, textTransform: 'uppercase' },
});
