import { OpenAI } from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { CalculadorMatch } from '../domain/services/CalculadorMatch.js';
import { ExtractorKeywords } from '../domain/services/ExtractorKeywords.js';
import { ValidadorIntegridadCV } from '../domain/services/ValidadorIntegridadCV.js';
import { AnalizarMatch, type Logger } from '../application/use-cases/AnalizarMatch.js';
import { AutenticarConGoogle } from '../application/use-cases/AutenticarConGoogle.js';
import { AutenticarUsuario } from '../application/use-cases/AutenticarUsuario.js';
import { ConsultarLimiteUso } from '../application/use-cases/ConsultarLimiteUso.js';
import { CrearOferta } from '../application/use-cases/CrearOferta.js';
import { DescargarCurriculumPDF } from '../application/use-cases/DescargarCurriculumPDF.js';
import { GenerarCurriculumOptimizado } from '../application/use-cases/GenerarCurriculumOptimizado.js';
import { GuardarPerfil } from '../application/use-cases/GuardarPerfil.js';
import { ImportarCVDesdeArchivo } from '../application/use-cases/ImportarCVDesdeArchivo.js';
import { ListarHistorialCurriculums } from '../application/use-cases/ListarHistorialCurriculums.js';
import { ListarOfertas } from '../application/use-cases/ListarOfertas.js';
import { ObtenerCurriculumOptimizado } from '../application/use-cases/ObtenerCurriculumOptimizado.js';
import { ObtenerPerfil } from '../application/use-cases/ObtenerPerfil.js';
import { ObtenerUsuarioActual } from '../application/use-cases/ObtenerUsuarioActual.js';
import { RegistrarUsuario } from '../application/use-cases/RegistrarUsuario.js';
import { GeminiProvider } from '../infrastructure/ai/gemini/GeminiProvider.js';
import { GeminiCVTextExtractor } from '../infrastructure/ai/gemini/GeminiCVTextExtractor.js';
import { GeminiAnalizadorMatch } from '../infrastructure/ai/gemini/GeminiAnalizadorMatch.js';
import { GeminiAsesorMatch } from '../infrastructure/ai/gemini/GeminiAsesorMatch.js';
import { OpenAIProvider } from '../infrastructure/ai/openai/OpenAIProvider.js';
import { OpenAICVTextExtractor } from '../infrastructure/ai/openai/OpenAICVTextExtractor.js';
import { OpenAIAnalizadorMatch } from '../infrastructure/ai/openai/OpenAIAnalizadorMatch.js';
import { OpenAIAsesorMatch } from '../infrastructure/ai/openai/OpenAIAsesorMatch.js';
import { AICVParser } from '../infrastructure/parsers/AICVParser.js';
import { CVParserFacade } from '../infrastructure/parsers/CVParserFacade.js';
import { DOCXCVParser } from '../infrastructure/parsers/DOCXCVParser.js';
import { PDFCVParser } from '../infrastructure/parsers/PDFCVParser.js';
import { PuppeteerPDFGenerator } from '../infrastructure/pdf-generation/PuppeteerPDFGenerator.js';
import {
  MongoClient,
  MongoCurriculumOptimizadoRepository,
  MongoCurriculumRepository,
  MongoOfertaTrabajoRepository,
  MongoRegistroAnalisisMatchRepository,
  MongoUsuarioRepository,
} from '../infrastructure/persistence/mongodb/index.js';
import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher.js';
import { GoogleAuthLibraryVerifier } from '../infrastructure/security/GoogleAuthLibraryVerifier.js';
import { JWTTokenGenerator } from '../infrastructure/security/JWTTokenGenerator.js';
import { SHA256HashCalculator } from '../infrastructure/security/SHA256HashCalculator.js';
import type { AIProvider } from '../application/ports/AIProvider.js';
import type { GoogleAuthVerifier } from '../application/ports/GoogleAuthVerifier.js';
import type { CVParser } from '../application/ports/CVParser.js';
import type { CVTextExtractor } from '../application/ports/CVTextExtractor.js';
import type { AnalizadorMatchIA } from '../application/ports/AnalizadorMatchIA.js';
import type { AsesorMatchIA } from '../application/ports/AsesorMatchIA.js';
import type { HashCalculator } from '../application/ports/HashCalculator.js';
import type { RegistroAnalisisMatchRepository } from '../application/ports/RegistroAnalisisMatchRepository.js';
import type { CurriculumOptimizadoRepository } from '../application/ports/CurriculumOptimizadoRepository.js';
import type { CurriculumRepository } from '../application/ports/CurriculumRepository.js';
import type { OfertaTrabajoRepository } from '../application/ports/OfertaTrabajoRepository.js';
import type { PDFGenerator } from '../application/ports/PDFGenerator.js';
import type { PasswordHasher } from '../application/ports/PasswordHasher.js';
import type { TokenGenerator } from '../application/ports/TokenGenerator.js';
import type { UsuarioRepository } from '../application/ports/UsuarioRepository.js';
import type { Env } from './config/env.js';

export interface ContainerDeps {
  usuarios: UsuarioRepository;
  curriculums: CurriculumRepository;
  ofertas: OfertaTrabajoRepository;
  optimizados: CurriculumOptimizadoRepository;
  hasher: PasswordHasher;
  tokens: TokenGenerator;
  parser: CVParser;
  ai: AIProvider;
  analizadorMatchIA?: AnalizadorMatchIA;
  asesorMatchIA?: AsesorMatchIA;
  registrosAnalisisMatch?: RegistroAnalisisMatchRepository;
  hashCalculator?: HashCalculator;
  pdf: PDFGenerator;
  google?: GoogleAuthVerifier;
  logger?: Logger;
  limiteOptimizacionesMensualesPorDefecto?: number;
}

export interface Container {
  registrarUsuario: RegistrarUsuario;
  autenticarUsuario: AutenticarUsuario;
  autenticarConGoogle: AutenticarConGoogle | null;
  obtenerUsuarioActual: ObtenerUsuarioActual;
  obtenerPerfil: ObtenerPerfil;
  guardarPerfil: GuardarPerfil;
  importarCVDesdeArchivo: ImportarCVDesdeArchivo;
  crearOferta: CrearOferta;
  listarOfertas: ListarOfertas;
  analizarMatch: AnalizarMatch;
  generarCurriculumOptimizado: GenerarCurriculumOptimizado;
  listarHistorial: ListarHistorialCurriculums;
  obtenerCurriculumOptimizado: ObtenerCurriculumOptimizado;
  descargarCurriculumPDF: DescargarCurriculumPDF;
  consultarLimiteUso: ConsultarLimiteUso;
  tokens: TokenGenerator;
  usuarios: UsuarioRepository;
}

export interface ContainerProductivo extends Container {
  cerrar(): Promise<void>;
}

export function crearContainer(deps: ContainerDeps): Container {
  const extractor = new ExtractorKeywords();
  const calculador = new CalculadorMatch(extractor);
  const validador = new ValidadorIntegridadCV();

  return {
    tokens: deps.tokens,
    usuarios: deps.usuarios,
    registrarUsuario: new RegistrarUsuario(
      deps.usuarios,
      deps.hasher,
      deps.limiteOptimizacionesMensualesPorDefecto,
    ),
    autenticarUsuario: new AutenticarUsuario(deps.usuarios, deps.hasher, deps.tokens),
    autenticarConGoogle: deps.google
      ? new AutenticarConGoogle(deps.usuarios, deps.google, deps.tokens)
      : null,
    obtenerUsuarioActual: new ObtenerUsuarioActual(deps.usuarios),
    obtenerPerfil: new ObtenerPerfil(deps.curriculums),
    guardarPerfil: new GuardarPerfil(deps.usuarios, deps.curriculums),
    importarCVDesdeArchivo: new ImportarCVDesdeArchivo(deps.parser),
    crearOferta: new CrearOferta(deps.usuarios, deps.ofertas, extractor),
    listarOfertas: new ListarOfertas(deps.ofertas),
    analizarMatch: new AnalizarMatch({
      curriculums: deps.curriculums,
      ofertas: deps.ofertas,
      calculador,
      ...(deps.analizadorMatchIA && { analizadorIA: deps.analizadorMatchIA }),
      ...(deps.asesorMatchIA && { asesorIA: deps.asesorMatchIA }),
      ...(deps.registrosAnalisisMatch && { registros: deps.registrosAnalisisMatch }),
      ...(deps.hashCalculator && { hasher: deps.hashCalculator }),
      ...(deps.logger && { logger: deps.logger }),
    }),
    generarCurriculumOptimizado: new GenerarCurriculumOptimizado({
      usuarios: deps.usuarios,
      curriculums: deps.curriculums,
      ofertas: deps.ofertas,
      optimizados: deps.optimizados,
      ai: deps.ai,
      calculador,
      validador,
      ...(deps.analizadorMatchIA && { analizadorIA: deps.analizadorMatchIA }),
      ...(deps.asesorMatchIA && { asesorIA: deps.asesorMatchIA }),
    }),
    listarHistorial: new ListarHistorialCurriculums(deps.optimizados, deps.ofertas),
    obtenerCurriculumOptimizado: new ObtenerCurriculumOptimizado(deps.optimizados),
    descargarCurriculumPDF: new DescargarCurriculumPDF(deps.optimizados, deps.pdf),
    consultarLimiteUso: new ConsultarLimiteUso(deps.usuarios),
  };
}

export async function crearContainerProductivo(env: Env): Promise<ContainerProductivo> {
  const mongo = new MongoClient(env.MONGODB_URI, env.MONGODB_DB_NAME);
  const db = await mongo.conectar();
  await Promise.all([
    MongoUsuarioRepository.asegurarIndices(db),
    MongoCurriculumRepository.asegurarIndices(db),
    MongoOfertaTrabajoRepository.asegurarIndices(db),
    MongoCurriculumOptimizadoRepository.asegurarIndices(db),
    MongoRegistroAnalisisMatchRepository.asegurarIndices(db),
  ]);

  const ai = construirAIProvider(env);
  const extractorCV = construirCVTextExtractor(env);
  const analizadorMatchIA = construirAnalizadorMatchIA(env);
  const asesorMatchIA = construirAsesorMatchIA(env);
  const heuristico = new CVParserFacade([new PDFCVParser(), new DOCXCVParser()]);
  const parser: CVParser = extractorCV
    ? new AICVParser({ extractor: extractorCV, fallback: heuristico })
    : heuristico;
  const pdf = new PuppeteerPDFGenerator();
  const google = env.GOOGLE_CLIENT_ID
    ? new GoogleAuthLibraryVerifier(env.GOOGLE_CLIENT_ID)
    : undefined;

  const loggerConsola: Logger = {
    warn(mensaje, meta) {
      console.warn(JSON.stringify({ level: 'warn', mensaje, ...(meta ?? {}) }));
    },
  };

  const base = crearContainer({
    usuarios: new MongoUsuarioRepository(db),
    curriculums: new MongoCurriculumRepository(db),
    ofertas: new MongoOfertaTrabajoRepository(db),
    optimizados: new MongoCurriculumOptimizadoRepository(db),
    hasher: new BcryptPasswordHasher(),
    tokens: new JWTTokenGenerator({ secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN }),
    parser,
    ai,
    ...(analizadorMatchIA && { analizadorMatchIA }),
    ...(asesorMatchIA && { asesorMatchIA }),
    registrosAnalisisMatch: new MongoRegistroAnalisisMatchRepository(db),
    hashCalculator: new SHA256HashCalculator(),
    pdf,
    ...(google && { google }),
    logger: loggerConsola,
    limiteOptimizacionesMensualesPorDefecto: env.OPTIMIZACIONES_MENSUALES_FREE,
  });

  return {
    ...base,
    async cerrar() {
      await pdf.cerrar();
      await mongo.cerrar();
    },
  };
}

function construirAIProvider(env: Env): AIProvider {
  if (env.AI_PROVIDER === 'gemini') {
    if (!env.GEMINI_API_KEY) {
      throw new Error('AI_PROVIDER=gemini requiere GEMINI_API_KEY.');
    }
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    return new GeminiProvider(genAI.getGenerativeModel({ model: env.GEMINI_MODEL }));
  }
  if (!env.OPENAI_API_KEY) {
    throw new Error('AI_PROVIDER=openai requiere OPENAI_API_KEY.');
  }
  const cliente = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return new OpenAIProvider(cliente, env.OPENAI_MODEL);
}

function construirCVTextExtractor(env: Env): CVTextExtractor | null {
  if (env.AI_PROVIDER === 'gemini') {
    if (!env.GEMINI_API_KEY) return null;
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    return new GeminiCVTextExtractor(genAI.getGenerativeModel({ model: env.GEMINI_MODEL }));
  }
  if (!env.OPENAI_API_KEY) return null;
  const cliente = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return new OpenAICVTextExtractor(cliente, env.OPENAI_MODEL);
}

function construirAnalizadorMatchIA(env: Env): AnalizadorMatchIA | null {
  if (env.AI_PROVIDER === 'gemini') {
    if (!env.GEMINI_API_KEY) return null;
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    return new GeminiAnalizadorMatch(genAI.getGenerativeModel({ model: env.GEMINI_MODEL }));
  }
  if (!env.OPENAI_API_KEY) return null;
  const cliente = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return new OpenAIAnalizadorMatch(cliente, env.OPENAI_MODEL);
}

function construirAsesorMatchIA(env: Env): AsesorMatchIA | null {
  if (env.AI_PROVIDER === 'gemini') {
    if (!env.GEMINI_API_KEY) return null;
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    return new GeminiAsesorMatch(genAI.getGenerativeModel({ model: env.GEMINI_MODEL }));
  }
  if (!env.OPENAI_API_KEY) return null;
  const cliente = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return new OpenAIAsesorMatch(cliente, env.OPENAI_MODEL);
}
