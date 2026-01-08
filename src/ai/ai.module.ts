import { Module } from '@nestjs/common';
import { TranscribeService } from './services/transcribe.service';
import { S3Service } from './services/s3.service';
import { AiController } from './controllers/ai.controller';

@Module({
  controllers: [AiController],
  providers: [TranscribeService, S3Service],
})
export class AiModule {}
