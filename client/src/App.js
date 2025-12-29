import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Collection from './pages/Collection';
import AddGame from './pages/AddGame';
import GameSearch from './pages/GameSearch';
import GameDetail from './pages/GameDetail';
import EditGame from './pages/EditGame';
import Stats from './pages/Stats';
import Friends from './pages/Friends';
import FriendCollection from './pages/FriendCollection';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div>
            <Navbar />
            <Routes>
            <Route path="/" element={
              <ProtectedRoute>
                <Collection />
              </ProtectedRoute>
            } />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/collection" element={
              <ProtectedRoute>
                <Collection />
              </ProtectedRoute>
            } />
            <Route path="/add-game" element={
              <ProtectedRoute>
                <AddGame />
              </ProtectedRoute>
            } />
            <Route path="/game-search" element={
              <ProtectedRoute>
                <GameSearch />
              </ProtectedRoute>
            } />
            <Route path="/game/:id" element={
              <ProtectedRoute>
                <GameDetail />
              </ProtectedRoute>
            } />
            <Route path="/edit-game/:id" element={
              <ProtectedRoute>
                <EditGame />
              </ProtectedRoute>
            } />
            <Route path="/stats" element={
              <ProtectedRoute>
                <Stats />
              </ProtectedRoute>
            } />
            <Route path="/friends" element={
              <ProtectedRoute>
                <Friends />
              </ProtectedRoute>
            } />
            <Route path="/friend-collection/:friendId" element={
              <ProtectedRoute>
                <FriendCollection />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;