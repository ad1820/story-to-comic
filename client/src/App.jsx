import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import Upload from './pages/Upload';
import StoryViewer from './pages/StoryViewer';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" />;
  return children;
};

const Home = () => (
  <div className="container mx-auto p-8 text-center">
    <h1 className="text-4xl font-bold mb-4">Welcome to StoryToComic</h1>
    <p className="text-xl text-gray-400">Convert your stories into amazing comics using AI.</p>
    <div className="mt-8">
      <Link to="/upload" className="bg-blue-600 text-white px-6 py-3 rounded-lg text-lg hover:bg-blue-700">Start Creating</Link>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-900 text-white">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Home />} />
            <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
            <Route path="/story/:id" element={<ProtectedRoute><StoryViewer /></ProtectedRoute>} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
