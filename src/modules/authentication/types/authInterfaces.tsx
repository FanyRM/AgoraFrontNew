export interface LoginResponse {
  identityToken: string;
  expiresIn: number;
  loggedIn: boolean;
}

export function NewLoginResponse(): LoginResponse {
  return {
    identityToken: "",
    expiresIn: 0,
    loggedIn: false,
  };
}

export interface JwtPayloadUser {
  fullname: string;
  email: string;
  groups: string[];
}
