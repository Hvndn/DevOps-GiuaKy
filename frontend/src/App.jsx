import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import About from './About';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/data';

function Home() {
  const [data, setData] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const response = await axios.get(API_URL);
      setData(response.data);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content) return;
    setLoading(true);
    try {
      await axios.post(API_URL, { content });
      setContent('');
      fetchData();
    } catch (err) {
      console.error('Post error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>🚀 DevOps Mini Project</h1>
      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
        <input 
          type="text" 
          className="content-input"
          value={content} 
          onChange={(e) => setContent(e.target.value)} 
          placeholder="Nhập dữ liệu..."
          required
        />
        <button type="submit" disabled={loading} className="add-button">
          {loading ? 'Đang thêm...' : 'Thêm dữ liệu'}
        </button>
      </form>

      <div className="data-list">
        <h3>Dữ liệu từ Database:</h3>
        {data.length === 0 ? (
          <p>Chưa có dữ liệu nào.</p>
        ) : (
          data.map((item) => (
            <div key={item._id} className="data-item">
              <span>{item.content}</span>
              <small>{new Date(item.timestamp).toLocaleString()}</small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function App() {
  const location = useLocation();

  return (
    <div className="app-container">
      <nav className="nav-bar">
        <Link to="/" className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}>Trang chủ</Link>
        <Link to="/about" className={location.pathname === '/about' ? 'nav-link active' : 'nav-link'}>Giới thiệu</Link>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>&copy; 2026 - Dự án DevOps Mini - Hồ Văn Diện</p>
      </footer>
    </div>
  );
}

export default App;
