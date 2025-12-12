import type { Socket } from 'socket.io';

interface AuthPayload {
  token?: string;
}

export interface MySocket extends Socket {
  handshake: Socket['handshake'] & {
    auth: AuthPayload;
  };
}
