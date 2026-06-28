export type DicomWebInstance = {
  studyInstanceUid: string;
  seriesInstanceUid: string;
  sopInstanceUid: string;
  sopClassUid: string;
  instanceNumber: number;
  numberOfFrames: number;
  imageId: string;
  seriesDescription?: string;
  modality?: string;
  seriesNumber?: string;
};
