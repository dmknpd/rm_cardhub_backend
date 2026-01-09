import { IsNotEmpty } from 'class-validator';

export class SpeechToText {
  @IsNotEmpty({ message: 's3Uri is required' })
  s3Uri: string;
}
