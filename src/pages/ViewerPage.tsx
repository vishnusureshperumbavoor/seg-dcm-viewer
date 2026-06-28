import { useRef, useState } from "react";
import { ControlPanel, VtkViewer } from "../components";
import { parseSeg, extractSegmentationInfo } from "../utils/parse-dicom";
import { readFilesAsDataURL } from "../utils";
import { RawLabelmap } from "../types";

export default function ViewerPage() {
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
        structures.forEach((structure: any) => {
          visibility[structure.segment_number] = true;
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
    setSegmentVisibility((previous) => ({
      ...previous,
      [segmentNumber]: !previous[segmentNumber],
    }));
  };

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <div className="top-nav-inner">
          <div className="top-nav-brand">
            <div className="brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              </svg>
            </div>
            <h1>VSP VIEWER</h1>
          </div>
          <div className={`status-pill ${isLoading ? "loading" : "ready"}`}>
            <span className="status-dot" />
            {isLoading ? "Processing SEG" : "Viewer Ready"}
          </div>
        </div>
      </nav>

      <main className="main-layout">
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

        <section className="viewer-panel">
          <div className="viewer-card">
            <VtkViewer
              ref={vtkViewerRef}
              segLabelmaps={segLabelmaps}
              segmentVisibility={segmentVisibility}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
