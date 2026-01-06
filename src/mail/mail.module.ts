import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './services/mail.service';
import { UserEmailTokenService } from './services/user-email-token.service';

@Module({
  imports: [
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          host: 'mailhog',
          port: 1025,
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
  providers: [MailService, UserEmailTokenService],
  exports: [MailService],
})
export class MailModule {}
