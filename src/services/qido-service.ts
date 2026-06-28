import { QidoStudy, WorklistQuery } from "../types/worklist";

export const DEFAULT_QIDO_BASE =
  "https://proxy.imaging.datacommons.cancer.gov/current/viewer-only-no-downloads-see-tinyurl-dot-com-slash-3j3d9jyp/dicomWeb";

export const getDicomValue = (study: QidoStudy, tag: string): string => {
  const value = study[tag]?.Value?.[0];
  if (value === undefined || value === null || value === "") {
    return "-";
  }
  return String(value);
};

export const fetchStudies = async (
  qidoBaseUrl: string,
  query: WorklistQuery
): Promise<QidoStudy[]> => {
  const baseUrl = qidoBaseUrl.trim().replace(/\/+$/, "");
  const params = new URLSearchParams();

  if (query.patientName.trim()) {
    params.set("PatientName", query.patientName.trim());
  }

  if (query.patientId.trim()) {
    params.set("PatientID", query.patientId.trim());
  }

  if (query.limit.trim()) {
    params.set("limit", query.limit.trim());
  }

  const queryString = params.toString();
  const qidoUrl = `${baseUrl}/studies${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(qidoUrl, {
    headers: {
      Accept: "application/dicom+json",
    },
  });

  if (!response.ok) {
    throw new Error(`QIDO request failed: ${response.status} ${response.statusText}`);
  }

  const data: QidoStudy[] = await response.json();
  return Array.isArray(data) ? data : [];
};
