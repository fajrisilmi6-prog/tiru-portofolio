function App() {
  const { profile, navItems, projects, highlights } = window.PORTFOLIO_DATA;
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navigation profile={profile} navItems={navItems} />
      <main>
        <Hero profile={profile} />
        <Portfolio projects={projects} />
        <KantorAI />
        <SystemsFeature profile={profile} highlights={highlights} />
        <About profile={profile} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
