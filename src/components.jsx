function WIBClock({ timeZone }) {
  const formatTime = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone,
    }).format(new Date());

  const [time, setTime] = React.useState(formatTime);

  React.useEffect(() => {
    const timer = setInterval(() => setTime(formatTime()), 20000);
    return () => clearInterval(timer);
  }, [timeZone]);

  return <span className="font-mono">{time} WIB</span>;
}

function Navigation({ profile, navItems }) {
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <React.Fragment>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 text-sm">
          <a href="#top" className="font-display text-lg font-bold tracking-tight" onClick={() => setIsOpen(false)}>
            {profile.shortName}
            <span className="text-accent">.</span>
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Utama">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="text-mute transition-colors hover:text-ink">
                {item.name}
              </a>
            ))}
          </nav>

          <div className="hidden font-mono text-xs text-mute md:block">
            Medan · <WIBClock timeZone={profile.timeZone} />
          </div>

          <button
            type="button"
            className="flex min-h-[44px] items-center gap-2 font-medium md:hidden"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsOpen((v) => !v)}
          >
            {isOpen ? "Tutup" : "Menu"}
            <span className="flex w-4 flex-col gap-[3px]" aria-hidden="true">
              <span className={`h-[1.5px] bg-ink transition-transform ${isOpen ? "translate-y-[2.25px] rotate-45" : ""}`}></span>
              <span className={`h-[1.5px] bg-ink transition-transform ${isOpen ? "-translate-y-[2.25px] -rotate-45" : ""}`}></span>
            </span>
          </button>
        </div>
      </header>

      {isOpen && (
        <nav
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-14 z-50 flex flex-col justify-between overflow-y-auto bg-paper px-5 pb-8 pt-4 md:hidden"
          aria-label="Mobile"
        >
          <div>
            {navItems.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                className="flex items-center justify-between border-b border-line py-5"
                onClick={() => setIsOpen(false)}
              >
                <span className="flex items-baseline gap-3">
                  <span className="w-5 font-mono text-[11px] text-mute">0{idx + 1}</span>
                  <span className="font-display text-3xl font-bold tracking-[-0.03em]">{item.name}</span>
                </span>
                <span className="text-mute" aria-hidden="true">→</span>
              </a>
            ))}
          </div>
          <div className="space-y-4 font-mono text-xs">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] w-full items-center justify-center border border-ink bg-ink px-5 py-3 text-paper"
            >
              GitHub Profile ↗
            </a>
            <div className="flex justify-between text-mute">
              <a href={profile.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
              <span>{profile.location}</span>
            </div>
          </div>
        </nav>
      )}
    </React.Fragment>
  );
}

function Hero({ profile }) {
  return (
    <section id="top" className="mx-auto max-w-6xl px-5 pb-14 pt-6 md:pb-24 md:pt-14">
      <div className="grid grid-cols-2 gap-y-1 border-b border-line pb-4 font-mono text-[11px] uppercase tracking-wider text-mute sm:flex sm:justify-between sm:text-xs">
        <span>Systems Architect // AI Engineer</span>
        <span className="text-right sm:text-left">{profile.location}</span>
        <span className="col-span-2 flex items-center gap-2 sm:col-span-1">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true"></span>
          Sistem berjalan di produksi
        </span>
      </div>

      <h1 className="font-display mt-6 text-[14vw] font-extrabold leading-[0.88] tracking-tight sm:text-[13vw] md:mt-10 md:text-[9rem] lg:text-[11rem]">
        Muhammad
        <br />
        Al-Fajri<span className="text-accent">.</span>
      </h1>

      <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-[1fr_auto] md:items-end md:gap-10">
        <div className="flex items-start gap-5 md:block md:max-w-xl">
          <img
            src={profile.photo}
            alt={`Foto ${profile.fullName}`}
            width="320"
            height="320"
            className="aspect-square w-24 shrink-0 rotate-2 border-[3px] border-white object-cover shadow-[0_12px_30px_-12px_rgba(0,0,0,0.35)] md:hidden"
          />
          <p className="text-lg leading-relaxed md:text-2xl md:leading-snug">
            AI Engineer yang membangun <strong>sistem otonom</strong>, gateway berperforma tinggi, dan infrastruktur tangguh — dari manajemen lab terpusat sampai routing LLM dengan fallback otomatis.
          </p>
        </div>

        <img
          src={profile.photo}
          alt=""
          aria-hidden="true"
          width="320"
          height="320"
          className="row-span-2 hidden aspect-[3/4] w-56 rotate-2 border-4 border-white object-cover shadow-[0_12px_30px_-12px_rgba(0,0,0,0.35)] transition-transform duration-500 hover:rotate-0 md:block"
        />

        <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
          <a
            href="#portfolio"
            className="inline-flex min-h-[44px] items-center justify-center border border-ink bg-ink px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:border-accent hover:bg-accent"
          >
            Lihat Karya ↓
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center border border-ink px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            GitHub Repositories ↗
          </a>
        </div>
      </div>
    </section>
  );
}

function Portfolio({ projects }) {
  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const [activeCat, setActiveCat] = React.useState("All");
  const [hovered, setHovered] = React.useState(null);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });

  const visible = activeCat === "All" ? projects : projects.filter((p) => p.category === activeCat);

  return (
    <section
      id="portfolio"
      className="scroll-mt-14 border-t border-ink py-16 md:py-28"
      onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-8 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div className="flex items-baseline gap-4">
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] md:text-5xl">Selected work</h2>
            <span className="font-mono text-xs text-mute">({String(visible.length).padStart(2, "0")})</span>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCat(cat);
                  setHovered(null);
                }}
                className={`min-h-[44px] border px-3 py-1.5 font-mono text-xs transition-colors ${
                  activeCat === cat
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-transparent text-mute hover:border-ink hover:text-ink"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <ul className="border-t border-ink" onMouseLeave={() => setHovered(null)}>
          {visible.map((p, idx) => (
            <li key={p.title} className="border-b border-line">
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setHovered(idx)}
                onFocus={() => setHovered(idx)}
                onBlur={() => setHovered(null)}
                className="group grid grid-cols-[2rem_1fr] gap-x-3 py-7 md:grid-cols-[3.5rem_1.1fr_1fr_auto] md:items-baseline md:gap-x-8 md:py-8"
              >
                <div className="col-span-2 mb-2 md:hidden">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-accent">{p.tagline}</span>
                </div>
                <span className="pt-1 font-mono text-xs text-mute md:pt-0 md:text-sm">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-[1.75rem] font-bold leading-tight tracking-[-0.03em] transition-[color,transform] duration-300 group-hover:translate-x-2 group-hover:text-accent md:text-4xl">
                    {p.title}
                  </h3>
                </div>
                <div className="col-start-2 mt-3 md:col-start-auto md:mt-0">
                  <p className="leading-relaxed text-mute">{p.description}</p>
                  <p className="mt-2 font-mono text-xs text-mute/80">{p.tech.join(" · ")}</p>
                </div>
                <span className="col-start-2 mt-3 font-mono text-xs text-mute md:col-start-auto md:mt-0 md:text-sm">
                  {p.year} ↗
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30 hidden w-80 transition-opacity duration-75 md:block"
          style={{
            opacity: hovered === null ? 0 : 1,
            transform: `translate(${pos.x + 24}px, ${pos.y - 120}px)`,
          }}
        >
          {visible.map((p, idx) => (
            <div
              key={p.title}
              className={`aspect-[16/10] w-full flex-col justify-between border border-ink p-6 shadow-2xl ${
                hovered === idx ? "flex" : "hidden"
              }`}
              style={{ backgroundColor: p.previewBg, color: "#F3F0E8" }}
            >
              <div className="font-mono text-xs uppercase tracking-wider opacity-75">{p.tagline}</div>
              <div>
                <h4 className="mb-1 font-display text-2xl font-bold">{p.title}</h4>
                <p className="text-xs leading-relaxed opacity-80">{p.description}</p>
              </div>
              <div className="font-mono text-[11px] opacity-70">
                {p.year} · {p.tech.join(" / ")}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function KantorAI() {
  const [live, setLive] = React.useState(false);
  return (
    <section id="kantor-ai" className="scroll-mt-14 border-t border-ink py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-mute">Side project · Playable</p>
            <h2 className="font-display mt-4 text-5xl font-bold tracking-tight sm:text-7xl md:text-8xl">
              Kantor<br />AI<span className="text-accent">.</span>
            </h2>
          </div>
          <div>
            <p className="leading-relaxed text-mute md:text-lg">
              Kantor isometrik yang berjalan mengikuti jam WIB. Lima karakter AI menjalani hari kerja penuh: absen, fokus, istirahat, sholat berjamaah, rapat, lalu pulang.
            </p>
            <a href="../kantor-ai/index.html" target="_blank" rel="noopener noreferrer" className="mt-7 flex min-h-[44px] w-full items-center justify-center border border-ink px-6 py-3.5 text-sm font-medium transition-colors hover:bg-ink hover:text-paper sm:inline-flex sm:w-auto">
              Buka Kantor Penuh ↗
            </a>
          </div>
        </div>
        <div className="relative mt-12 aspect-[3/4] w-full overflow-hidden border border-ink bg-[#9fd0ff] sm:aspect-[16/10] md:mt-16">
          <iframe
            src="../kantor-ai/index.html"
            title="Kantor AI Fajri, live"
            loading="lazy"
            className={`h-full w-full ${live ? "" : "pointer-events-none"}`}
            tabIndex={live ? 0 : -1}
          />
          {!live && (
            <button type="button" onClick={() => setLive(true)} className="group absolute inset-0 flex items-end justify-center bg-gradient-to-t from-ink/70 via-ink/0 to-ink/0 p-6 sm:items-center sm:bg-ink/0 sm:bg-none sm:hover:bg-ink/25" aria-label="Jalankan Kantor AI di sini">
              <span className="inline-flex items-center gap-2 bg-paper px-5 py-3 text-sm font-medium text-ink shadow-xl transition-transform group-hover:scale-105">▶ Klik untuk main</span>
            </button>
          )}
          {live && (
            <button type="button" onClick={() => setLive(false)} className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-ink/85 px-4 py-2 font-mono text-xs text-paper backdrop-blur sm:hidden">
              Selesai, lanjut scroll
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Contact({ profile }) {
  const [formData, setFormData] = React.useState({ name: "", email: "", message: "" });
  const [note, setNote] = React.useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Diskusi Proyek dari ${formData.name.trim()}`);
    const body = encodeURIComponent(
      `Nama: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setNote("Membuka aplikasi email default dengan draf pesan.");
  };

  const fieldClass = "mt-2 w-full border border-line bg-transparent px-3 py-3 text-ink outline-none transition-colors focus:border-ink";

  return (
    <section id="contact" className="scroll-mt-14 border-t border-line py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <p className="font-mono text-xs uppercase tracking-wider text-mute">Contact</p>
        <h2 className="font-display mt-4 text-[3.2rem] font-bold leading-[0.9] tracking-tight sm:text-7xl md:text-9xl">
          Let’s work<br />together<span className="text-accent">.</span>
        </h2>
        <a
          href={`mailto:${profile.email}`}
          className="mt-8 inline-block break-all font-display text-2xl font-bold tracking-tight underline decoration-2 underline-offset-8 transition-colors hover:text-accent md:text-4xl"
        >
          {profile.email}
        </a>

        <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <p className="max-w-sm text-lg leading-relaxed text-mute">
              Punya proyek sistem, kolaborasi AI, atau diskusi infrastruktur? Kirim draf lewat form atau hubungi langsung via WhatsApp.
            </p>
            <a href={profile.whatsapp} target="_blank" rel="noopener noreferrer" className="link-underline mt-5 inline-block text-lg font-medium">
              WhatsApp {profile.whatsappDisplay} ↗
            </a>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Nama
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className={fieldClass} />
              </label>
              <label className="block text-sm font-medium">
                Email
                <input type="email" name="email" value={formData.email} onChange={handleChange} required className={fieldClass} />
              </label>
            </div>
            <label className="block text-sm font-medium">
              Pesan
              <textarea name="message" rows="5" value={formData.message} onChange={handleChange} required className={`${fieldClass} resize-y`} />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center border border-ink bg-ink px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:border-accent hover:bg-accent sm:w-auto"
              >
                Buka Draf Email
              </button>
              {note && <p role="status" className="font-mono text-xs text-mute">{note}</p>}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer({ profile }) {
  return (
    <footer className="border-t border-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-mute sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {profile.fullName}. All rights reserved.</p>
        <div className="flex flex-wrap gap-5 font-mono text-xs">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="link-underline">GitHub</a>
          <a href={profile.instagram} target="_blank" rel="noopener noreferrer" className="link-underline">Instagram</a>
          <a href={profile.website} target="_blank" rel="noopener noreferrer" className="link-underline">Website Utama</a>
          <a href="#top" className="link-underline">Kembali ke atas ↑</a>
        </div>
      </div>
    </footer>
  );
}

function SystemsFeature({ profile, highlights }) {
  return (
    <section id="systems" className="scroll-mt-14 bg-ink py-16 text-paper md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-paper/50">Infrastructure · Autonomous Systems</p>
            <h2 className="font-display mt-4 text-4xl font-bold tracking-tight sm:text-6xl md:text-7xl">
              Gateway &amp; Lab<br />Ops Architecture<span className="text-accent">.</span>
            </h2>
          </div>
          <div>
            <p className="leading-relaxed text-paper/75 md:text-lg">
              Sistem otonom untuk beban operasional nyata: routing LLM dengan fallback otomatis, manajemen lab terpusat berbasis Cloudflare Workers, dan eksekusi agen zero-dependency.
            </p>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="mt-7 flex min-h-[44px] w-full items-center justify-center bg-accent px-6 py-3.5 text-sm font-medium text-paper transition-colors hover:bg-paper hover:text-ink sm:inline-flex sm:w-auto">
              Jelajahi Repositori GitHub ↗
            </a>
          </div>
        </div>
        <dl className="mt-12 grid grid-cols-1 gap-px overflow-hidden border border-paper/15 bg-paper/15 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {highlights.map((item) => (
            <div key={item.title} className="bg-ink p-5 md:p-6">
              <dt className="font-display text-lg font-bold">{item.title}</dt>
              <dd className="mt-2 text-xs leading-relaxed text-paper/60 md:text-sm">{item.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 font-mono text-xs text-paper/45">Stack: Go · TypeScript · Python · Cloudflare Workers · Tailscale · SQLite · Docker · Linux</p>
      </div>
    </section>
  );
}

function About({ profile }) {
  return (
    <section id="about" className="scroll-mt-14 py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">About</h2>
        <div className="mt-8 grid gap-10 md:mt-10 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <div>
            <p className="font-sans text-xl leading-snug md:text-3xl">
              AI Engineer &amp; Systems Architect dari Medan. Menggabungkan ketelitian pengembangan sistem tingkat rendah dengan fleksibilitas agen kecerdasan buatan otonom.
            </p>
            <blockquote className="mt-10 border-l-4 border-accent pl-6">
              <p className="font-display text-xl font-bold tracking-tight">“Semua di bawah ini jalan di produksi, bukan sekadar demo.”</p>
              <p className="mt-2 leading-relaxed text-mute">Aktif sebagai Kepala Lab Komputer, Operator Dapodik, serta pengajar Administrasi Sistem Jaringan dan Koding-AI di Medan.</p>
            </blockquote>
          </div>
          <dl className="self-start border-b border-line">
            <div className="grid gap-1 border-t border-line py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
              <dt className="pt-0.5 font-mono text-xs uppercase tracking-wider text-mute">Peran Utama</dt>
              <dd className="text-sm font-medium">AI Engineer · Kepala Lab · Guru ASJ</dd>
            </div>
            <div className="grid gap-1 border-t border-line py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
              <dt className="pt-0.5 font-mono text-xs uppercase tracking-wider text-mute">Stack Harian</dt>
              <dd className="text-sm text-mute">Go, TypeScript, Python, Cloudflare, Linux, Tailscale</dd>
            </div>
            <div className="grid gap-1 border-t border-line py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
              <dt className="pt-0.5 font-mono text-xs uppercase tracking-wider text-mute">Pendidikan</dt>
              <dd className="text-sm text-mute">S1 Teknik Informatika · Universitas Mikroskil</dd>
            </div>
            <div className="grid gap-1 border-t border-line py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
              <dt className="pt-0.5 font-mono text-xs uppercase tracking-wider text-mute">Kontak</dt>
              <dd className="text-sm">
                <a href={profile.instagram} target="_blank" rel="noopener noreferrer" className="link-underline">{profile.instagramHandle}</a>{", "}
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="link-underline">GitHub</a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
