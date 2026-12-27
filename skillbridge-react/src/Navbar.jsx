import { useState, useEffect } from 'react';

export default function Navbar() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <header>
      <h1>SkillBridge</h1>
      <nav>
        <a href="#jobs">Jobs</a> | <a href="#tracker">My Applications</a>
      </nav>
      <button onClick={() => setDark(!dark)}>
        {dark ? 'Light mode' : 'Dark mode'}
      </button>
    </header>
  );
}