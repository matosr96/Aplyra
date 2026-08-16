import { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import {
  obtenerPerfil,
  guardarPerfil,
  importarPerfilDesdeArchivo,
  type GuardarPerfilBody,
  type PerfilImportado,
} from '@/lib/perfil';
import {
  NIVELES_HABILIDAD,
  NIVELES_IDIOMA,
  type NivelHabilidad,
  type NivelIdioma,
} from '@/lib/types';
import { Button } from '@/components/Button';
import { Field } from '@/components/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Select } from '@/components/Select';
import { colors, spacing } from '@/theme/tokens';
import { ApiError } from '@/lib/api-client';

interface ExperienciaForm {
  empresa: string;
  puesto: string;
  fechaInicio: string;
  fechaFin: string;
  logros: string;
}
interface EducacionForm {
  institucion: string;
  titulo: string;
  fechaInicio: string;
  fechaFin: string;
}

const PASOS = [
  { id: 'datos', titulo: 'Datos personales' },
  { id: 'experiencia', titulo: 'Experiencia' },
  { id: 'educacion', titulo: 'Educación' },
  { id: 'skills', titulo: 'Skills e idiomas' },
  { id: 'confirmar', titulo: 'Confirmar' },
] as const;
type PasoId = (typeof PASOS)[number]['id'];

const AUTOSAVE_KEY = 'aplyra:onboarding-draft';

export default function OnboardingScreen() {
  const params = useLocalSearchParams<{ from?: string }>();
  const { usuario } = useAuth();
  const [pasoIdx, setPasoIdx] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [importando, setImportando] = useState(false);
  const [errorImport, setErrorImport] = useState<string | null>(null);
  const [okImport, setOkImport] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const paso: PasoId = PASOS[pasoIdx]!.id;

  const [nombreCompleto, setNombreCompleto] = useState(usuario?.nombre ?? '');
  const [email, setEmail] = useState(usuario?.email ?? '');
  const [telefono, setTelefono] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [linkedin, setLinkedin] = useState('');

  const [experiencias, setExperiencias] = useState<ExperienciaForm[]>([
    { empresa: '', puesto: '', fechaInicio: '', fechaFin: '', logros: '' },
  ]);
  const [educacion, setEducacion] = useState<EducacionForm[]>([
    { institucion: '', titulo: '', fechaInicio: '', fechaFin: '' },
  ]);

  const [skillNombre, setSkillNombre] = useState('');
  const [skillNivel, setSkillNivel] = useState<NivelHabilidad>('intermedio');
  const [skills, setSkills] = useState<{ nombre: string; nivel: NivelHabilidad }[]>([]);
  const [idiomaNombre, setIdiomaNombre] = useState('');
  const [idiomaNivel, setIdiomaNivel] = useState<NivelIdioma>('B2');
  const [idiomas, setIdiomas] = useState<{ nombre: string; nivel: NivelIdioma }[]>([]);

  const aplicarPerfilImportado = useCallback((p: PerfilImportado): void => {
    setNombreCompleto(p.datosPersonales.nombreCompleto);
    setEmail(p.datosPersonales.email);
    setTelefono(p.datosPersonales.telefono ?? '');
    setUbicacion(p.datosPersonales.ubicacion ?? '');
    setLinkedin(p.datosPersonales.linkedin ?? '');
    if (p.experiencias.length > 0) {
      setExperiencias(
        p.experiencias.map((e) => ({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: e.fechaInicio.slice(0, 10),
          fechaFin: e.fechaFin?.slice(0, 10) ?? '',
          logros: e.logros.join('\n'),
        })),
      );
    }
    if (p.educacion.length > 0) {
      setEducacion(
        p.educacion.map((e) => ({
          institucion: e.institucion,
          titulo: e.titulo,
          fechaInicio: e.fechaInicio.slice(0, 10),
          fechaFin: e.fechaFin?.slice(0, 10) ?? '',
        })),
      );
    }
    setSkills(p.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })));
    setIdiomas(p.idiomas.map((i) => ({ nombre: i.nombre, nivel: i.nivel })));
  }, []);

  // Cargar borrador local o perfil existente
  useEffect(() => {
    let activo = true;
    (async () => {
      const draftStr = await AsyncStorage.getItem(AUTOSAVE_KEY);
      if (draftStr) {
        try {
          const draft = JSON.parse(draftStr);
          if (!activo) return;
          setNombreCompleto(draft.nombreCompleto ?? '');
          setEmail(draft.email ?? '');
          setTelefono(draft.telefono ?? '');
          setUbicacion(draft.ubicacion ?? '');
          setLinkedin(draft.linkedin ?? '');
          if (draft.experiencias?.length) setExperiencias(draft.experiencias);
          if (draft.educacion?.length) setEducacion(draft.educacion);
          if (draft.skills?.length) setSkills(draft.skills);
          if (draft.idiomas?.length) setIdiomas(draft.idiomas);
          return;
        } catch {
          // ignore
        }
      }
      try {
        const p = await obtenerPerfil();
        if (!activo || !p) return;
        setNombreCompleto(p.datosPersonales.nombreCompleto);
        setEmail(p.datosPersonales.email);
        setTelefono(p.datosPersonales.telefono ?? '');
        setUbicacion(p.datosPersonales.ubicacion ?? '');
        setLinkedin(p.datosPersonales.linkedin ?? '');
        if (p.experiencias.length > 0) {
          setExperiencias(
            p.experiencias.map((e) => ({
              empresa: e.empresa,
              puesto: e.puesto,
              fechaInicio: e.fechaInicio.slice(0, 10),
              fechaFin: e.fechaFin?.slice(0, 10) ?? '',
              logros: e.logros.join('\n'),
            })),
          );
        }
        if (p.educacion.length > 0) {
          setEducacion(
            p.educacion.map((e) => ({
              institucion: e.institucion,
              titulo: e.titulo,
              fechaInicio: e.fechaInicio.slice(0, 10),
              fechaFin: e.fechaFin?.slice(0, 10) ?? '',
            })),
          );
        }
        setSkills([...p.habilidades]);
        setIdiomas([...p.idiomas]);
      } catch {
        // perfil no existe: dejamos los defaults
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  // Autosave a AsyncStorage
  useEffect(() => {
    if (!nombreCompleto && !email) return;
    const timer = setTimeout(() => {
      void AsyncStorage.setItem(
        AUTOSAVE_KEY,
        JSON.stringify({
          nombreCompleto,
          email,
          telefono,
          ubicacion,
          linkedin,
          experiencias,
          educacion,
          skills,
          idiomas,
        }),
      );
    }, 1500);
    return () => clearTimeout(timer);
  }, [nombreCompleto, email, telefono, ubicacion, linkedin, experiencias, educacion, skills, idiomas]);

  async function manejarArchivoImportado() {
    setErrorImport(null);
    setOkImport(false);
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset) return;
    if (asset.size && asset.size > 5 * 1024 * 1024) {
      setErrorImport('El archivo supera los 5 MB.');
      return;
    }
    setImportando(true);
    try {
      const datos = await importarPerfilDesdeArchivo({
        uri: asset.uri,
        name: asset.name ?? 'cv.pdf',
        mimeType: asset.mimeType ?? 'application/pdf',
      });
      aplicarPerfilImportado(datos);
      setOkImport(true);
    } catch (err) {
      setErrorImport(
        err instanceof Error ? err.message : 'No pudimos procesar el archivo. Intenta otro.',
      );
    } finally {
      setImportando(false);
    }
  }

  function puedeAvanzar(): boolean {
    if (paso === 'datos') return nombreCompleto.trim().length >= 2 && email.includes('@');
    if (paso === 'experiencia')
      return experiencias.some((e) => e.empresa.trim() && e.puesto.trim() && e.fechaInicio);
    if (paso === 'educacion')
      return educacion.some((e) => e.institucion.trim() && e.titulo.trim() && e.fechaInicio);
    return true;
  }

  async function guardar() {
    setError(null);
    setEnviando(true);
    try {
      const expValidas = experiencias.filter((e) => e.empresa.trim() && e.puesto.trim());
      const eduValidas = educacion.filter((e) => e.institucion.trim() && e.titulo.trim());
      const body: GuardarPerfilBody = {
        titulo: 'Perfil profesional',
        datosPersonales: {
          nombreCompleto: nombreCompleto.trim(),
          email: email.trim(),
          telefono: telefono.trim() || null,
          ubicacion: ubicacion.trim() || null,
          linkedin: linkedin.trim() || null,
          github: null,
          portfolio: null,
        },
        experiencias: expValidas.map((e) => ({
          empresa: e.empresa,
          puesto: e.puesto,
          fechaInicio: new Date(e.fechaInicio).toISOString(),
          fechaFin: e.fechaFin ? new Date(e.fechaFin).toISOString() : null,
          logros: e.logros
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
        })),
        educacion: eduValidas.map((e) => ({
          institucion: e.institucion,
          titulo: e.titulo,
          fechaInicio: new Date(e.fechaInicio).toISOString(),
          fechaFin: e.fechaFin ? new Date(e.fechaFin).toISOString() : null,
        })),
        habilidades: skills,
        idiomas,
        certificaciones: [],
      };
      await guardarPerfil(body);
      await AsyncStorage.removeItem(AUTOSAVE_KEY);
      router.replace((params.from as never) ?? '/(tabs)');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo guardar el perfil.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View>
            <Text style={styles.eyebrow}>Onboarding</Text>
            <Text style={styles.h1}>Cuéntanos sobre ti</Text>
            <Text style={styles.sub}>
              Llenamos esta info <Text style={{ fontWeight: '700' }}>una sola vez</Text>. Después,
              para cada oferta, la IA la adapta automáticamente.
            </Text>
          </View>

          {/* Stepper */}
          <View style={styles.stepper}>
            {PASOS.map((p, i) => {
              const completado = i < pasoIdx;
              const activo = i === pasoIdx;
              return (
                <View key={p.id} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepBubble,
                      completado && styles.stepBubbleDone,
                      activo && styles.stepBubbleActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepBubbleText,
                        (completado || activo) && { color: colors.ink },
                        completado && { color: colors.white },
                      ]}
                    >
                      {i + 1}
                    </Text>
                  </View>
                  {i < PASOS.length - 1 ? <View style={styles.stepLine} /> : null}
                </View>
              );
            })}
          </View>

          <Card>
            <CardHeader>
              <CardTitle>{PASOS[pasoIdx]!.titulo}</CardTitle>
              <CardDescription>
                {paso === 'datos' && 'Información básica de contacto.'}
                {paso === 'experiencia' && 'Al menos una experiencia con empresa, puesto y fecha.'}
                {paso === 'educacion' && 'Al menos un título académico o curso formal.'}
                {paso === 'skills' && 'Habilidades técnicas y nivel de idiomas (opcional).'}
                {paso === 'confirmar' && 'Revisa y guarda. Podrás editar cuando quieras.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {paso === 'datos' ? (
                <View style={{ gap: spacing.md }}>
                  <View style={styles.uploadCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.uploadTitulo}>¿Ya tienes un CV?</Text>
                      <Text style={styles.uploadTexto}>
                        Súbelo en PDF o DOCX y la IA pre-rellena este formulario.
                      </Text>
                    </View>
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={() => void manejarArchivoImportado()}
                      loading={importando}
                    >
                      <Ionicons name="cloud-upload-outline" size={14} color={colors.ink} />
                      <Text style={{ color: colors.ink, fontWeight: '600', marginLeft: 6 }}>
                        Subir CV
                      </Text>
                    </Button>
                  </View>
                  {errorImport ? (
                    <Text style={styles.errorText}>{errorImport}</Text>
                  ) : okImport ? (
                    <Text style={styles.okText}>
                      Listo. Revisa los campos y completa lo que falte.
                    </Text>
                  ) : null}
                  <Field label="Nombre completo" value={nombreCompleto} onChangeText={setNombreCompleto} />
                  <Field
                    label="Email"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                  />
                  <Field
                    label="Teléfono (opcional)"
                    keyboardType="phone-pad"
                    placeholder="+57 300 0000000"
                    value={telefono}
                    onChangeText={setTelefono}
                  />
                  <Field
                    label="Ubicación (opcional)"
                    placeholder="Ej: Cartagena, Bolívar, Colombia"
                    value={ubicacion}
                    onChangeText={setUbicacion}
                  />
                  <Field
                    label="LinkedIn (opcional)"
                    autoCapitalize="none"
                    placeholder="usuario-linkedin"
                    value={linkedin}
                    onChangeText={setLinkedin}
                  />
                </View>
              ) : null}

              {paso === 'experiencia' ? (
                <View style={{ gap: spacing.md }}>
                  {experiencias.map((exp, i) => (
                    <View key={i} style={styles.subCard}>
                      <Field
                        label="Empresa"
                        value={exp.empresa}
                        onChangeText={(v) =>
                          setExperiencias(
                            experiencias.map((x, j) => (j === i ? { ...x, empresa: v } : x)),
                          )
                        }
                      />
                      <Field
                        label="Puesto"
                        value={exp.puesto}
                        onChangeText={(v) =>
                          setExperiencias(
                            experiencias.map((x, j) => (j === i ? { ...x, puesto: v } : x)),
                          )
                        }
                      />
                      <View style={styles.rowGap}>
                        <View style={{ flex: 1 }}>
                          <Field
                            label="Inicio (YYYY-MM-DD)"
                            placeholder="2022-01-01"
                            value={exp.fechaInicio}
                            onChangeText={(v) =>
                              setExperiencias(
                                experiencias.map((x, j) =>
                                  j === i ? { ...x, fechaInicio: v } : x,
                                ),
                              )
                            }
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Field
                            label="Fin (vacío = actual)"
                            placeholder="2024-06-01"
                            value={exp.fechaFin}
                            onChangeText={(v) =>
                              setExperiencias(
                                experiencias.map((x, j) => (j === i ? { ...x, fechaFin: v } : x)),
                              )
                            }
                          />
                        </View>
                      </View>
                      <Field
                        label="Logros (uno por línea)"
                        multiline
                        numberOfLines={4}
                        value={exp.logros}
                        onChangeText={(v) =>
                          setExperiencias(
                            experiencias.map((x, j) => (j === i ? { ...x, logros: v } : x)),
                          )
                        }
                        style={{ minHeight: 80, textAlignVertical: 'top' }}
                      />
                      {experiencias.length > 1 ? (
                        <Pressable
                          onPress={() =>
                            setExperiencias(experiencias.filter((_, j) => j !== i))
                          }
                          style={{ alignSelf: 'flex-end' }}
                        >
                          <Text style={styles.removerLink}>Quitar</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      setExperiencias([
                        ...experiencias,
                        { empresa: '', puesto: '', fechaInicio: '', fechaFin: '', logros: '' },
                      ])
                    }
                  >
                    + Agregar experiencia
                  </Button>
                </View>
              ) : null}

              {paso === 'educacion' ? (
                <View style={{ gap: spacing.md }}>
                  {educacion.map((edu, i) => (
                    <View key={i} style={styles.subCard}>
                      <Field
                        label="Institución"
                        value={edu.institucion}
                        onChangeText={(v) =>
                          setEducacion(
                            educacion.map((x, j) => (j === i ? { ...x, institucion: v } : x)),
                          )
                        }
                      />
                      <Field
                        label="Título"
                        value={edu.titulo}
                        onChangeText={(v) =>
                          setEducacion(
                            educacion.map((x, j) => (j === i ? { ...x, titulo: v } : x)),
                          )
                        }
                      />
                      <View style={styles.rowGap}>
                        <View style={{ flex: 1 }}>
                          <Field
                            label="Inicio"
                            placeholder="2014-01-01"
                            value={edu.fechaInicio}
                            onChangeText={(v) =>
                              setEducacion(
                                educacion.map((x, j) =>
                                  j === i ? { ...x, fechaInicio: v } : x,
                                ),
                              )
                            }
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Field
                            label="Fin"
                            placeholder="2019-01-01"
                            value={edu.fechaFin}
                            onChangeText={(v) =>
                              setEducacion(
                                educacion.map((x, j) => (j === i ? { ...x, fechaFin: v } : x)),
                              )
                            }
                          />
                        </View>
                      </View>
                      {educacion.length > 1 ? (
                        <Pressable
                          onPress={() => setEducacion(educacion.filter((_, j) => j !== i))}
                          style={{ alignSelf: 'flex-end' }}
                        >
                          <Text style={styles.removerLink}>Quitar</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      setEducacion([
                        ...educacion,
                        { institucion: '', titulo: '', fechaInicio: '', fechaFin: '' },
                      ])
                    }
                  >
                    + Agregar estudio
                  </Button>
                </View>
              ) : null}

              {paso === 'skills' ? (
                <View style={{ gap: spacing.lg }}>
                  <View style={{ gap: spacing.sm }}>
                    <Text style={styles.sectionTitle}>Habilidades</Text>
                    <View style={styles.chipsWrap}>
                      {skills.map((s, i) => (
                        <Pressable
                          key={i}
                          onPress={() => setSkills(skills.filter((_, j) => j !== i))}
                        >
                          <Badge tono="info">
                            {s.nombre} ({s.nivel}) ✕
                          </Badge>
                        </Pressable>
                      ))}
                    </View>
                    <Field
                      placeholder="Ej: TypeScript"
                      value={skillNombre}
                      onChangeText={setSkillNombre}
                    />
                    <Select<NivelHabilidad>
                      value={skillNivel}
                      onChange={setSkillNivel}
                      options={NIVELES_HABILIDAD}
                      label="Nivel"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={() => {
                        if (!skillNombre.trim()) return;
                        setSkills([
                          ...skills,
                          { nombre: skillNombre.trim(), nivel: skillNivel },
                        ]);
                        setSkillNombre('');
                      }}
                    >
                      Añadir skill
                    </Button>
                  </View>
                  <View style={{ gap: spacing.sm }}>
                    <Text style={styles.sectionTitle}>Idiomas</Text>
                    <View style={styles.chipsWrap}>
                      {idiomas.map((i, idx) => (
                        <Pressable
                          key={idx}
                          onPress={() => setIdiomas(idiomas.filter((_, j) => j !== idx))}
                        >
                          <Badge tono="gold">
                            {i.nombre} ({i.nivel}) ✕
                          </Badge>
                        </Pressable>
                      ))}
                    </View>
                    <Field
                      placeholder="Ej: Inglés"
                      value={idiomaNombre}
                      onChangeText={setIdiomaNombre}
                    />
                    <Select<NivelIdioma>
                      value={idiomaNivel}
                      onChange={setIdiomaNivel}
                      options={NIVELES_IDIOMA}
                      label="Nivel"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={() => {
                        if (!idiomaNombre.trim()) return;
                        setIdiomas([
                          ...idiomas,
                          { nombre: idiomaNombre.trim(), nivel: idiomaNivel },
                        ]);
                        setIdiomaNombre('');
                      }}
                    >
                      Añadir idioma
                    </Button>
                  </View>
                </View>
              ) : null}

              {paso === 'confirmar' ? (
                <View style={{ gap: spacing.md }}>
                  <View>
                    <Text style={styles.confirmLabel}>Datos personales</Text>
                    <Text style={styles.confirmTexto}>
                      {nombreCompleto} · {email}
                      {telefono ? ` · ${telefono}` : ''}
                      {ubicacion ? ` · ${ubicacion}` : ''}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.confirmLabel}>Experiencias</Text>
                    {experiencias
                      .filter((e) => e.empresa)
                      .map((e, i) => (
                        <Text key={i} style={styles.confirmItem}>
                          {e.puesto} — {e.empresa}
                        </Text>
                      ))}
                  </View>
                  <View>
                    <Text style={styles.confirmLabel}>Educación</Text>
                    {educacion
                      .filter((e) => e.institucion)
                      .map((e, i) => (
                        <Text key={i} style={styles.confirmItem}>
                          {e.titulo} — {e.institucion}
                        </Text>
                      ))}
                  </View>
                  {skills.length > 0 ? (
                    <View>
                      <Text style={styles.confirmLabel}>Skills</Text>
                      <View style={styles.chipsWrap}>
                        {skills.map((s, i) => (
                          <Badge key={i} tono="info">
                            {s.nombre}
                          </Badge>
                        ))}
                      </View>
                    </View>
                  ) : null}
                  {idiomas.length > 0 ? (
                    <View>
                      <Text style={styles.confirmLabel}>Idiomas</Text>
                      <View style={styles.chipsWrap}>
                        {idiomas.map((i, idx) => (
                          <Badge key={idx} tono="gold">
                            {i.nombre} · {i.nivel}
                          </Badge>
                        ))}
                      </View>
                    </View>
                  ) : null}
                </View>
              ) : null}

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </CardContent>
          </Card>

          <View style={styles.footer}>
            <Button
              variant="ghost"
              onPress={() => setPasoIdx(Math.max(0, pasoIdx - 1))}
              disabled={pasoIdx === 0}
            >
              ← Anterior
            </Button>
            {pasoIdx < PASOS.length - 1 ? (
              <Button onPress={() => setPasoIdx(pasoIdx + 1)} disabled={!puedeAvanzar()}>
                Siguiente →
              </Button>
            ) : (
              <Button variant="gold" onPress={() => void guardar()} loading={enviando}>
                Guardar perfil
              </Button>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  scroll: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  eyebrow: {
    color: colors.brand,
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  h1: { color: colors.ink, fontSize: 24, fontWeight: '600', marginTop: 4, letterSpacing: -0.5 },
  sub: { color: colors.inkSoft, fontSize: 14, marginTop: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBubbleActive: { backgroundColor: colors.gold },
  stepBubbleDone: { backgroundColor: colors.brand },
  stepBubbleText: { fontSize: 12, fontWeight: '700', color: colors.inkMuted },
  stepLine: { flex: 1, height: 1, backgroundColor: colors.surfaceStrong, marginHorizontal: 4 },
  uploadCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#7896AE55',
    backgroundColor: '#F2F5F8',
    borderRadius: 12,
    alignItems: 'center',
  },
  uploadTitulo: { color: colors.ink, fontWeight: '600', fontSize: 13 },
  uploadTexto: { color: colors.inkSoft, fontSize: 12, marginTop: 2 },
  okText: { color: '#047857', fontSize: 12 },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    padding: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
  subCard: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: 12,
    padding: 12,
    gap: spacing.sm,
  },
  rowGap: { flexDirection: 'row', gap: spacing.sm },
  removerLink: { color: colors.brand, fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontWeight: '600', color: colors.ink, fontSize: 14 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  confirmLabel: {
    color: colors.inkMuted,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  confirmTexto: { color: colors.ink, fontSize: 13, marginTop: 4 },
  confirmItem: { color: colors.ink, fontSize: 13, marginTop: 4 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
