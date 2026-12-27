import { useState } from 'react';
import { API } from './config.js';

export default function AuthForm({ onAuthChange }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [message, setMessage] = useState('');
  const [userName, setUserName] = useState(localStorage.getItem('name'));

  // Runs whenever you type in any box
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API}/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) return setMessage(data.error);

      if (isRegister) {
        setIsRegister(false);
        setMessage(data.message);
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('name', data.name);
        setUserName(data.name);
        onAuthChange(data.token);
        setMessage('');
      }
    } catch {
      setMessage('Cannot reach the server');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    setUserName(null);
    onAuthChange(null);
  }

  if (userName) {
    return (
      <section>
        <p>Logged in as {userName}</p>
        <button onClick={logout}>Log out</button>
      </section>
    );
  }

  return (
    <section>
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <input name="name" placeholder="Name" value={form.name} onChange={update} />
        )}{' '}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={update} />{' '}
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={update} />{' '}
        {isRegister && (
          <select name="role" value={form.role} onChange={update}>
            <option value="student">Student</option>
            <option value="recruiter">Recruiter</option>
          </select>
        )}{' '}
        <button type="submit">{isRegister ? 'Create account' : 'Login'}</button>
      </form>
      <p>{message}</p>
      <button onClick={() => { setIsRegister(!isRegister); setMessage(''); }}>
        {isRegister ? 'I already have an account' : 'Create a new account'}
      </button>
    </section>
  );
}
