import { ViewerPage, WorklistPage } from "./pages";

const WORKLIST_PATH = "/";
const VIEWER_PATHS = ["/patientid", "/studyid", "/seriesid", "/instanceid"];

const getCurrentPath = () => window.location.pathname.toLowerCase();

export default function App() {
  const path = getCurrentPath();

  if (path === WORKLIST_PATH) {
    return <WorklistPage />;
  }

  if (VIEWER_PATHS.includes(path)) {
    return <ViewerPage />;
  }

  return <WorklistPage />;
}
