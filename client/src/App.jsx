import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './auth/SessionProvider.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import LoginPage from './auth/LoginPage.jsx';
import SignupPage from './auth/SignupPage.jsx';
import Layout from './components/Layout.jsx';
import FeedPage from './pages/FeedPage.jsx';
import NewActivityPage from './pages/NewActivityPage.jsx';
import MePage from './pages/MePage.jsx';

// "/" sends signed-in athletes to the feed and everyone else to login.
function RootRedirect() {
  const { session, loading } = useSession();
  if (loading) return <p className="loading">Loading...</p>;
  return <Navigate to={session ? '/feed' : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/activities/new" element={<NewActivityPage />} />
        <Route path="/me" element={<MePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
