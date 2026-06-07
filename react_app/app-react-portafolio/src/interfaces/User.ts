export interface User {
  id: string;
  email: string;
}

export interface AuthContextType {
  user: User | null; // el usuario autenticado (o null si no hay usuario)
  accessToken: string | null; // el JWT token (o null)
  login: (email: string, password: string) => Promise<void>; // función que recibe email y password, devuelve una promesa
  register: (email: string, username: string, password: string, passwordConfirm: string) => Promise<void>; //  función para registrarse
  logout: () => void; // función para cerrar sesión
  refreshAccessToken: () => Promise<boolean>; // funcion para refrescar el token de acceso del usuario
  isAuthenticated: boolean; //  boolean que dice si hay usuario
  loading: boolean; // estado de carga de pagina a la espera del token antes que redirija de forma segura al login
}