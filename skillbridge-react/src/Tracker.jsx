export default function Tracker({ applications }) {
  return (
    <section id="tracker">
      <h2>My Applications</h2>
      {applications.length === 0 && <p>You haven't applied to any jobs yet.</p>}
      <ul>
        {applications.map((job) => (
          <li key={job.id}>
            {job.title} at {job.company}: Applied
          </li>
        ))}
      </ul>
    </section>
  );
}