import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { S3Service } from '../services/s3.service';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { TranscribeService } from '../services/transcribe.service';
import { SuccessResponse } from 'src/common/types/success-response';
import { S3LinkData } from '../types/S3LinkData';
import { SpeechToText } from '../dto/speech-to-text.dto';

@Controller('ai')
export class AiController {
  constructor(
    private readonly s3Service: S3Service,
    private readonly transcribeService: TranscribeService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('upload/speech')
  public async getUploadSpeechUrl(): Promise<SuccessResponse<S3LinkData>> {
    const s3LinkData = await this.s3Service.getUploadPresignedSpeechUrl();

    return {
      message: `S3 link data fetched successfully`,
      data: s3LinkData,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('speech-to-text')
  public async speechToText(
    @Body() dto: SpeechToText,
  ): Promise<SuccessResponse<{ transcript: string }[]>> {
    const text = await this.transcribeService.processAndGetText(dto.s3Uri);
    return {
      message: `Transcripts fetched successfully`,
      data: text,
    };
  }
}
