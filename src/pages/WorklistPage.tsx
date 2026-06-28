import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { WorklistSearchForm, WorklistTable } from "../components/worklist";
import { DEFAULT_QIDO_BASE, fetchStudies } from "../services/qido-service";
import { QidoStudy } from "../types/worklist";

export default function WorklistPage() {
  const [qidoBaseUrl, setQidoBaseUrl] = useState(DEFAULT_QIDO_BASE);
  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [limit, setLimit] = useState("25");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [studies, setStudies] = useState<QidoStudy[]>([]);
  const hasAutoSearched = useRef(false);

  const performSearch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchStudies(qidoBaseUrl, {
        patientName,
        patientId,
        limit,
      });
      console.log("Worklist data",data);
      setStudies(data);
    } catch (searchError) {
      setStudies([]);
      setError(
        searchError instanceof Error
          ? searchError.message
          : "Failed to load worklist.",
      );
    } finally {
      setLoading(false);
    }
  }, [limit, patientId, patientName, qidoBaseUrl]);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await performSearch();
  };

  const handleStudyClick = (studyInstanceUid: string) => {
    const query = new URLSearchParams({
      StudyInstanceUIDs: studyInstanceUid,
    });
    window.location.href = `/?${query.toString()}`;
  };

  useEffect(() => {
    if (hasAutoSearched.current) {
      return;
    }
    hasAutoSearched.current = true;
    void performSearch();
  }, [performSearch]);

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
            <h1>VSP WORKLIST</h1>
          </div>
          <div className={`status-pill ${loading ? "loading" : "ready"}`}>
            <span className="status-dot" />
            {loading ? "Loading Studies" : "Ready"}
          </div>
        </div>
      </nav>

      <main className="worklist-layout">
        <section className="panel-card">
          <h2>Search</h2>
          <p>
            Query studies with QIDO-RS. Viewer routes are reserved for later.
          </p>
          <WorklistSearchForm
            qidoBaseUrl={qidoBaseUrl}
            patientName={patientName}
            patientId={patientId}
            limit={limit}
            loading={loading}
            onQidoBaseUrlChange={setQidoBaseUrl}
            onPatientNameChange={setPatientName}
            onPatientIdChange={setPatientId}
            onLimitChange={setLimit}
            onSubmit={handleSearch}
          />
          {error ? <p className="worklist-error">{error}</p> : null}
        </section>

        <section className="panel-card worklist-results">
          <h2>Studies ({studies.length})</h2>
          <WorklistTable
            studies={studies}
            loading={loading}
            onStudyClick={handleStudyClick}
          />
        </section>
      </main>
    </div>
  );
}
