import { useState, useEffect } from 'react';
import { API } from './config.js';

const URL = `${API}/profile`;

export default function Profile({ token }) {
  const [college, setCollege] = useState('');
  const [skills, setSkills] = useState('');
  const [file, setFile] = useState(null);
  const [hasResume, setHasResume] = useState(false);
  const [message, setMessage] = useState('');

  // Fill the boxes with what's already saved
  useEffect(() => {
    fetch(URL, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => (response.ok ? response.json() : {}))
      .then((data) => {
        setCollege(data.college || '');
        setSkills(data.skills || '');
        setHasResume(Boolean(data.resume_file));
      })
      .catch(() => setMessage('Cannot reach the server'));
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();

    // FormData can carry a file as well as text
    const form = new FormData();
    form.append('college', college);
    form.append('skills', skills);
    if (file) form.append('resume', file);

    try {
      const response = await fetch(URL, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = await response.json();

      if (!response.ok) return setMessage(data.error);
      if (file && !data.resumeUploaded) return setMessage('Only PDF files are accepted');

      if (data.resumeUploaded) setHasResume(true);
      setMessage('Profile saved!');
    } catch {
      setMessage('Could not save. Use a PDF under 2 MB.');
    }
  }

  return (
    <section>
      <h2>My Profile</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="College" value={college} onChange={(e) => setCollege(e.target.value)} />
        <input placeholder="Skills, e.g. React, SQL" value={skills} onChange={(e) => setSkills(e.target.value)} />
        <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} />
        <button type="submit">Save profile</button>
      </form>
      <p>{hasResume ? '✅ Resume uploaded' : 'No resume uploaded yet'}</p>
      <p>{message}</p>
    </section>
  );
}
