export interface AccessPayload {
  sub: number;
  username: string;
  rol: string;
}

export interface RefreshPayload extends AccessPayload {
  typ: 'refresh';
  jti: string;
}
