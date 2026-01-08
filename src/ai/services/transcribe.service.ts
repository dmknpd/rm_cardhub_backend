import { Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  TranscribeClient,
  StartTranscriptionJobCommand,
  GetTranscriptionJobCommand,
} from '@aws-sdk/client-transcribe';
import { ConfigService } from '@nestjs/config';
import { S3Service } from './s3.service';
import { TranscribeJob } from '../types/TranscribeJob';

@Injectable()
export class TranscribeService {
  constructor(
    private transcribeClient: TranscribeClient,
    private s3Service: S3Service,
    private configService: ConfigService,
  ) {
    this.transcribeClient = new TranscribeClient({
      region: this.configService.getOrThrow<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>(
          'AWS_SECRET_ACCESS_KEY',
        ),
      },
    });
  }

  public async processAndGetText(s3Uri: string) {
    const jobName = `job-${Date.now() + Math.random()}`;
    const key = `transcribe/${jobName}`;

    const jobCreationResponse = await this.startTranscription(
      jobName,
      s3Uri,
      key,
    );

    await this.waitWhileJobCompletes(
      jobCreationResponse.TranscriptionJob?.TranscriptionJobName || '',
    );

    const transcriptionResult = await this.s3Service.getObject(key);

    const jobResult = JSON.parse(
      (await transcriptionResult.Body?.transformToString()) ?? '{}',
    ) as TranscribeJob;

    await this.s3Service.deleteObject(key);

    return jobResult.results?.transcripts ?? [];
  }

  private async waitWhileJobCompletes(jobName: string) {
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      const jobStatus = await this.getJobStatus(jobName);
      if (jobStatus === 'COMPLETED') {
        return jobStatus;
      }

      if (jobStatus === 'FAILED') {
        throw new InternalServerErrorException('AWS Transcribe failed');
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
      ++attempts;
    }

    throw new InternalServerErrorException('Transcription timeout');
  }

  private async startTranscription(
    jobName: string,
    s3Uri: string,
    key: string,
  ) {
    const command = new StartTranscriptionJobCommand({
      TranscriptionJobName: jobName,
      LanguageCode: 'en-US',
      Media: { MediaFileUri: s3Uri },
      OutputBucketName:
        this.configService.getOrThrow<string>('AWS_BUCKET_NAME'),
      OutputKey: key,
    });

    return await this.transcribeClient.send(command);
  }

  private async getJobStatus(jobName: string) {
    const command = new GetTranscriptionJobCommand({
      TranscriptionJobName: jobName,
    });

    const response = await this.transcribeClient.send(command);
    return response.TranscriptionJob?.TranscriptionJobStatus;
  }
}
