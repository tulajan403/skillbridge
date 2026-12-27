import { useState, useEffect } from 'react';

export default function Admin({ token }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setStats(data))
      .catch(() => setStats(null));
  }, [token]);

  if (!stats) return null; // show nothing until the numbers arrive

  return (
    <section>
      <h2>Admin Dashboard</h2>
      <p>👥 Total users: <strong>{stats.users}</strong></p>
      <p>💼 Total jobs: <strong>{stats.jobs}</strong></p>
      <p>📄 Applications: <strong>{stats.applications}</strong></p>
    </section>
  );
}
