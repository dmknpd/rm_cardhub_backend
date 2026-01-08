export type TranscribeJob = {
  jobName: string;
  jobStatus: string;
  results: {
    transcripts: { transcript: string }[];
  };
};
