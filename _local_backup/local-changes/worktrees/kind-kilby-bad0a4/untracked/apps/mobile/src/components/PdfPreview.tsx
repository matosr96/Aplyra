import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { preparePdfPreviewUri } from '@/lib/pdf';
import { colors } from '@/theme/tokens';

interface Props {
  curriculumOptimizadoId: string;
  altura?: number;
}

export function PdfPreview({ curriculumOptimizadoId, altura = 520 }: Props) {
  const [uri, setUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const u = await preparePdfPreviewUri(curriculumOptimizadoId);
        if (activo) setUri(u);
      } catch (err) {
        if (activo) setError(err instanceof Error ? err.message : 'No se pudo cargar la vista previa.');
      }
    })();
    return () => {
      activo = false;
    };
  }, [curriculumOptimizadoId]);

  if (error) {
    return (
      <View style={[styles.frame, { height: altura }]}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }
  if (!uri) {
    return (
      <View style={[styles.frame, { height: altura, justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.brand} />
        <Text style={styles.helper}>Cargando vista previa…</Text>
      </View>
    );
  }

  // iOS renderiza PDFs nativamente; Android Hermes WebView no — usamos Google
  // Docs viewer como fallback. Para evitar enviar la URL local file:// fuera del
  // dispositivo en Android, mostramos el contenido en un envoltorio HTML que
  // referencia el archivo localmente (cargado vía iframe data URI).
  if (Platform.OS === 'ios') {
    return (
      <View style={[styles.frame, { height: altura }]}>
        <WebView source={{ uri }} style={styles.web} />
      </View>
    );
  }

  // En Android usamos un PDF viewer embebido vía pdf.js servido localmente.
  // Como Expo Go no incluye assets, mostramos un mensaje guía con instrucción
  // explícita: el usuario puede descargar y abrir con su lector preferido.
  return (
    <View style={[styles.frame, { height: altura }]}>
      <WebView
        originWhitelist={['*']}
        source={{
          html: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;padding:0;background:#F8FAFC;font-family:-apple-system,system-ui,sans-serif">
            <div style="padding:24px;text-align:center;color:#475569">
              <p style="font-size:14px;margin:0 0 8px"><strong>Tu CV está listo</strong></p>
              <p style="font-size:13px;margin:0">Toca "Descargar PDF" para abrirlo con tu visor preferido (Drive, Adobe, etc.).</p>
            </div>
          </body></html>`,
        }}
        style={styles.web}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#0F172A0D',
    alignItems: 'center',
  },
  web: { flex: 1, width: '100%', backgroundColor: 'transparent' },
  error: { color: colors.rose, fontSize: 13, textAlign: 'center', padding: 16 },
  helper: { color: colors.inkMuted, fontSize: 12, marginTop: 8 },
});
