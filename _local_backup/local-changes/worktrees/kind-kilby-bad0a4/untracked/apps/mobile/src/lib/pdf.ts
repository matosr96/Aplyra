import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const TOKEN_KEY = 'aplyra:token';

function resolverApiUrl(): string {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const fromEnv = proc?.env?.['EXPO_PUBLIC_API_URL'];
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const fromExtra = (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;
  return fromExtra ?? 'http://localhost:8080/api/v1';
}

/**
 * Descarga el PDF del CV optimizado a un archivo temporal y abre el share sheet
 * nativo (iOS: "Compartir", Android: chooser con "Abrir con", "Guardar en Drive",
 * "WhatsApp", etc.).
 *
 * El backend devuelve bytes binarios; FileSystem.downloadAsync los baja
 * directamente respetando el header Authorization.
 */
export async function descargarYCompartirPDF(curriculumOptimizadoId: string): Promise<void> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (!token) throw new Error('No hay sesión activa.');

  const ruta = `${FileSystem.cacheDirectory}cv-${curriculumOptimizadoId}.pdf`;
  const url = `${resolverApiUrl()}/optimizar/${curriculumOptimizadoId}/pdf`;

  const { status, uri } = await FileSystem.downloadAsync(url, ruta, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (status !== 200) {
    throw new Error(`No pudimos descargar el PDF (HTTP ${status}).`);
  }

  if (!(await Sharing.isAvailableAsync())) {
    // En el peor caso (Expo Go web), avisar al usuario.
    throw new Error('Compartir no está disponible en este dispositivo.');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: 'CV optimizado',
  });
}

/**
 * Devuelve la URL absoluta del PDF del CV optimizado para usar dentro de un
 * WebView (con header Authorization). El WebView no acepta credenciales por
 * URL, así que se sirve descargando primero a archivo local y devolviendo
 * file:// — alineado con la estrategia del web (iframe sobre blob URL).
 */
export async function preparePdfPreviewUri(
  curriculumOptimizadoId: string,
): Promise<string> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (!token) throw new Error('No hay sesión activa.');

  const ruta = `${FileSystem.cacheDirectory}preview-${curriculumOptimizadoId}.pdf`;
  const url = `${resolverApiUrl()}/optimizar/${curriculumOptimizadoId}/pdf`;

  const { status, uri } = await FileSystem.downloadAsync(url, ruta, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (status !== 200) {
    throw new Error(`No pudimos cargar la vista previa (HTTP ${status}).`);
  }
  return uri;
}
