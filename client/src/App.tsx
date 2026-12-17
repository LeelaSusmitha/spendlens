import { Route, Routes } from 'react-router-dom';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { LandingPage } from './pages/LandingPage';
import { ResultsPage } from './pages/ResultsPage';
import { SavedAnalysesPage } from './pages/SavedAnalysesPage';
import { SavedAnalysisDetailPage } from './pages/SavedAnalysisDetailPage';
import { SharedAnalysisPage } from './pages/SharedAnalysisPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/analyzer" element={<AnalyzerPage />} />
      <Route path="/analyzer/results" element={<ResultsPage />} />
      <Route path="/saved" element={<SavedAnalysesPage />} />
      <Route path="/saved/:id" element={<SavedAnalysisDetailPage />} />
      <Route path="/shared/:shareToken" element={<SharedAnalysisPage />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
