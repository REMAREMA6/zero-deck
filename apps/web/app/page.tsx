const capabilities = [
  {
    number: '01',
    title: 'File scan',
    description: 'Check a file you choose against known threats. The file stays on your device.',
    state: 'Runs on your device',
  },
  {
    number: '02',
    title: 'Quarantine',
    description: 'Lock a bad file away, then restore or delete it when you decide.',
    state: 'Encrypted on your device',
  },
  {
    number: '03',
    title: 'Website checks',
    description: "Check one web address against Cloudflare's malware and phishing list.",
    state: 'Pro accounts',
  },
];

export default function HomePage() {
  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="/">
          <span className="wordmark-mark" aria-hidden="true">
            Z
          </span>
          <span>zerodeck</span>
        </a>
        <div className="topbar-actions">
          <a className="topbar-action" href="/login">
            Sign in
          </a>
          <a className="topbar-action" href="/register">
            Create account
          </a>
        </div>
      </header>
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">PERSONAL SECURITY WORKSPACE</p>
        <h1 id="hero-title">
          See clearly.
          <br />
          Stay in control.
        </h1>
        <p className="hero-copy">
          Security checks should explain what they know, what they do not know, and what happens
          next.
        </p>
        <a className="hero-action" href="/security">
          Open security workspace
        </a>
      </section>
      <section className="capability-section" aria-labelledby="capability-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR TOOLS</p>
            <h2 id="capability-title">Core capabilities</h2>
          </div>
          <span className="section-count">03 TOOLS</span>
        </div>
        <div className="capability-grid">
          {capabilities.map((capability) => (
            <article className="capability-card" key={capability.number}>
              <span className="card-number">{capability.number}</span>
              <h3>{capability.title}</h3>
              <p>{capability.description}</p>
              <div className="card-state">
                <span className="state-dot" aria-hidden="true" />
                <span>{capability.state}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
      <footer className="footer">
        <span>ZERO DECK</span>
        <span>Checks are not guarantees of safety.</span>
      </footer>
    </main>
  );
}
