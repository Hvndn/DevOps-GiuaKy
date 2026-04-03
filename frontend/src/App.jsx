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

  // Add or update todo (Edit mode)
  const handleSubmit = async (e) => {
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

  // Toggle complete status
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

  // Clear completed todos
  const handleClearCompleted = async () => {
    if (!window.confirm('Xanh sạch đẹp! Bạn muốn xóa tất cả nhiệm vụ đã xong?')) return;
    try {
      await axios.delete(`${API_URL}/clear-completed`);
      fetchTodos();
    } catch (err) {
      console.error('Lỗi khi dọn dẹp:', err);
    }
  };

  // Inline editing logic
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

  // Sorting logic (Priority: cao > trung-binh > thấp)
  const priorityOrder = { 'cao': 1, 'trung-binh': 2, 'thấp': 3 };
  const sortedTodos = [...todos].sort((a, b) => {
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // Filter logic
  const filteredTodos = sortedTodos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  // Stats calculation
  const total = todos.length;
  const completedCount = todos.filter(t => t.completed).length;
  const activeCount = total - completedCount;
  const progress = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  return (
    <div className="app-container">
      <div className="logo-container">
        <div className="text-logo">TODOLIST</div>
      </div>

      <nav className="nav-bar">
        <a 
          href="#" 
          className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
          onClick={() => setCurrentPage('home')}
        >Trang chủ</a>
        <a 
          href="#" 
          className={`nav-link ${currentPage === 'about' ? 'active' : ''}`}
          onClick={() => setCurrentPage('about')}
        >Giới thiệu</a>
      </nav>

      {currentPage === 'home' ? (
        <div className="container">
          <form className="card todo-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <input 
                type="text" 
                placeholder="Hôm nay bạn cần làm gì?" 
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
              />
              <select 
                className="priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="cao">Ưu tiên Cao</option>
                <option value="trung-binh">Trung bình</option>
                <option value="thấp">Thấp</option>
              </select>
            </div>
            <button className="add-button" type="submit" disabled={loading}>
              {loading ? 'Đang gửi...' : 'Thêm Nhiệm vụ'}
            </button>
          </form>

          <div className="status-cards">
            <div className="card status-card">
              <h4>Tổng số</h4>
              <div className="count">{total}</div>
            </div>
            <div className="card status-card">
              <h4>Chưa xong</h4>
              <div className="count" style={{color: 'var(--warning)'}}>{activeCount}</div>
            </div>
            <div className="card status-card" style={{position: 'relative'}}>
              <h4>Đã hoàn thành</h4>
              <div className="count" style={{color: 'var(--success)'}}>{completedCount}</div>
              {completedCount > 0 && (
                <button 
                  onClick={handleClearCompleted}
                  style={{fontSize: '0.6rem', position: 'absolute', bottom: '5px', right: '5px', background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', textDecoration: 'underline'}}
                >Xóa tất cả đã xong</button>
              )}
            </div>
          </div>

          <div className="progress-bar-container">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
          </div>

          <div className="filters">
            <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Tất cả</button>
            <button className={`filter-btn ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>Đang làm</button>
            <button className={`filter-btn ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>Đã xong</button>
          </div>

          <div className="todo-list">
            {filteredTodos.length === 0 ? (
              <p style={{textAlign: 'center', color: 'var(--text-secondary)', padding: '20px'}}>Bạn chưa có nhiệm vụ nào!</p>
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
                    {editingId === todo._id ? (
                      <input 
                        type="text" 
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        onBlur={() => saveEdit(todo._id)}
                        onKeyPress={(e) => e.key === 'Enter' && saveEdit(todo._id)}
                        autoFocus
                        style={{background: 'rgba(0,0,0,0.2)', border: '1px solid var(--accent-color)', borderRadius: '4px', padding: '2px 5px', color: '#fff', width: '100%'}}
                      />
                    ) : (
                      <span className="todo-text" onDoubleClick={() => startEditing(todo)}>{todo.content}</span>
                    )}
                    <div className="todo-meta">
                      <span className={`badge badge-${todo.priority}`}>{todo.priority}</span>
                      <span>{new Date(todo.timestamp).toLocaleTimeString('vi-VN')}</span>
                    </div>
                  </div>
                  <div style={{display: 'flex', gap: '5px'}}>
                    <button className="delete-btn" onClick={() => startEditing(todo)} title="Sửa">
                      <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(todo._id)} title="Xóa">
                      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="container" style={{textAlign: 'center'}}>
          <h1>Hồ Văn Điền</h1>
          <div className="card about-card">
            <p>MSSV: 21101912</p>
            <p>Email: dienhv.21101912@st.hcmuaf.edu.vn</p>
            <p>Project: DevOps Mini Project - TodoApp</p>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>&copy; 2026 DevOps Todo Dashboard</p>
      </footer>
    </div>
  );
}

export default App;
