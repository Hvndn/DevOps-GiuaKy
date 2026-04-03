import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/todos';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [priority, setPriority] = useState('trung-binh');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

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

  // Add new todo
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    setLoading(true);
    try {
      await axios.post(API_URL, { content: newTodo, priority });
      setNewTodo('');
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

  // Delete todo
  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa nhiệm vụ này?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi xóa nhiệm vụ:', err);
    }
  };

  // Filter logic
  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  // Stats
  const total = todos.length;
  const completedCount = todos.filter(t => t.completed).length;
  const activeCount = total - completedCount;
  const progress = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  // Date formatter
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit', 
      day: '2-digit', 
      month: '2-digit' 
    });
  };

  return (
    <div className="app-container">
      <nav className="nav-bar">
        <a 
          href="#" 
          className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
          onClick={() => setCurrentPage('home')}
        >
          Trang chủ
        </a>
        <a 
          href="#" 
          className={`nav-link ${currentPage === 'about' ? 'active' : ''}`}
          onClick={() => setCurrentPage('about')}
        >
          Giới thiệu
        </a>
      </nav>

      {currentPage === 'home' ? (
        <div className="container">
          <h1>Danh sách Nhiệm vụ</h1>
          
          <form className="card todo-form" onSubmit={handleAddTodo}>
            <div className="input-group">
              <input 
                type="text" 
                placeholder="Hôm nay bạn cần làm gì?" 
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                autoFocus
              />
              <select 
                className="priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="thấp">Thấp</option>
                <option value="trung-binh">Trung bình</option>
                <option value="cao">Cao</option>
              </select>
            </div>
            <button className="add-button" type="submit" disabled={loading}>
              {loading ? 'Đang lưu...' : 'Thêm Nhiệm vụ'}
            </button>
          </form>

          <div className="status-cards">
            <div className="card status-card">
              <h4>Tổng số</h4>
              <div className="count">{total}</div>
            </div>
            <div className="card status-card">
              <h4>Đang làm</h4>
              <div className="count" style={{color: 'var(--warning)'}}>{activeCount}</div>
            </div>
            <div className="card status-card">
              <h4>Hoàn thành</h4>
              <div className="count" style={{color: 'var(--success)'}}>{completedCount}</div>
            </div>
          </div>

          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="filters">
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >Tất cả</button>
            <button 
              className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >Chưa xong</button>
            <button 
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >Đã xong</button>
          </div>

          <div className="todo-list">
            {filteredTodos.length === 0 ? (
              <p style={{textAlign: 'center', color: 'var(--text-secondary)'}}>
                Không có nhiệm vụ nào trong danh sách này.
              </p>
            ) : (
              filteredTodos.map(todo => (
                <div key={todo._id} className={`card todo-item ${todo.completed ? 'completed' : ''}`}>
                  <input 
                    type="checkbox" 
                    className="todo-checkbox"
                    checked={todo.completed}
                    onChange={() => toggleComplete(todo)}
                  />
                  <div className="todo-content">
                    <span className="todo-text">{todo.content}</span>
                    <div className="todo-meta">
                      <span className={`badge badge-${todo.priority}`}>
                        {todo.priority === 'trung-binh' ? 'Trung bình' : todo.priority}
                      </span>
                      <span>{formatDate(todo.timestamp)}</span>
                    </div>
                  </div>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(todo._id)}
                    title="Xóa nhiệm vụ"
                  >
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="container">
          <h1>Thông tin Sinh viên</h1>
          <div className="card about-card">
            <div className="info-row">
              <span style={{color: 'var(--text-secondary)'}}>Họ và tên:</span>
              <span style={{fontWeight: 700}}>Hồ Văn Điền</span>
            </div>
            <div className="info-row">
              <span style={{color: 'var(--text-secondary)'}}>Mã sinh viên:</span>
              <span style={{fontWeight: 700}}>21101912</span>
            </div>
            <div className="info-row">
              <span style={{color: 'var(--text-secondary)'}}>Email:</span>
              <span style={{fontWeight: 700}}>dienhv.21101912@st.hcmuaf.edu.vn</span>
            </div>
            <div className="info-row">
              <span style={{color: 'var(--text-secondary)'}}>Môn học:</span>
              <span style={{fontWeight: 700}}>DevOps Mini Project</span>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>&copy; 2026 - Crafted with ✨ by God (Antigravity Agent)</p>
      </footer>
    </div>
  );
}

export default App;
