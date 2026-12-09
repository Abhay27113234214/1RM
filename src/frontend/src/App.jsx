import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import ComingSoonPage from './pages/ComingSoonPage';
import Discover from './pages/Discover';
import HomePage from './pages/HomePage';
import IndexPage from './pages/IndexPage';
import Workout from './pages/Workout';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/index.html" element={<IndexPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/home.html" element={<HomePage />} />

          <Route path="/workout" element={<Workout />} />
          <Route path="/workout.html" element={<Navigate to="/workout" replace />} />

          <Route path="/discover" element={<Discover />} />
          <Route path="/discover.html" element={<Navigate to="/discover" replace />} />

          <Route
            path="/creator"
            element={
              <ComingSoonPage
                title="Creator Profile"
                description="This page is queued for the next React conversion step."
              />
            }
          />
          <Route path="/creator.html" element={<Navigate to="/creator" replace />} />

          <Route
            path="/profile"
            element={
              <ComingSoonPage
                title="Your Profile"
                description="This page is queued for the next React conversion step."
              />
            }
          />
          <Route path="/profile.html" element={<Navigate to="/profile" replace />} />

          <Route
            path="/post/:id"
            element={
              <ComingSoonPage
                title="Workout Details"
                description="This post detail view is queued for the next React conversion step."
              />
            }
          />
          <Route
            path="/post.html"
            element={
              <ComingSoonPage
                title="Workout Details"
                description="This post detail view is queued for the next React conversion step."
              />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
