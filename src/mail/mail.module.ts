import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './services/mail.service';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.getOrThrow<string>('MAILER_HOST'),
          port: configService.getOrThrow<number>('MAILER_PORT'),
          ignoreTLS: true,
          secure: false,
          pool: true,
        },
        defaults: {
          from: '"No Reply" <noreply@rmcardhub.com>',
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
