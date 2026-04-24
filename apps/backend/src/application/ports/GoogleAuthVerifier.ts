export interface DatosUsuarioGoogle {
  email: string;
  nombre: string;
  googleSub: string;
}

export interface GoogleAuthVerifier {
  verificarIdToken(idToken: string): Promise<DatosUsuarioGoogle>;
}
