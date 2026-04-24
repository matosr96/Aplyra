export interface RegisterRequest {
  email: string;
  nombre: string;
  password: string;
}

export interface RegisterResponse {
  usuarioId: string;
  email: string;
  nombre: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UsuarioPublico {
  id: string;
  email: string;
  nombre: string;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioPublico;
}
