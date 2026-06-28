import { CornerstoneViewport } from "../components";
import { useStudyImages } from "../hooks";

export default function ViewerPage() {
  const { imageIds, loading, error } = useStudyImages();

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <div className="top-nav-inner">
          <a href="/" className="top-nav-brand">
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
          </a>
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
