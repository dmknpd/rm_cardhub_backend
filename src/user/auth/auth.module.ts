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
import { MailModule } from 'src/mail/mail.module';
import { UserEmailTokenRepository } from './repositories/user-email-token.repository';
import { UserEmailTokenService } from './services/user-email-token.service';
import { UserEmailToken } from 'src/database/entities/users/user_email_token.entity';

@Module({
  imports: [
    UserModule,
    MailModule,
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
    TypeOrmModule.forFeature([UserRefreshToken, UserEmailToken]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    TokenRepository,
    UserEmailTokenService,
    UserEmailTokenRepository,
    JwtStrategy,
    WsAuthService,
    WsJwtGuard,
    GoogleStrategy,
  ],
  exports: [WsJwtGuard, WsAuthService],
})
export class AuthModule {}
