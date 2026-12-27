import { useState, useEffect } from 'react';
import Navbar from './Navbar.jsx';
import Tracker from './Tracker.jsx';
import AuthForm from './AuthForm.jsx';
import PostJob from './PostJob.jsx';
import Profile from './Profile.jsx';

const API = 'http://localhost:5000';

function JobCard({ title, company, applied, onApply }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="job-card">
      <h3>{title}</h3>
      <p>{company}</p>
      <button onClick={onApply} disabled={applied}>
        {applied ? 'Applied' : 'Apply'}
      </button>{' '}
      <button onClick={() => setSaved(!saved)}>
        {saved ? 'Saved' : 'Save'}
      </button>
    </article>
  );
}

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [applications, setApplications] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token'));
    // The token says whether you're a student or a recruiter
  const role = token ? JSON.parse(atob(token.split('.')[1])).role : null;


  // Load the jobs when the page opens
  useEffect(() => {
    fetch(`${API}/jobs`)
      .then((response) => response.json())
      .then((data) => setJobs(data))
      .catch(() => alert('Cannot reach the server. Is it running?'));
  }, []);

  // Load my applications whenever I log in or out
  useEffect(() => {
    if (!token) {
      setApplications([]);
      return;
    }
    fetch(`${API}/applications`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => setApplications(data))
      .catch(() => setApplications([]));
  }, [token]);

  async function apply(job) {
    if (!token) return alert('Please log in to apply');

    const response = await fetch(`${API}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ jobId: job.id }),
    });
    const data = await response.json();

    if (!response.ok) return alert(data.error);
    setApplications([...applications, job]);
  }

  const results = jobs.filter((job) =>
    job.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main>
      <Navbar />
      <AuthForm onAuthChange={setToken} />
            {role === 'recruiter' && (
        <PostJob token={token} onPosted={(job) => setJobs([...jobs, job])} />
      )}
      
      {token && <Profile key={token} token={token} />}
      <h2 id="jobs">Jobs and Internships</h2>

      <input
        placeholder="Search job titles"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {results.length === 0 && <p>No jobs found.</p>}

      <div id="job-list">
        {results.map((job) => (
          <JobCard
            key={job.id}
            title={job.title}
            company={job.company}
            applied={applications.some((a) => a.id === job.id)}
            onApply={() => apply(job)}
          />
        ))}
      </div>

      <Tracker applications={applications} />
    </main>
  );
}

