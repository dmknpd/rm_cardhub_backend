import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { User } from 'src/database/entities/users/user.entity';
import { UserEmailTokenService } from './user-email-token.service';

@Injectable()
export class MailService {
  constructor(
    private mailerService: MailerService,
    private userEmailTokenService: UserEmailTokenService,
  ) {}

  public async sendVerificationEmail(user: User) {
    const { token } = await this.userEmailTokenService.createToken(user.id);

    const url = `http://localhost:3000/auth/confirm?token=${token}`;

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
