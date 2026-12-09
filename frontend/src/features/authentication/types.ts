export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  organizationId: string;
  organizationName: string;
  roles: string[];
  permissions: string[];
}

export interface AuthSession {
  user: AuthenticatedUser;
  expiresAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  organizationName: string;
  organizationSubdomain?: string;
}

export interface LoginResponse {
  user: AuthenticatedUser;
  expiresAt: string;
}

export interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  isSubmitting: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}
