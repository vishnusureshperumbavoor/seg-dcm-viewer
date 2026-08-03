import cornerstoneWADOImageLoader from "cornerstone-wado-image-loader";
import { DicomWebInstance } from "../types/dicomweb";

export const DEFAULT_WADO_BASE = "/dicom-web";

const SOP_CLASS_UID_TAG = "00080016";
const SOP_INSTANCE_UID_TAG = "00080018";
const SERIES_INSTANCE_UID_TAG = "0020000E";
const INSTANCE_NUMBER_TAG = "00200013";
const NUMBER_OF_FRAMES_TAG = "00280008";

const getTagValue = (dataset: Record<string, any>, tag: string): string => {
  const element = dataset[tag];
  const value = element?.Value?.[0];
  if (!value) return "";

  if (element?.vr === "PN" || typeof value === "object") {
    const pn = value as {
      Alphabetic?: string;
      Ideographic?: string;
      Phonetic?: string;
    };
    return pn.Alphabetic || pn.Ideographic || pn.Phonetic || "";
  }

  return String(value);
};

const hasImagePixelModule = (dataset: Record<string, any>): boolean => {
  const samplesPerPixel = dataset["00280002"]?.Value?.[0];
  const rows = dataset["00280010"]?.Value?.[0];
  const columns = dataset["00280011"]?.Value?.[0];
  const bitsAllocated = dataset["00280100"]?.Value?.[0];

  return (
    samplesPerPixel !== undefined &&
    rows !== undefined &&
    columns !== undefined &&
    bitsAllocated !== undefined
  );
};

const isImageStorageSopClass = (sopClassUid: string): boolean => {
  return sopClassUid.startsWith("1.2.840.10008.5.1.4.1.1.");
};

const getInstanceNumber = (dataset: Record<string, any>): number => {
  const rawValue = dataset[INSTANCE_NUMBER_TAG]?.Value?.[0];
  if (rawValue === undefined || rawValue === null) {
    return Number.MAX_SAFE_INTEGER;
  }

  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) ? parsedValue : Number.MAX_SAFE_INTEGER;
};

const getNumberOfFrames = (dataset: Record<string, any>): number => {
  const rawValue = dataset[NUMBER_OF_FRAMES_TAG]?.Value?.[0];
  if (rawValue === undefined || rawValue === null) {
    return 1;
  }

  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : 1;
};

const buildImageId = (
  baseUrl: string,
  studyInstanceUid: string,
  seriesInstanceUid: string,
  sopInstanceUid: string
): string => {
  const instancePath = `${baseUrl}/studies/${studyInstanceUid}/series/${seriesInstanceUid}/instances/${sopInstanceUid}`;
  return `wadors:${instancePath}/frames/1`;
};

const registerWadorsMetadata = (imageId: string, metadata: Record<string, any>) => {
  cornerstoneWADOImageLoader.wadors.metaDataManager.add(imageId, metadata);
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
      const seriesInstanceUid = getTagValue(instance, SERIES_INSTANCE_UID_TAG);
      const sopInstanceUid = getTagValue(instance, SOP_INSTANCE_UID_TAG);
      const sopClassUid = getTagValue(instance, SOP_CLASS_UID_TAG);
      const numberOfFrames = getNumberOfFrames(instance);

      if (
        !seriesInstanceUid ||
        !sopInstanceUid ||
        !sopClassUid ||
        !isImageStorageSopClass(sopClassUid) ||
        !hasImagePixelModule(instance)
      ) {
        return null;
      }

      const imageId = buildImageId(
        baseUrl,
        studyInstanceUid,
        seriesInstanceUid,
        sopInstanceUid
      );

      registerWadorsMetadata(imageId, instance);

      const seriesDescription = getTagValue(instance, "0008103E");
      const modality = getTagValue(instance, "00080060");
      const seriesNumber = getTagValue(instance, "00200011");
      const patientName = getTagValue(instance, "00100010");
      const patientId = getTagValue(instance, "00100020");
      const patientBirthDate = getTagValue(instance, "00100030");
      const patientSex = getTagValue(instance, "00100040");

      return {
        studyInstanceUid,
        seriesInstanceUid,
        sopInstanceUid,
        sopClassUid,
        numberOfFrames,
        instanceNumber: getInstanceNumber(instance),
        imageId,
        seriesDescription,
        modality,
        seriesNumber,
        patientName,
        patientId,
        patientBirthDate,
        patientSex,
      } as DicomWebInstance;
    })
    .filter((instance): instance is DicomWebInstance => instance !== null)
    .sort((a, b) => a.instanceNumber - b.instanceNumber);
};
