import { OpenAI } from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { CalculadorMatch } from '../domain/services/CalculadorMatch.js';
import { ExtractorKeywords } from '../domain/services/ExtractorKeywords.js';
import { ValidadorIntegridadCV } from '../domain/services/ValidadorIntegridadCV.js';
import { AnalizarMatch } from '../application/use-cases/AnalizarMatch.js';
import { AutenticarConGoogle } from '../application/use-cases/AutenticarConGoogle.js';
import { AutenticarUsuario } from '../application/use-cases/AutenticarUsuario.js';
import { ConsultarLimiteUso } from '../application/use-cases/ConsultarLimiteUso.js';
import { CrearCurriculumManual } from '../application/use-cases/CrearCurriculumManual.js';
import { CrearOferta } from '../application/use-cases/CrearOferta.js';
import { DescargarCurriculumPDF } from '../application/use-cases/DescargarCurriculumPDF.js';
import { EliminarCurriculum } from '../application/use-cases/EliminarCurriculum.js';
import { GenerarCurriculumOptimizado } from '../application/use-cases/GenerarCurriculumOptimizado.js';
import { ListarCurriculums } from '../application/use-cases/ListarCurriculums.js';
import { ListarHistorialCurriculums } from '../application/use-cases/ListarHistorialCurriculums.js';
import { ListarOfertas } from '../application/use-cases/ListarOfertas.js';
import { ObtenerCurriculum } from '../application/use-cases/ObtenerCurriculum.js';
import { ObtenerCurriculumOptimizado } from '../application/use-cases/ObtenerCurriculumOptimizado.js';
import { ObtenerUsuarioActual } from '../application/use-cases/ObtenerUsuarioActual.js';
import { RegistrarUsuario } from '../application/use-cases/RegistrarUsuario.js';
import { SubirCurriculum } from '../application/use-cases/SubirCurriculum.js';
import { GeminiProvider } from '../infrastructure/ai/gemini/GeminiProvider.js';
import { OpenAIProvider } from '../infrastructure/ai/openai/OpenAIProvider.js';
import { CVParserFacade } from '../infrastructure/parsers/CVParserFacade.js';
import { DOCXCVParser } from '../infrastructure/parsers/DOCXCVParser.js';
import { PDFCVParser } from '../infrastructure/parsers/PDFCVParser.js';
import { PuppeteerPDFGenerator } from '../infrastructure/pdf-generation/PuppeteerPDFGenerator.js';
import {
  MongoClient,
  MongoCurriculumOptimizadoRepository,
  MongoCurriculumRepository,
  MongoOfertaTrabajoRepository,
  MongoUsuarioRepository,
} from '../infrastructure/persistence/mongodb/index.js';
import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher.js';
import { GoogleAuthLibraryVerifier } from '../infrastructure/security/GoogleAuthLibraryVerifier.js';
import { JWTTokenGenerator } from '../infrastructure/security/JWTTokenGenerator.js';
import type { AIProvider } from '../application/ports/AIProvider.js';
import type { GoogleAuthVerifier } from '../application/ports/GoogleAuthVerifier.js';
import type { CVParser } from '../application/ports/CVParser.js';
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
  pdf: PDFGenerator;
  google?: GoogleAuthVerifier;
}

export interface Container {
  registrarUsuario: RegistrarUsuario;
  autenticarUsuario: AutenticarUsuario;
  autenticarConGoogle: AutenticarConGoogle | null;
  obtenerUsuarioActual: ObtenerUsuarioActual;
  subirCurriculum: SubirCurriculum;
  crearCurriculumManual: CrearCurriculumManual;
  listarCurriculums: ListarCurriculums;
  obtenerCurriculum: ObtenerCurriculum;
  eliminarCurriculum: EliminarCurriculum;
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
    registrarUsuario: new RegistrarUsuario(deps.usuarios, deps.hasher),
    autenticarUsuario: new AutenticarUsuario(deps.usuarios, deps.hasher, deps.tokens),
    autenticarConGoogle: deps.google
      ? new AutenticarConGoogle(deps.usuarios, deps.google, deps.tokens)
      : null,
    obtenerUsuarioActual: new ObtenerUsuarioActual(deps.usuarios),
    subirCurriculum: new SubirCurriculum(deps.usuarios, deps.curriculums, deps.parser),
    crearCurriculumManual: new CrearCurriculumManual(deps.usuarios, deps.curriculums),
    listarCurriculums: new ListarCurriculums(deps.curriculums),
    obtenerCurriculum: new ObtenerCurriculum(deps.curriculums),
    eliminarCurriculum: new EliminarCurriculum(deps.curriculums),
    crearOferta: new CrearOferta(deps.usuarios, deps.ofertas, extractor),
    listarOfertas: new ListarOfertas(deps.ofertas),
    analizarMatch: new AnalizarMatch(deps.curriculums, deps.ofertas, calculador),
    generarCurriculumOptimizado: new GenerarCurriculumOptimizado(
      deps.usuarios,
      deps.curriculums,
      deps.ofertas,
      deps.optimizados,
      deps.ai,
      calculador,
      validador,
    ),
    listarHistorial: new ListarHistorialCurriculums(deps.optimizados),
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
  ]);

  const ai = construirAIProvider(env);
  const pdf = new PuppeteerPDFGenerator();
  const google = env.GOOGLE_CLIENT_ID
    ? new GoogleAuthLibraryVerifier(env.GOOGLE_CLIENT_ID)
    : undefined;

  const base = crearContainer({
    usuarios: new MongoUsuarioRepository(db),
    curriculums: new MongoCurriculumRepository(db),
    ofertas: new MongoOfertaTrabajoRepository(db),
    optimizados: new MongoCurriculumOptimizadoRepository(db),
    hasher: new BcryptPasswordHasher(),
    tokens: new JWTTokenGenerator({ secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN }),
    parser: new CVParserFacade([new PDFCVParser(), new DOCXCVParser()]),
    ai,
    pdf,
    ...(google && { google }),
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
    return new GeminiProvider(genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }));
  }
  if (!env.OPENAI_API_KEY) {
    throw new Error('AI_PROVIDER=openai requiere OPENAI_API_KEY.');
  }
  const cliente = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  return new OpenAIProvider(cliente, env.OPENAI_MODEL);
}
