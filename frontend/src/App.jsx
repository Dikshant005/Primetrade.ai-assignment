import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1';

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [taskInput, setTaskInput] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      fetchTasks(token);
    }
  }, []);

  const fetchTasks = async (token) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(`${API_URL}/tasks`, config);
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isRegistering ? '/auth/register' : '/auth/login';
    
    try {
      const res = await axios.post(`${API_URL}${endpoint}`, form);
      if (isRegistering) {
        setIsRegistering(false);
        setError(res.data?.message || 'Registration successful. Please log in.');
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      setUser(res.data);
      fetchTasks(res.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred');
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskInput) return;

    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.post(`${API_URL}/tasks`, { title: taskInput }, config);
      setTasks([...tasks, res.data]);
      setTaskInput('');
    } catch (err) {
      alert('Error adding task');
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`${API_URL}/tasks/${id}`, config);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (err) {
      alert('Error deleting task');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      const res = await axios.put(`${API_URL}/tasks/${task._id}`, { status: newStatus }, config);

      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      alert('Error updating task');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTasks([]);
  };

  if (!user) {
    return (
      <div style={{ maxWidth: '400px', margin: '50px auto', fontFamily: 'Arial' }}>
        <h2>{isRegistering ? 'Register' : 'Login'}</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {isRegistering && (
            <input 
              placeholder="Name" 
              value={form.name} 
              onChange={(e) => setForm({...form, name: e.target.value})} 
            />
          )}
          <input 
            placeholder="Email" 
            type="email" 
            value={form.email} 
            onChange={(e) => setForm({...form, email: e.target.value})} 
          />
          <input 
            placeholder="Password" 
            type="password" 
            value={form.password} 
            onChange={(e) => setForm({...form, password: e.target.value})} 
          />
          <button type="submit">{isRegistering ? 'Sign Up' : 'Login'}</button>
        </form>
        <button 
          onClick={() => setIsRegistering(!isRegistering)} 
          style={{ marginTop: '10px', background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}
        >
          {isRegistering ? 'Already have an account? Login' : 'Need an account? Register'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', fontFamily: 'Arial' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Welcome, {user.name} ({user.role})</h2>
        <button onClick={logout}>Logout</button>
      </div>
      
      <form onSubmit={handleAddTask} style={{ margin: '20px 0', display: 'flex', gap: '10px' }}>
        <input 
          style={{ flex: 1, padding: '8px' }}
          placeholder="New Task..." 
          value={taskInput} 
          onChange={(e) => setTaskInput(e.target.value)} 
        />
        <button type="submit">Add Task</button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map((task) => (
          <li
            key={task._id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px',
              borderBottom: '1px solid #ccc',
              opacity: task.status === 'completed' ? 0.5 : 1,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={task.status === 'completed'}
                onChange={() => handleToggleComplete(task)}
                style={{ cursor: 'pointer' }}
              />
              <span
                style={{
                  textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                }}
              >
                {task.title}
              </span>
            </div>

            <button
              onClick={() => handleDelete(task._id)}
              style={{ color: 'red', border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;