import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { S3Service } from '../services/s3.service';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { TranscribeService } from '../services/transcribe.service';

@Controller('ai')
export class AiController {
  constructor(
    private readonly s3Service: S3Service,
    private readonly transcribeService: TranscribeService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('upload-voice')
  async getUploadVoiceUrl() {
    return await this.s3Service.getUploadPresignedVoiceUrl();
  }

  @Post('speech-to-text')
  async processVoice(@Body() body: { s3Uri: string }) {
    const text = await this.transcribeService.processAndGetText(body.s3Uri);
    return { transcript: text };
  }
}
