interface ControlPanelProps {
  onSegUpload: (file: File | null) => void;
  isLoading: boolean;
  segStructures?: any[] | null;
  segmentVisibility?: Record<number, boolean>;
  onToggleSegmentVisibility?: (segmentNumber: number) => void;
  onExportSTL?: (segmentNumber: number) => void;
}

export function ControlPanel({
  onSegUpload,
  isLoading,
  segStructures,
  segmentVisibility,
  onToggleSegmentVisibility,
  onExportSTL,
}: ControlPanelProps) {
  return (
    <div
      style={{
        width: "380px",
        height: "100vh",
        borderRight: "1px solid #e5e7eb",
        backgroundColor: "#f9fafb",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ padding: "24px" }}>
        <h2
          style={{ fontSize: "24px", fontWeight: "bold", margin: "0 0 8px 0" }}
        >
          VTK Dicom Viewer
        </h2>
        <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
          Upload DICOM data to visualize in 3D
        </p>
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "32px",
          padding: "16px 24px",
        }}
      >
        <div>
          <button
            onClick={() => {
              const input = document.getElementById("dicom-seg-upload");
              if (input) input.click();
            }}
            style={{
              width: "100%",
              padding: "12px",
              backgroundColor: "#6b7280",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              marginBottom: "8px",
            }}
            disabled={isLoading}
          >
            Upload DICOM SEG
          </button>
          <input
            id="dicom-seg-upload"
            type="file"
            accept=".dcm"
            onChange={(e) => onSegUpload(e.target.files?.[0] ?? null)}
            style={{ display: "none" }}
            disabled={isLoading}
          />
          <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>
            Select a DICOM Segmentation file.
          </p>
        </div>

        {isLoading && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "14px",
              color: "#6b7280",
            }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                border: "2px solid #e5e7eb",
                borderTop: "2px solid #3b82f6",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            ></div>
            <span>Processing data...</span>
          </div>
        )}

        {/* Segmentation info table */}
        {segStructures && segStructures.length > 0 && (
          <div style={{ marginTop: "16px" }}>
            <h4
              style={{
                margin: "0 0 8px 0",
                fontSize: "16px",
                color: "#374151",
              }}
            >
              Segmentation Info
            </h4>
            <div style={{ maxHeight: "220px", overflowY: "auto" }}>
              <table
                style={{
                  width: "100%",
                  fontSize: "13px",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr style={{ background: "#f3f4f6" }}>
                    <th style={{ textAlign: "left", padding: "4px" }}>Name</th>
                    <th style={{ textAlign: "left", padding: "4px" }}>
                      Category
                    </th>
                    <th style={{ textAlign: "left", padding: "4px" }}>
                      Dims (mm)
                    </th>
                    <th style={{ textAlign: "left", padding: "4px" }}>
                      Volume (cc)
                    </th>
                    <th style={{ textAlign: "left", padding: "4px" }}>
                      Voxels
                    </th>
                    <th style={{ width: "32px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {segStructures.map((s, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={{ padding: "4px" }}>{s.name}</td>
                      <td style={{ padding: "4px" }}>{s.category}</td>
                      <td style={{ padding: "4px" }}>
                        {s.dimension_mm
                          .map((d: number) => d.toFixed(2))
                          .join(" × ")}
                      </td>
                      <td style={{ padding: "4px" }}>
                        {s.volume_cc.toFixed(3)}
                      </td>
                      <td style={{ padding: "4px" }}>{s.voxel_count}</td>
                      <td style={{ padding: "4px", textAlign: "right" }}>
                        <button
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: 0,
                            outline: "none",
                          }}
                          title={
                            segmentVisibility?.[s.segment_number] !== false
                              ? "Hide segment"
                              : "Show segment"
                          }
                          onClick={() =>
                            onToggleSegmentVisibility &&
                            onToggleSegmentVisibility(s.segment_number)
                          }
                        >
                          {segmentVisibility?.[s.segment_number] !== false ? (
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 20 20"
                              fill="none"
                            >
                              <path
                                d="M1.458 10.001C2.733 5.943 6.13 3.333 10 3.333c3.87 0 7.267 2.61 8.542 6.668a.833.833 0 010 .666C17.267 14.057 13.87 16.667 10 16.667c-3.87 0-7.267-2.61-8.542-6.667a.833.833 0 010-.666z"
                                stroke="#374151"
                                strokeWidth="1.5"
                                fill="none"
                              />
                              <circle
                                cx="10"
                                cy="10"
                                r="3"
                                stroke="#374151"
                                strokeWidth="1.5"
                                fill="none"
                              />
                            </svg>
                          ) : (
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 20 20"
                              fill="none"
                            >
                              <path
                                d="M3 3l14 14M1.458 10.001C2.733 5.943 6.13 3.333 10 3.333c1.13 0 2.21.2 3.2.57M18.542 10.667A8.97 8.97 0 0110 16.667c-3.87 0-7.267-2.61-8.542-6.667a.833.833 0 010-.666A8.97 8.97 0 016.8 3.903"
                                stroke="#374151"
                                strokeWidth="1.5"
                                fill="none"
                              />
                              <circle
                                cx="10"
                                cy="10"
                                r="3"
                                stroke="#374151"
                                strokeWidth="1.5"
                                fill="none"
                              />
                            </svg>
                          )}
                        </button>
                        <button
                          style={{
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: 0,
                            marginLeft: "8px",
                            fontSize: "13px",
                            display: "flex",
                            alignItems: "center",
                            textDecoration: "underline",
                          }}
                          title="Export as STL"
                          onClick={() =>
                            onExportSTL && onExportSTL(s.segment_number)
                          }
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            fill="none"
                            viewBox="0 0 20 20"
                            style={{ marginRight: "4px" }}
                          >
                            <path
                              d="M10 3v10m0 0l-4-4m4 4l4-4M4 17h12"
                              stroke="#374151"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
