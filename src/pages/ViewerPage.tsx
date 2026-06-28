import { useEffect, useMemo, useState } from "react";
import { CornerstoneViewport } from "../components";
import {
  DEFAULT_WADO_BASE,
  fetchStudyInstances,
} from "../services/dicomweb-service";

const getStudyInstanceUidFromUrl = () => {
  const query = new URLSearchParams(window.location.search);
  const value = query.get("StudyInstanceUIDs") || "";
  return value.split(",")[0].trim();
};

export default function ViewerPage() {
  const studyInstanceUid = useMemo(() => getStudyInstanceUidFromUrl(), []);

  const [imageIds, setImageIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studyInstanceUid) {
      setError("StudyInstanceUIDs is missing in URL.");
      return;
    }

    let isCancelled = false;

    const loadStudy = async () => {
      setLoading(true);
      setError(null);

      try {
        const instances = await fetchStudyInstances(
          DEFAULT_WADO_BASE,
          studyInstanceUid,
        );

        if (isCancelled) {
          return;
        }

        const ids = instances.map((instance) => instance.imageId);
        setImageIds(ids);

        if (ids.length === 0) {
          setError("No displayable instances found for the selected study.");
        }
      } catch (loadError) {
        if (!isCancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load study images.",
          );
          setImageIds([]);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void loadStudy();

    return () => {
      isCancelled = true;
    };
  }, [studyInstanceUid]);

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
          <div className={`status-pill ${loading ? "loading" : "ready"}`}>
            <span className="status-dot" />
            {loading ? "Loading Study" : "Viewer Ready"}
          </div>
        </div>
      </nav>

      <main className="viewer-only-layout">
        <section className="viewer-panel">
          <div className="viewer-card">
            {error ? (
              <div className="viewer-empty-state">
                <div>
                  <h3>Unable to Load Study</h3>
                  <p>{error}</p>
                </div>
              </div>
            ) : imageIds.length === 0 ? (
              <div className="viewer-empty-state">
                <div>
                  <h3>Preparing Viewer</h3>
                  <p>Loading study metadata and image stack.</p>
                </div>
              </div>
            ) : (
              <CornerstoneViewport imageIds={imageIds} />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
