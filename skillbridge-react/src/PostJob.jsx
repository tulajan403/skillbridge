import { useState } from 'react';
import { API } from './config.js';

export default function PostJob({ token, onPosted }) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [type, setType] = useState('Internship');
  const [location, setLocation] = useState('Remote');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const response = await fetch(`${API}/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, company, title, location }),

    });
    const data = await response.json();

    if (!response.ok) return setMessage(data.error);

    onPosted(data); // add the new job to the list
    setTitle('');
    setCompany('');
    setMessage('Job posted!');
  }

  return (
    <section>
      <h2>Post a Job</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} />

        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option>Internship</option>
          <option>Full-time</option>
        </select>
        <select value={location} onChange={(e) => setLocation(e.target.value)}>
          <option>Remote</option>
          <option>On-site</option>
        </select>

        <button type="submit">Post job</button>
      </form>
      <p>{message}</p>
    </section>
  );
}