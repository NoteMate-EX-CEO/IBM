const { useState, useEffect, useMemo } = React;
const { createRoot } = ReactDOM;
const { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } = ReactRouterDOM;

// Supabase client (optional). Uses window.__SUPABASE if provided.
const SUPA = (window.supabase && window.__SUPABASE && window.__SUPABASE.url && window.__SUPABASE.anonKey)
  ? window.supabase.createClient(window.__SUPABASE.url, window.__SUPABASE.anonKey)
  : null;

function useAuth() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unsub = () => {};
    (async () => {
      if (SUPA) {
        const { data } = await SUPA.auth.getSession();
        setUser(data?.session?.user || null);
        unsub = SUPA.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user || null);
        }).data.subscription.unsubscribe;
      } else {
        try { setUser(JSON.parse(localStorage.getItem('cf_user')) || null); } catch {}
      }
      setReady(true);
    })();
    return () => { try { unsub && unsub(); } catch {} };
  }, []);

  const login = async (email, password) => {
    if (SUPA) {
      const { error } = await SUPA.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return;
    }
    const u = { email, name: email.split('@')[0], id: Math.random().toString(36).slice(2) };
    localStorage.setItem('cf_user', JSON.stringify(u));
    setUser(u);
  };

  const signup = async (name, email, password) => {
    if (SUPA) {
      const { error } = await SUPA.auth.signUp({ email, password, options: { data: { name } } });
      if (error) throw error;
      return;
    }
    const u = { email, name, id: Math.random().toString(36).slice(2) };
    localStorage.setItem('cf_user', JSON.stringify(u));
    setUser(u);
  };

  const logout = async () => {
    if (SUPA) {
      await SUPA.auth.signOut();
    }
    localStorage.removeItem('cf_user');
    setUser(null);
  };
  return { user, ready, login, signup, logout };
}

const AuthContext = React.createContext(null);

function AuthProvider({ children }) {
  const auth = useAuth();
  const value = useMemo(() => auth, [auth.user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuthCtx() { return React.useContext(AuthContext); }

function ProtectedRoute({ children }) {
  const { user, ready } = useAuthCtx();
  const location = useLocation();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function Navbar() {
  const { user, logout } = useAuthCtx();
  const navigate = useNavigate();
  const onLogout = () => { logout(); navigate('/'); };
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-black/30 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand-500 shadow-glow grid place-items-center">
            <span className="text-xs font-extrabold">CF</span>
          </div>
          <span className="font-semibold tracking-tight">CollabFlow</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#how" className="hover:text-white transition">How it works</a>
          <a href="#faq" className="hover:text-white transition">FAQ</a>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/dashboard" className="px-3 py-2 rounded-md bg-white/10 hover:bg-white/15 border border-white/10">Dashboard</Link>
              <button onClick={onLogout} className="px-3 py-2 rounded-md bg-white/10 hover:bg-white/15 border border-white/10">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 rounded-md hover:bg-white/10">Login</Link>
              <Link to="/signup" className="px-3 py-2 rounded-md bg-brand-500 hover:bg-brand-400 text-slate-900 font-semibold shadow-glow">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Landing() {
  const navigate = useNavigate();
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-radial pointer-events-none"></div>
        <div className="absolute inset-0 opacity-[0.12]" style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)', backgroundSize:'24px 24px'}}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 mb-5">Made for hackathons</div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
                Discover people. Build faster.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-500 to-brand-300">Suggested workflows</span> that click.
              </h1>
              <p className="mt-5 text-slate-300/90 text-lg">CollabFlow helps you find teammates, map their strengths, and auto-suggest a clear path from idea to demo. Less chaos, more shipping.</p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button onClick={() => navigate('/signup')} className="px-5 py-3 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-900 font-semibold shadow-glow">Create your team</button>
                <button onClick={() => navigate('/login')} className="px-5 py-3 rounded-lg border border-white/10 hover:bg-white/10">I already have an account</button>
              </div>
              <div className="mt-6 flex items-center gap-4 text-sm text-slate-400">
                <div className="flex -space-x-2">
                  <div className="h-8 w-8 rounded-full bg-white/20 border border-white/20"></div>
                  <div className="h-8 w-8 rounded-full bg-white/20 border border-white/20"></div>
                  <div className="h-8 w-8 rounded-full bg-white/20 border border-white/20"></div>
                </div>
                <span>Trusted by 200+ weekend hackers</span>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-6 bg-brand-500/10 blur-3xl rounded-3xl"></div>
              <div className="relative p-6 rounded-2xl bg-white/5 border border-white/10 shadow-2xl">
                <div className="grid grid-cols-2 gap-4">
                  {['Teammate Finder','Skill Matrix','Idea Board','Workflow AI','Task Planner','Live Updates'].map((t,i)=> (
                    <div key={i} className="p-4 rounded-xl bg-black/40 border border-white/10">
                      <div className="h-10 w-10 rounded-lg bg-brand-500/20 grid place-items-center mb-3">
                        <div className="h-5 w-5 rounded bg-brand-400"></div>
                      </div>
                      <div className="font-semibold">{t}</div>
                      <div className="text-xs text-slate-400 mt-1">Click to explore</div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10">
                  <div className="text-sm text-slate-300">Suggested next steps</div>
                  <ul className="mt-2 space-y-2 text-sm">
                    <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-brand-400"></div>Invite teammates</li>
                    <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-brand-400"></div>Define roles & scope</li>
                    <li className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-brand-400"></div>Generate first sprint</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8">Why teams use CollabFlow</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {t:'Smart matching', d:'Find people by skills and vibe, not just keywords.'},
              {t:'Auto workflow', d:'We turn your idea into a clear, time-boxed plan.'},
              {t:'Beautiful dashboards', d:'See progress, blockers, and next actions at a glance.'},
            ].map((f,i)=> (
              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <div className="h-10 w-10 rounded-lg bg-brand-500/20 mb-3"></div>
                <div className="font-semibold text-lg">{f.t}</div>
                <div className="text-slate-400 mt-1 text-sm">{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="py-20 border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold">From idea to demo in hours</h2>
          <p className="mt-3 text-slate-400 max-w-2xl mx-auto">Create a team, add people, and let our workflow engine suggest steps that just make sense.</p>
          <div className="mt-10 grid md:grid-cols-3 gap-6 text-left">
            {['Create team','Add people','Ship'].map((s,i)=> (
              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-6xl font-black text-brand-500/40">{i+1}</div>
                <div className="font-semibold mt-2">{s}</div>
                <div className="text-slate-400 text-sm mt-1">We guide the flow so you focus on building.</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-16 border-t border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold">FAQ</h2>
          <div className="mt-6 space-y-4">
            {[
              ['Is this free for hackathons?','Yes.'],
              ['Do you integrate with GitHub?','Not in this demo but the UX is ready.'],
              ['Can I export tasks?','Yes, CSV or JSON in roadmap.'],
            ].map(([q,a],i)=> (
              <details key={i} className="rounded-xl bg-white/5 border border-white/10 p-4">
                <summary className="cursor-pointer font-medium">{q}</summary>
                <p className="text-slate-400 mt-2 text-sm">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div>© {new Date().getFullYear()} CollabFlow</div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-300">{label}</span>
      <input {...props} className={(props.className||'') + " mt-1 w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-500"} />
    </label>
  );
}

function AuthLayout({ title, children }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-4">
      <div className="w-full max-w-md p-8 rounded-2xl bg-white/5 border border-white/10 shadow-xl">
        <h1 className="text-2xl font-bold mb-2">{title}</h1>
        {children}
      </div>
    </div>
  );
}

function Login() {
  const { login, user, ready } = useAuthCtx();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { if (ready && user) navigate('/dashboard', { replace: true }); }, [user, ready]);
  const onSubmit = async (e) => {
    e.preventDefault(); setErr('');
    if (!email || !password) { setErr('Email and password are required'); return; }
    try {
      await login(email, password);
      const to = location.state?.from?.pathname || '/dashboard';
      navigate(to, { replace: true });
    } catch (ex) {
      setErr(ex.message || 'Login failed');
    }
  };
  return (
    <AuthLayout title="Welcome back">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input type="email" label="Email" placeholder="you@hack.dev" value={email} onChange={e=>setEmail(e.target.value)} />
        <Input type="password" label="Password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} />
        {err && <div className="text-sm text-rose-300">{err}</div>}
        <button type="submit" className="w-full px-4 py-3 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-900 font-semibold shadow-glow">Login</button>
      </form>
      <div className="mt-4 text-sm text-slate-400">New here? <Link to="/signup" className="text-brand-300 hover:text-brand-200">Create an account</Link></div>
    </AuthLayout>
  );
}

function Signup() {
  const { signup, user, ready } = useAuthCtx();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();
  useEffect(() => { if (ready && user) navigate('/dashboard', { replace: true }); }, [user, ready]);
  const onSubmit = async (e) => {
    e.preventDefault(); setErr('');
    if (!name || !email || !password) { setErr('All fields are required'); return; }
    try {
      await signup(name, email, password);
      navigate('/dashboard', { replace: true });
    } catch (ex) {
      setErr(ex.message || 'Signup failed');
    }
  };
  return (
    <AuthLayout title="Create your account">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input type="text" label="Name" placeholder="Ada Lovelace" value={name} onChange={e=>setName(e.target.value)} />
        <Input type="email" label="Email" placeholder="you@hack.dev" value={email} onChange={e=>setEmail(e.target.value)} />
        <Input type="password" label="Password" placeholder="At least 6 characters" value={password} onChange={e=>setPassword(e.target.value)} />
        {err && <div className="text-sm text-rose-300">{err}</div>}
        <button type="submit" className="w-full px-4 py-3 rounded-lg bg-brand-500 hover:bg-brand-400 text-slate-900 font-semibold shadow-glow">Sign up</button>
      </form>
      <div className="mt-4 text-sm text-slate-400">Already have an account? <Link to="/login" className="text-brand-300 hover:text-brand-200">Login</Link></div>
    </AuthLayout>
  );
}

function Badge({ children }) {
  return <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-slate-300">{children}</span>;
}

function Dashboard() {
  const { user } = useAuthCtx();
  const teammates = [
    { name: 'Alex', role: 'Frontend', skills: ['React','Tailwind','Vite'] },
    { name: 'Sam', role: 'Backend', skills: ['Node','Express','Prisma'] },
    { name: 'Rae', role: 'ML', skills: ['Python','Torch','LLMs'] },
  ];
  const tasks = [
    { t:'Setup repo & CI', s:'In Progress' },
    { t:'Auth & routing', s:'Done' },
    { t:'Suggest workflow engine', s:'Next' },
  ];
  const steps = [
    'Define team roles and scope',
    'Generate initial workflow and timeline',
    'Create tasks and assign owners',
    'Run a 2-hour build sprint',
  ];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hey {(user?.user_metadata?.name) || user?.name || user?.email?.split('@')[0]}, let’s ship.</h1>
          <p className="text-slate-400 mt-1">Your team space with suggested next steps.</p>
        </div>
        <Link to="/" className="px-4 py-2 rounded-md bg-white/5 border border-white/10 hover:bg-white/10">Go to Landing</Link>
      </div>

      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="font-semibold">Team</div>
              <button className="px-3 py-2 rounded-md bg-brand-500 hover:bg-brand-400 text-slate-900 font-semibold">Invite</button>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {teammates.map((m,i)=> (
                <div key={i} className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-xs text-slate-400">{m.role}</div>
                  <div className="mt-2 flex flex-wrap gap-2">{m.skills.map((s,si)=>(<Badge key={si}>{s}</Badge>))}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="font-semibold mb-4">Tasks</div>
            <div className="grid sm:grid-cols-3 gap-4">
              {tasks.map((k,i)=> (
                <div key={i} className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <div className="font-medium">{k.t}</div>
                  <div className="mt-2 text-xs">
                    <span className={"px-2 py-1 rounded bg-white/5 border border-white/10 " + (k.s==='Done'?'text-green-300':k.s==='In Progress'?'text-amber-300':'text-sky-300')}>{k.s}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="font-semibold mb-3">Suggested workflow</div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-300">
              {steps.map((s,i)=>(<li key={i}>{s}</li>))}
            </ol>
            <button className="mt-4 w-full px-4 py-2 rounded-md bg-brand-500 hover:bg-brand-400 text-slate-900 font-semibold">Generate sprint plan</button>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="font-semibold mb-2">Team sentiment</div>
            <div className="h-2 w-full rounded bg-white/10 overflow-hidden">
              <div className="h-full w-2/3 bg-brand-500"></div>
            </div>
            <div className="text-xs text-slate-400 mt-2">Optimistic</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
