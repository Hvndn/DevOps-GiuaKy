import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/todos';

function App() {
  const location = useLocation();
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [priority, setPriority] = useState('trung-binh');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  // Fetch all todos
  const fetchTodos = async () => {
    try {
      const response = await axios.get(API_URL);
      setTodos(response.data);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu:', err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // Add todo
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    setLoading(true);
    try {
      await axios.post(API_URL, { content: newTodo, priority });
      setNewTodo('');
      setPriority('trung-binh');
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi thêm nhiệm vụ:', err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle complete
  const toggleComplete = async (todo) => {
    try {
      await axios.put(`${API_URL}/${todo._id}`, { completed: !todo.completed });
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi cập nhật trạng thái:', err);
    }
  };

  // Delete single todo
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa nhiệm vụ này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi xóa nhiệm vụ:', err);
    }
  };

  // Clear all completed
  const handleClearCompleted = async () => {
    if (!window.confirm('Dọn dẹp hệ thống! Bạn muốn xóa tất cả nhiệm vụ đã xong?')) return;
    try {
      await axios.delete(`${API_URL}/clear-completed`);
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi dọn dẹp:', err);
    }
  };

  // Edit logic
  const startEditing = (todo) => {
    setEditingId(todo._id);
    setEditContent(todo.content);
  };

  const saveEdit = async (id) => {
    if (!editContent.trim()) return;
    try {
      await axios.put(`${API_URL}/${id}`, { content: editContent });
      setEditingId(null);
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi lưu chỉnh sửa:', err);
    }
  };

  // Sort and Filter
  const priorityOrder = { 'cao': 1, 'trung-binh': 2, 'thấp': 3 };
  const sortedTodos = [...todos].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  
  const filteredTodos = sortedTodos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  // Stats
  const total = todos.length;
  const completedCount = todos.filter(t => t.completed).length;
  const activeCount = total - completedCount;
  const progress = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  return (
    <div className="app-wrapper">
      {/* Top Bar Section */}
      <header className="top-bar">
        <div className="top-bar-content">
          <div className="brand">
            <div className="text-logo">TODOLIST</div>
          </div>
          <nav className="nav-links">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >Trang chủ</Link>
            <Link 
              to="/about" 
              className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}
            >Giới thiệu</Link>
          </nav>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="dashboard-container">
        <Routes>
          <Route path="/" element={
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <span className="stat-label">Tổng nhiệm vụ</span>
                  <span className="stat-value">{total}</span>
                </div>
                <div className="stat-card warning">
                  <span className="stat-label">Đang thực hiện</span>
                  <span className="stat-value">{activeCount}</span>
                </div>
                <div className="stat-card success">
                  <span className="stat-label">Đã hoàn thành</span>
                  <span className="stat-value">{completedCount}</span>
                  <div className="progress-container">
                    <div className="progress-info">
                      <span>Tiến độ</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                </div>
              </section>

              <div className="main-grid">
                {/* Column Left: Add Task */}
                <aside className="form-section">
                  <div className="card stat-card" style={{padding: '1.5rem', borderLeft: 'none'}}>
                    <h3 className="card-title">
                      <svg width="24" height="24" fill="none" stroke="var(--accent-color)" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                      Công việc mới
                    </h3>
                    <form className="todo-form" onSubmit={handleSubmit}>
                      <div className="form-group">
                        <label>Nội dung</label>
                        <input 
                          type="text" 
                          placeholder="Bạn dự định làm gì?" 
                          value={newTodo}
                          onChange={(e) => setNewTodo(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Mức độ ưu tiên</label>
                        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                          <option value="cao">Ưu tiên Cao</option>
                          <option value="trung-binh">Trung bình</option>
                          <option value="thấp">Thấp</option>
                        </select>
                      </div>
                      <button className="add-btn" type="submit" disabled={loading}>
                        {loading ? 'Đang xử lý...' : 'Thêm vào danh sách'}
                      </button>
                    </form>
                  </div>
                </aside>

                {/* Column Right: List & Filters */}
                <section className="list-section">
                  <div className="list-header">
                    <div className="filters">
                      {['all', 'active', 'completed'].map(f => (
                        <button 
                          key={f}
                          className={`filter-btn ${filter === f ? 'active' : ''}`}
                          onClick={() => setFilter(f)}
                        >
                          {f === 'all' ? 'Tất cả' : f === 'active' ? 'Đang làm' : 'Đã xong'}
                        </button>
                      ))}
                    </div>
                    {completedCount > 0 && (
                      <button className="clear-btn" onClick={handleClearCompleted}>
                        Dọn dẹp công việc đã xong
                      </button>
                    )}
                  </div>

                  <div className="todo-list">
                    {filteredTodos.length === 0 ? (
                      <div className="empty-state">
                        <svg width="60" height="60" fill="none" stroke="rgba(255,255,255,0.1)" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                        <p style={{marginTop: '1rem'}}>Danh sách trống</p>
                      </div>
                    ) : (
                      filteredTodos.map(todo => (
                        <div key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                          <input 
                            type="checkbox" 
                            className="todo-checkbox"
                            checked={todo.completed}
                            onChange={() => toggleComplete(todo)}
                          />
                          <div className="todo-content">
                            {editingId === todo._id ? (
                              <input 
                                className="edit-input"
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                onBlur={() => saveEdit(todo._id)}
                                onKeyPress={(e) => e.key === 'Enter' && saveEdit(todo._id)}
                                autoFocus
                                style={{width: '100%', background: 'transparent', border: 'none', color: '#fff', fontSize: '1.05rem', borderBottom: '1px solid var(--accent-color)'}}
                              />
                            ) : (
                              <span className="todo-text" onDoubleClick={() => startEditing(todo)}>{todo.content}</span>
                            )}
                            <div className="todo-meta">
                              <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
                              <span className="time-stamp">
                                {new Date(todo.timestamp).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                          </div>
                          <div className="actions">
                            <button className="icon-btn edit" onClick={() => startEditing(todo)} title="Sửa">
                              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </button>
                            <button className="icon-btn delete" onClick={() => handleDelete(todo._id)} title="Xóa">
                              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </>
          } />
          
          <Route path="/about" element={
            <section className="about-section" style={{maxWidth: '800px', margin: '2rem auto', animation: 'fadeIn 0.6s ease-out'}}>
              <div className="card" style={{padding: '3rem', textAlign: 'center', borderTop: '4px solid var(--accent-color)'}}>
                <div className="profile-avatar">HVD</div>
                <h2 style={{fontSize: '2rem', marginBottom: '0.5rem', background: 'linear-gradient(to right, #a78bfa, #60a5fa)', WebkitBackgroundClip: 'text', color: 'transparent', fontWeight: 900}}>Hồ Văn Diện</h2>
                <p style={{color: 'var(--text-secondary)', marginBottom: '2rem', fontWeight: 500}}>Full-stack Developer & DevOps Enthusiast</p>
                
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', textAlign: 'left', marginBottom: '3rem'}}>
                  <div style={{padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', border: '1px solid var(--glass-border)'}}>
                    <span style={{display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '5px'}}>MÃ SINH VIÊN</span>
                    <span style={{fontWeight: 700}}>2251220214</span>
                  </div>
                  <div style={{padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', border: '1px solid var(--glass-border)'}}>
                    <span style={{display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '5px'}}>CHUYÊN NGÀNH</span>
                    <span style={{fontWeight: 700}}>Công nghệ thông tin</span>
                  </div>
                  <div style={{padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', border: '1px solid var(--glass-border)'}}>
                    <span style={{display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '5px'}}>HỌC PHẦN</span>
                    <span style={{fontWeight: 700}}>DevOps Mini Project</span>
                  </div>
                  <div style={{padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', border: '1px solid var(--glass-border)'}}>
                    <span style={{display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '5px'}}>EMAIL</span>
                    <span style={{fontWeight: 700, fontSize: '0.85rem'}}>dien_2251220214@dau.edu.vn</span>
                  </div>
                </div>

                <h3 style={{fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--text-primary)'}}>CÔNG NGHỆ SỬ DỤNG</h3>
                <div className="tech-stack">
                  <div className="tech-badge">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M13.359 11.75a1.359 1.359 0 1 1-2.718 0 1.359 1.359 0 0 1 2.718 0zm-1.359 3.397c-.751 0-1.359.608-1.359 1.359s.608 1.359 1.359 1.359 1.359-.608 1.359-1.359-.608-1.359-1.359-1.359zM12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 21.818c-5.422 0-9.818-4.396-9.818-9.818S6.578 2.182 12 2.182c5.422 0 9.818 4.396 9.818 9.818S17.422 21.818 12 21.818z"/></svg>
                    Docker
                  </div>
                  <div className="tech-badge">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0L10.635 1.365L18.27 9L0 9V11L18.27 11L10.635 18.635L12 20L22 10L12 0Z"/></svg>
                    React (Vite)
                  </div>
                  <div className="tech-badge">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L1 7L12 13L23 7L12 1Z"/></svg>
                    Node.js (Express)
                  </div>
                  <div className="tech-badge">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>
                    MongoDB
                  </div>
                  <div className="tech-badge">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21H23L12 2Z"/></svg>
                    Nginx
                  </div>
                </div>
              </div>
            </section>
          } />
        </Routes>
      </main>

      <footer className="footer">
        <p>&copy; 2026 - DevOps Project - Student Portfolio Dashboard</p>
      </footer>
    </div>
  );
}

export default App;
