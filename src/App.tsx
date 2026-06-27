import { useState, useRef } from "react";
import { parseSeg, extractSegmentationInfo } from "./utils/parse-dicom";
import { ControlPanel, VtkViewer } from "./components";
import { RawLabelmap } from "./types";
import { readFilesAsDataURL } from "./utils";

export default function App() {
  const [segLabelmaps, setSegLabelmaps] = useState<RawLabelmap[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [segStructures, setSegStructures] = useState<any[] | null>(null);
  const [segmentVisibility, setSegmentVisibility] = useState<
    Record<number, boolean>
  >({});

  const vtkViewerRef = useRef<any>(null);

  const handleSegUpload = async (file: File | null): Promise<void> => {
    if (!file) return;
    setIsLoading(true);
    setSegLabelmaps(null);
    setSegStructures(null);
    setSegmentVisibility({});

    try {
      const dataUrls: string[] = await readFilesAsDataURL([file]);
      const labelmaps: RawLabelmap[] = await parseSeg(dataUrls[0]);
      setSegLabelmaps(labelmaps);

      const dataset = (window as any).lastParsedSegDataset;
      if (dataset && labelmaps) {
        const structures = extractSegmentationInfo(dataset, labelmaps);
        setSegStructures(structures);
        const visibility: Record<number, boolean> = {};
        structures.forEach((s: any) => {
          visibility[s.segment_number] = true;
        });
        setSegmentVisibility(visibility);
      }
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

  const handleToggleSegmentVisibility = (segmentNumber: number) => {
    setSegmentVisibility((prev) => ({
      ...prev,
      [segmentNumber]: !prev[segmentNumber],
    }));
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100%",
        backgroundColor: "#0b1220",
      }}
    >
      <ControlPanel
        onSegUpload={handleSegUpload}
        isLoading={isLoading}
        segStructures={segStructures}
        segmentVisibility={segmentVisibility}
        onToggleSegmentVisibility={handleToggleSegmentVisibility}
        onExportSTL={(segmentNumber: number) => {
          vtkViewerRef.current?.exportSTL(segmentNumber);
        }}
      />
      <div style={{ flex: 1, padding: "16px", backgroundColor: "#111827" }}>
        <div
          style={{
            height: "100%",
            width: "100%",
            backgroundColor: "#0f172a",
            borderRadius: "8px",
            border: "1px solid #1f2937",
            boxShadow: "0 12px 24px rgba(0, 0, 0, 0.35)",
          }}
        >
          <VtkViewer
            ref={vtkViewerRef}
            segLabelmaps={segLabelmaps}
            segmentVisibility={segmentVisibility}
          />
        </div>
      </div>
    </div>
  );
}
