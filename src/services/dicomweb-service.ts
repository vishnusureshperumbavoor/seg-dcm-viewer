import { DicomWebInstance } from "../types/dicomweb";

export const DEFAULT_WADO_BASE =
  "/dicom-web";

const getTagValue = (dataset: Record<string, any>, tag: string): string => {
  const value = dataset[tag]?.Value?.[0];
  return value ? String(value) : "";
};

const getInstanceNumber = (dataset: Record<string, any>): number => {
  const rawValue = dataset["00200013"]?.Value?.[0];
  if (rawValue === undefined || rawValue === null) {
    return Number.MAX_SAFE_INTEGER;
  }

  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) ? parsedValue : Number.MAX_SAFE_INTEGER;
};

export const fetchStudyInstances = async (
  wadoBaseUrl: string,
  studyInstanceUid: string
): Promise<DicomWebInstance[]> => {
  const baseUrl = wadoBaseUrl.trim().replace(/\/+$/, "");
  const url = `${baseUrl}/studies/${studyInstanceUid}/metadata`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/dicom+json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to load study metadata: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as Record<string, any>[];

  return data
    .map((instance) => {
      const seriesInstanceUid = getTagValue(instance, "0020000E");
      const sopInstanceUid = getTagValue(instance, "00080018");

      if (!seriesInstanceUid || !sopInstanceUid) {
        return null;
      }

      return {
        studyInstanceUid,
        seriesInstanceUid,
        sopInstanceUid,
        instanceNumber: getInstanceNumber(instance),
        imageId: `wadors:${baseUrl}/studies/${studyInstanceUid}/series/${seriesInstanceUid}/instances/${sopInstanceUid}/frames/1`,
      } as DicomWebInstance;
    })
    .filter((instance): instance is DicomWebInstance => instance !== null)
    .sort((a, b) => a.instanceNumber - b.instanceNumber);
};
