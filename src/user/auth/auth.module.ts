import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { UserRefreshToken } from 'src/database/entities/users/user_refresh_token.entity';
import { JwtStrategy } from '../../common/strategies/jwt.strategy';
import { TokenService } from './services/token.service';
import { TokenRepository } from './repositories/token.repository';
import { UserModule } from '../user.module';
import { WsAuthService } from './services/ws-auth.service';
import { WsJwtGuard } from './guards/ws-auth.guard';
import { GoogleStrategy } from './strategies/google.strategy';

@Module({
  imports: [
    UserModule,
    PassportModule,
    JwtModule.registerAsync({
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: config.getOrThrow<string>('JWT_ACCESS_EXPIRATION'),
        },
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([UserRefreshToken]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    TokenRepository,
    JwtStrategy,
    WsAuthService,
    WsJwtGuard,
    GoogleStrategy,
  ],
  exports: [WsJwtGuard, WsAuthService],
})
export class AuthModule {}
