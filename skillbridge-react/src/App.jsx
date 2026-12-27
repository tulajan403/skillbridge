import { useState, useEffect } from 'react';
import Navbar from './Navbar.jsx';
import Tracker from './Tracker.jsx';
import AuthForm from './AuthForm.jsx';
import PostJob from './PostJob.jsx';
import Profile from './Profile.jsx';
import Admin from './Admin.jsx';


const API = 'http://localhost:5000';
const PER_PAGE = 3;

function JobCard({ title, company, type, location, applied, onApply }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="job-card">
      <h3>{title}</h3>
      <p>{company}</p>
      <p>{type} · {location}</p>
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
  const [type, setType] = useState('');
  const [location, setLocation] = useState('');
  const [page, setPage] = useState(1);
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

  // Filtering: keep only the jobs that match all three choices
  const results = jobs.filter((job) =>
    job.title.toLowerCase().includes(search.toLowerCase()) &&
    (type === '' || job.type === type) &&
    (location === '' || job.location === location)
  );

  // Pagination: show only one page of the results
  const totalPages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const pageJobs = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Changing a filter takes you back to page 1
  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <main>
      <Navbar />
      <AuthForm onAuthChange={setToken} />
      {role === 'admin' && <Admin token={token} />}

      {role === 'recruiter' && (
        <PostJob token={token} onPosted={(job) => setJobs([...jobs, job])} />
      )}
      {token && <Profile key={token} token={token} />}
      <h2 id="jobs">Jobs and Internships</h2>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <input
          style={{ flex: 1 }}
          placeholder="Search job titles"
          value={search}
          onChange={(e) => changeFilter(setSearch, e.target.value)}
        />
        <select value={type} onChange={(e) => changeFilter(setType, e.target.value)}>
          <option value="">All types</option>
          <option>Internship</option>
          <option>Full-time</option>
        </select>
        <select value={location} onChange={(e) => changeFilter(setLocation, e.target.value)}>
          <option value="">All locations</option>
          <option>Remote</option>
          <option>On-site</option>
        </select>
      </div>
      {results.length === 0 && <p>No jobs found.</p>}

      <div id="job-list">
        {pageJobs.map((job) => (
          <JobCard
            key={job.id}
            title={job.title}
            company={job.company}
            type={job.type}
            location={job.location}
            applied={applications.some((a) => a.id === job.id)}
            onApply={() => apply(job)}
          />
        ))}
      </div>

      <p style={{ textAlign: 'center' }}>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        {' '}Page {page} of {totalPages}{' '}
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </p>

      <Tracker applications={applications} />
    </main>
  );
}
