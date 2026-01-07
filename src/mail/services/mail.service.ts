import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { User } from 'src/database/entities/users/user.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  constructor(
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {}

  public async sendVerificationEmail(user: User, token: string) {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const url = `${frontendUrl}/confirm?token=${token}`;

    const subject = 'Confirm Registration';
    const content = `Please confirm your email address by clicking <a href="${url}">this link</a>.`;

    await this.sendMail(user.email, subject, content);
  }

  private async sendMail(email: string, subject: string, content: string) {
    await this.mailerService.sendMail({
      to: email,
      subject,
      html: content,
    });
  }
}
