import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Plus, LayoutDashboard, AlertCircle, Moon, Sun, Edit2, Search, ArrowDownUp } from 'lucide-react';
import NoteCard from './components/NoteCard';
import './App.css';

const API_URL = 'http://localhost:5000/api/notes';

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Theme state
  const [theme, setTheme] = useState('dark');
  
  // Edit state
  const [editingId, setEditingId] = useState(null);

  // Search & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  // Apply theme to body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setNotes(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching notes:', err);
      setError('Failed to load notes. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Please fill in both title and description.');
      return;
    }

    try {
      setLoading(true);
      
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, { title, description });
      } else {
        await axios.post(API_URL, { title, description });
      }
      
      resetForm();
      fetchNotes();
    } catch (err) {
      console.error('Error saving note:', err);
      setError(editingId ? 'Failed to update note.' : 'Failed to create note.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      if (editingId === id) resetForm();
      fetchNotes();
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  const handleEditClick = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setDescription(note.description);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setEditingId(null);
    setError('');
  };

  // Derived state: Filtered and Sorted Notes
  const filteredAndSortedNotes = useMemo(() => {
    let result = [...notes];

    // Search Filtering
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(note => 
        note.title.toLowerCase().includes(lowerQuery) || 
        note.description.toLowerCase().includes(lowerQuery)
      );
    }

    // Sorting (API returns newest first by default, but we enforce it here)
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [notes, searchQuery, sortOrder]);

  return (
    <>
      <div className="animated-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>
      
      <div className="premium-app">
        <header className="app-header">
          <div className="header-content">
            <div className="logo-area">
              <div className="logo-icon"><LayoutDashboard size={20} /></div>
              <h1>Employee Notes Dashboard</h1>
            </div>
            <p className="subtitle">Secure, fast, and reliable daily task tracking.</p>
          </div>
          
          <button onClick={toggleTheme} className="theme-toggle" title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}>
            {theme === 'dark' ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </header>

        <main className="main-layout">
          <section className="form-section">
            <div className="glass-panel">
              <h2>
                {editingId ? <Edit2 size={20} /> : <Plus size={20} />}
                {editingId ? 'Edit Entry' : 'Add New Entry'}
              </h2>
              
              {error && (
                <div className="error-alert">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="premium-form">
                <div className="input-group">
                  <label htmlFor="title">Task Title</label>
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Completed API Integration"
                    autoComplete="off"
                  />
                </div>
                
                <div className="input-group">
                  <label htmlFor="description">Detailed Description</label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your progress and learnings..."
                    rows="6"
                  />
                </div>
                
                <div className="form-actions">
                  <button type="submit" className="btn-submit" disabled={loading}>
                    {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
                    {loading ? 'Processing...' : (editingId ? 'Update Note' : 'Save Note')}
                  </button>
                  {editingId && (
                    <button type="button" className="btn-cancel" onClick={resetForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </section>

          <section className="notes-section">
            {/* Search and Sort Toolbar */}
            <div className="toolbar glass-panel-sm">
              <div className="search-bar">
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search notes..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="sort-dropdown">
                <ArrowDownUp size={18} className="sort-icon" />
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            {loading && notes.length === 0 ? (
              <div className="empty-state glass-panel">
                <div className="spinner"></div>
                <p>Loading entries...</p>
              </div>
            ) : (
              <div className="notes-grid">
                {filteredAndSortedNotes.length > 0 ? (
                  filteredAndSortedNotes.map(note => (
                    <NoteCard 
                      key={note._id} 
                      note={note} 
                      onDelete={handleDelete}
                      onEdit={handleEditClick}
                    />
                  ))
                ) : (
                  <div className="empty-state glass-panel">
                    <LayoutDashboard size={40} className="empty-icon" />
                    <p>{searchQuery ? 'No notes match your search.' : 'Your dashboard is empty.'}</p>
                    <span>{searchQuery ? 'Try a different keyword.' : 'Use the form to create your first note.'}</span>
                  </div>
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}

export default App;
