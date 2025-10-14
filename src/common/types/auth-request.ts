import { Request } from 'express';
import { DecodedTokenData } from 'src/user/auth/types/jwt';

export interface AuthRequest extends Request {
  user: DecodedTokenData;
}
