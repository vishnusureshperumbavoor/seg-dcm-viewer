interface ControlPanelProps {
  onSegUpload: (file: File | null) => void;
  isLoading: boolean;
  segStructures?: any[] | null;
}

export function ControlPanel({
  onSegUpload,
  isLoading,
  segStructures,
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
