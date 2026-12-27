import { useState } from 'react';

export default function PostJob({ token, onPosted }) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const response = await fetch('http://localhost:5000/jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, company }),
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
        <button type="submit">Post job</button>
      </form>
      <p>{message}</p>
    </section>
  );
}