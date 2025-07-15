import { useState } from "react";
import { parseSeg } from "./utils/parse-dicom";
import { ControlPanel, VtkViewer } from "./components";
import { RawLabelmap } from "./types/common";
import { readFilesAsDataURL } from "./utils/common";

export default function App() {
  const [segLabelmaps, setSegLabelmaps] = useState<RawLabelmap[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSegUpload = async (file: File | null): Promise<void> => {
    if (!file) return;
    setIsLoading(true);
    setSegLabelmaps(null);

    try {
      const dataUrls: string[] = await readFilesAsDataURL([file]);
      const labelmaps: RawLabelmap[] = await parseSeg(dataUrls[0]);
      setSegLabelmaps(labelmaps);
    } catch (error) {
      console.error("Error parsing SEG file:", error);
      alert(
        `Could not parse the provided SEG file. ${
          error instanceof Error ? error.message : ""
        }`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%" }}>
      <ControlPanel onSegUpload={handleSegUpload} isLoading={isLoading} />
      <div style={{ flex: 1, padding: "16px" }}>
        <div
          style={{
            height: "100%",
            width: "100%",
            backgroundColor: "white",
            borderRadius: "8px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          <VtkViewer segLabelmaps={segLabelmaps} />
        </div>
      </div>
    </div>
  );
}
