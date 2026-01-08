import { Injectable } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { S3LinkData } from '../types/S3LinkData';

@Injectable()
export class S3Service {
  constructor(
    private s3Client: S3Client,
    private configService: ConfigService,
    private bucketName: string,
  ) {
    this.s3Client = new S3Client({
      region: this.configService.getOrThrow<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>(
          'AWS_SECRET_ACCESS_KEY',
        ),
      },
    });

    this.bucketName = this.configService.getOrThrow<string>('AWS_BUCKET_NAME');
  }

  public async getUploadPresignedSpeechUrl(): Promise<S3LinkData> {
    const key = `speech/${Date.now()}-${Math.random()}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ContentType: 'audio/wav',
    });

    const signedUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: 300, // 5m
    });

    return {
      uploadUrl: signedUrl,
      s3Uri: `s3://${this.bucketName}/${key}`,
    };
  }

  public async getObject(key: string) {
    return await this.s3Client.send(
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      }),
    );
  }

  public async deleteObject(key: string) {
    return await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      }),
    );
  }
}
