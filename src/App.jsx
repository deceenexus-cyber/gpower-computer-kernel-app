import React, { useState } from 'react';
import { supabase } from './lib/supabase.js';
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, CalendarDays,
  BarChart3, ChevronDown, CircleHelp, Command, CreditCard,
  GraduationCap, LayoutDashboard, Menu, MoreHorizontal, Search, Settings,
  ShieldCheck, Sparkles, Users, Wallet, X, UserPlus, Pencil, Trash2, Save
} from 'lucide-react';

const navGroups = [
  { label: 'WORKSPACE', items: [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Students', icon: Users },
    { name: 'Courses', icon: BookOpen },
    { name: 'Instructors', icon: GraduationCap },
  ]},
  { label: 'MANAGEMENT', items: [
    { name: 'Attendance', icon: CalendarDays },
    { name: 'Payments', icon: Wallet },
    { name: 'Reports', icon: BarChart3 },
  ]},
  { label: 'INTELLIGENCE', items: [
    { name: 'AI Assistant', icon: Sparkles },
  ]},
];

const metrics = [
  { label: 'Total students', value: '0', change: 'No records', positive: true, icon: Users, note: 'registered' },
  { label: 'Active courses', value: '0', change: 'No records', positive: true, icon: BookOpen, note: 'created' },
  { label: 'Attendance rate', value: '—', change: 'No records', positive: true, icon: Activity, note: 'attendance entries' },
  { label: 'Fees collected', value: '₦0', change: 'No records', positive: true, icon: Wallet, note: 'payments recorded' },
];


function StudentWorkspace({ search }) {
  const [students, setStudents] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gpower_students_v1') || '[]');
      return saved.filter(s => !['GK-1001','GK-1002','GK-1003','GK-1004'].includes(s.id));
    } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', course: 'Computer Basics', status: 'Active' });
  const [feedback, setFeedback] = useState('');
  React.useEffect(() => { localStorage.setItem('gpower_students_v1', JSON.stringify(students)); }, [students]);
  const filtered = students.filter(s => (s.name + ' ' + s.email + ' ' + s.course + ' ' + s.id).toLowerCase().includes((search || '').toLowerCase()));
  const openNew = () => { setEditingId(null); setForm({ name: '', email: '', phone: '', course: 'Computer Basics', status: 'Active' }); setShowForm(true); };
  const openEdit = (s) => { setEditingId(s.id); setForm({ name: s.name, email: s.email || '', phone: s.phone, course: s.course, status: s.status }); setShowForm(true); };
  const saveStudent = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    if (editingId) {
      setStudents(old => old.map(s => s.id === editingId ? { ...s, ...form, name: form.name.trim() } : s));
      setFeedback('Student record updated.');
    } else {
      setStudents(old => [{ ...form, id: 'GK-' + String(Date.now()).slice(-6), name: form.name.trim() }, ...old]);
      setFeedback('New student registered.');
    }
    setShowForm(false);
  };
  const removeStudent = (id) => {
    if (window.confirm('Delete this student record? This cannot be undone.')) {
      setStudents(old => old.filter(s => s.id !== id));
      setFeedback('Student record deleted.');
    }
  };
  return (
    <div className="students-workspace">
      <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> LEARNER RECORDS</div><h1>Students<span>.</span></h1><p>Register and manage learners at GPower Computer Kernel.</p></div><button className="primary-action" onClick={openNew}><UserPlus size={16}/> Add student</button></div>
      {feedback && <div className="notice"><ShieldCheck size={17}/><span>{feedback}</span><button onClick={() => setFeedback('')}><X size={15}/></button></div>}
      <div className="student-stats">
        <article className="metric-card"><div className="metric-top"><span>Total registered</span><div className="metric-icon"><Users size={18}/></div></div><div className="metric-value">{students.length}</div><div className="metric-foot">All learner records</div></article>
        <article className="metric-card"><div className="metric-top"><span>Active learners</span><div className="metric-icon metric-icon-3"><Activity size={18}/></div></div><div className="metric-value">{students.filter(s => s.status === 'Active').length}</div><div className="metric-foot">Currently enrolled</div></article>
        <article className="metric-card"><div className="metric-top"><span>Inactive learners</span><div className="metric-icon metric-icon-2"><Users size={18}/></div></div><div className="metric-value">{students.filter(s => s.status === 'Inactive').length}</div><div className="metric-foot">Not currently active</div></article>
      </div>
      <section className="panel activity-panel"><div className="panel-heading activity-heading"><div><h2>All students</h2><p>{filtered.length} record(s) found</p></div><span className="local-label">LOCAL RECORDS</span></div>
        <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>COURSE</th><th>PHONE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
          {filtered.map(s => <tr key={s.id}><td><div className="student-cell"><div className="student-avatar rose">{s.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{s.name}</strong><div className="student-email">{s.email || 'No email added'}</div></div></div></td><td>{s.id}</td><td>{s.course}</td><td>{s.phone}</td><td><span className={'status ' + (s.status === 'Active' ? 'present' : 'late')}><i/>{s.status}</span></td><td><div className="row-actions"><button aria-label="Edit student" onClick={() => openEdit(s)}><Pencil size={15}/></button><button aria-label="Delete student" onClick={() => removeStudent(s.id)}><Trash2 size={15}/></button></div></td></tr>)}
          {filtered.length === 0 && <tr><td colSpan="6" className="empty-state">No matching student records.</td></tr>}
        </tbody></table></div>
      </section>
      <p className="storage-note"><ShieldCheck size={14}/> Saved on this device/browser for now. Cloud database sync comes next.</p>
      {showForm && <div className="modal-backdrop"><form className="student-modal" onSubmit={saveStudent}>
        <div className="modal-heading"><div><h2>{editingId ? 'Edit student' : 'Register a student'}</h2><p>Enter the learner details below.</p></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={19}/></button></div>
        <label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ada Okafor"/></label>
        <label>Email address <span>(optional)</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="student@example.com"/></label>
        <label>Phone number<input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="080..."/></label>
        <label>Course<select value={form.course} onChange={e => setForm({ ...form, course: e.target.value })}><option>Computer Basics</option><option>Graphics Design</option><option>Web Development</option><option>Data Analysis</option><option>Microsoft Office</option><option>Video Editing</option><option>Other</option></select></label>
        <label>Enrollment status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Inactive</option></select></label>
        <div className="modal-actions"><button type="button" className="secondary-action" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="primary-action"><Save size={15}/>{editingId ? 'Save changes' : 'Register student'}</button></div>
      </form></div>}
    </div>
  );
}


function OperationsWorkspace({ page }) {
  const [records,setRecords] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gpower_'+page.toLowerCase()+'_v1') || '[]');
      return saved.filter(r => !['CR-01','CR-02','CR-03','IN-01','IN-02'].includes(r.id));
    } catch { return []; }
  });
  const [formOpen,setFormOpen] = useState(false);
  const [draft,setDraft] = useState({});
  const [message,setMessage] = useState('');
  React.useEffect(() => { localStorage.setItem('gpower_'+page.toLowerCase()+'_v1',JSON.stringify(records)); },[records,page]);
  const config = {
    Courses:{desc:'Create and maintain the training programmes offered at your centre.',fields:[['name','Course name'],['duration','Duration'],['fee','Course fee (₦)']],headers:['COURSE','DURATION','FEE','ENROLLED']},
    Instructors:{desc:'Keep instructor profiles and teaching assignments organised.',fields:[['name','Instructor name'],['specialty','Specialty'],['phone','Phone number']],headers:['INSTRUCTOR','SPECIALTY','PHONE','STATUS']},
    Payments:{desc:'Record learner fee payments and keep a simple payment register.',fields:[['student','Student name'],['amount','Amount paid (₦)'],['method','Payment method']],headers:['STUDENT','AMOUNT','METHOD','DATE']},
    Attendance:{desc:'Record daily attendance for learners in your classes.',fields:[['student','Student name'],['course','Course']],headers:['STUDENT','COURSE','DATE','ATTENDANCE']}
  }[page];
  const save = e => {
    e.preventDefault();
    const row = {...draft,id:'GK-'+Date.now().toString().slice(-7),date:new Date().toLocaleDateString('en-NG')};
    setRecords(old=>[row,...old]); setDraft({}); setFormOpen(false); setMessage(page==='Payments'?'Payment recorded.':page==='Attendance'?'Attendance entry added.':page==='Courses'?'Course created.':'Instructor added.');
  };
  const mark = (id,status) => setRecords(old=>old.map(r=>r.id===id?{...r,status}:r));
  const remove = id => { if(window.confirm('Delete this record?')) setRecords(old=>old.filter(r=>r.id!==id)); };
  const money = n => '₦'+Number(n||0).toLocaleString('en-NG');
  if(page==='Reports') return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">CENTRE INSIGHTS</div><h1>Reports & Analytics<span>.</span></h1><p>Summary of the information currently saved in this browser.</p></div><button className="secondary-action" onClick={()=>window.print()}>Print report</button></div><div className="student-stats"><article className="metric-card"><div className="metric-top">Students registered</div><div className="metric-value">{(()=>{try{return JSON.parse(localStorage.getItem('gpower_students_v1')||'[]').length}catch{return 0}})()}</div></article><article className="metric-card"><div className="metric-top">Payments recorded</div><div className="metric-value">{(()=>{try{return JSON.parse(localStorage.getItem('gpower_payments_v1')||'[]').length}catch{return 0}})()}</div></article><article className="metric-card"><div className="metric-top">Total payments</div><div className="metric-value">{money((()=>{try{return JSON.parse(localStorage.getItem('gpower_payments_v1')||'[]').reduce((a,b)=>a+Number(b.amount||0),0)}catch{return 0}})())}</div></article></div><div className="panel report-note"><h2>Reporting note</h2><p>These summaries reflect entries stored on this device only. Once the secure cloud database is connected, reports can cover all authorised staff and devices.</p></div></div>;
  if(page==='Settings') return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">WORKSPACE PREFERENCES</div><h1>Settings<span>.</span></h1><p>Manage basic centre information shown in this workspace.</p></div></div><SettingsPanel/></div>;
  if(page==='AI Assistant') return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">GPOWER INTELLIGENCE</div><h1>AI Assistant<span>.</span></h1><p>Your future AI helper for training operations and learning support.</p></div></div><div className="panel ai-placeholder"><div className="ai-orb"><Sparkles size={27}/></div><h2>Your training-centre assistant</h2><p>The assistant interface is ready for the AI service connection. Live AI answers are not enabled yet because no provider key has been configured.</p><div className="ai-capabilities"><span>Course explanations</span><span>Learning support</span><span>Admin insights</span></div></div></div>;
  if(!config) return null;
  const columns = page==='Courses' ? ['name','duration','fee','students'] : page==='Instructors' ? ['name','specialty','phone','status'] : page==='Payments' ? ['student','amount','method','date'] : ['student','course','date','status'];
  return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">CENTRE MANAGEMENT</div><h1>{page}<span>.</span></h1><p>{config.desc}</p></div><button className="primary-action" onClick={()=>{setDraft({});setFormOpen(true)}}>{page==='Payments'?'Record payment':page==='Attendance'?'Add attendance':page==='Courses'?'Create course':'Add instructor'}</button></div>
    {message&&<div className="notice"><ShieldCheck size={16}/><span>{message}</span><button onClick={()=>setMessage('')}><X size={14}/></button></div>}
    <section className="panel activity-panel"><div className="panel-heading activity-heading"><div><h2>{page} register</h2><p>{records.length} record(s)</p></div><span className="local-label">LOCAL RECORDS</span></div><div className="table-wrap"><table><thead><tr>{config.headers.map(h=><th key={h}>{h}</th>)}<th>ACTIONS</th></tr></thead><tbody>{records.map(r=><tr key={r.id}>{columns.map(k=><td key={k}>{k==='fee'||k==='amount'?money(r[k]):k==='status'?<span className={'status '+(r[k]==='Present'||r[k]==='Active'?'present':'late')}><i/>{r[k]||'Pending'}</span>:r[k]||'—'}</td>)}<td><div className="row-actions">{page==='Attendance'&&<><button onClick={()=>mark(r.id,'Present')}>Present</button><button onClick={()=>mark(r.id,'Absent')}>Absent</button></>}<button onClick={()=>remove(r.id)} aria-label="Delete record"><Trash2 size={15}/></button></div></td></tr>)}{records.length===0&&<tr><td colSpan={config.headers.length+1} className="empty-state">No records yet. Use the button above to add the first one.</td></tr>}</tbody></table></div></section>
    <p className="storage-note"><ShieldCheck size={14}/> Saved locally in this browser. Cloud sync is a separate next step.</p>
    {formOpen&&<div className="modal-backdrop"><form className="student-modal" onSubmit={save}><div className="modal-heading"><div><h2>{page==='Payments'?'Record a payment':page==='Attendance'?'Add attendance':page==='Courses'?'Create a course':'Add instructor'}</h2><p>Complete the details to save this entry.</p></div><button type="button" className="icon-button" onClick={()=>setFormOpen(false)}><X size={18}/></button></div>{config.fields.map(([key,label])=><label key={key}>{label}<input required type={key==='fee'||key==='amount'?'number':'text'} min={key==='fee'||key==='amount'?'0':undefined} value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}<div className="modal-actions"><button type="button" className="secondary-action" onClick={()=>setFormOpen(false)}>Cancel</button><button className="primary-action" type="submit"><Save size={15}/>Save record</button></div></form></div>}
  </div>;
}
function SettingsPanel(){
 const [centre,setCentre]=useState(()=>{try{return JSON.parse(localStorage.getItem('gpower_settings')||'{"name":"GPower Computer Kernel","email":"","phone":"","address":""}')}catch{return {name:'GPower Computer Kernel',email:'',phone:'',address:''}}});
 const [saved,setSaved]=useState(false);
 const update=(k,v)=>setCentre(old=>({...old,[k]:v}));
 const save=e=>{e.preventDefault();localStorage.setItem('gpower_settings',JSON.stringify(centre));setSaved(true)};
 return <form className="panel settings-form" onSubmit={save}><h2>Centre profile</h2><p>Basic organisation details.</p>{[['name','Centre name'],['email','Contact email'],['phone','Phone number'],['address','Centre address']].map(([k,l])=><label key={k}>{l}<input value={centre[k]||''} onChange={e=>update(k,e.target.value)}/></label>)}<button className="primary-action" type="submit"><Save size={15}/> Save settings</button>{saved&&<span className="settings-saved">Settings saved on this device.</span>}</form>;
}

function Dashboard() {
  const [active, setActive] = useState('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const selectPage = (name) => {
    setActive(name);
    setSidebarOpen(false);
    if (name !== 'Overview') setNotice(name + ' workspace selected. Connect the database to load live records.');
    else setNotice('');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Command size={21} strokeWidth={2.4} /></div>
          <div><strong>GPOWER</strong><span>COMPUTER KERNEL</span></div>
          <button className="mobile-close icon-button" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">GK</div>
          <div className="workspace-copy"><strong>GPower Academy</strong><span>Administrator</span></div>
          <ChevronDown size={15} />
        </div>
        <nav className="navigation">
          {navGroups.map(group => <div className="nav-group" key={group.label}>
            <p className="nav-label">{group.label}</p>
            {group.items.map(item => {
              const Icon = item.icon;
              return <button key={item.name} className={`nav-item ${active === item.name ? 'active' : ''}`} onClick={() => selectPage(item.name)}>
                <Icon size={18} strokeWidth={1.8}/><span>{item.name}</span>
                {item.name === 'AI Assistant' && <span className="new-tag">NEW</span>}
              </button>;
            })}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card"><div className="support-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Get help setting up your workspace.</p><button onClick={() => setNotice('Support centre will be available soon.')}>Visit help centre <span>↗</span></button></div>
          <button className="nav-item settings-link" onClick={() => selectPage('Settings')}><Settings size={18}/><span>Settings</span></button>
          <div className="profile-row"><div className="profile-avatar">DN</div><div className="profile-copy"><strong>Centre Admin</strong><span>Administrator</span></div><MoreHorizontal size={19}/></div>
        </div>
      </aside>

      {sidebarOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21}/></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          </div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice('You are all caught up on notifications.')}><Bell size={19}/><i /></button>
            <div className="top-avatar">DN</div>
          </div>
        </header>

        <div className="content">
          {active === "Students" ? <StudentWorkspace search={search} /> : ["Courses","Instructors","Attendance","Payments","Reports","AI Assistant","Settings"].includes(active) ? <OperationsWorkspace page={active} /> : <>
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot"/> CENTRE OVERVIEW</div><h1>Good afternoon, Admin<span>.</span></h1><p>Your centre activity and records will appear here.</p></div>
            <button className="date-pill"><CalendarDays size={16}/> December 30, 2026 <ChevronDown size={14}/></button>
          </div>

          {notice && <div className="notice"><ShieldCheck size={17}/><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}

          <section className="metric-grid">
            {metrics.map((metric, i) => {
              const Icon = metric.icon;
              return <article className="metric-card" key={metric.label}>
                <div className="metric-top"><span>{metric.label}</span><div className={`metric-icon metric-icon-${i}`}><Icon size={18}/></div></div>
                <div className="metric-value">{metric.value}</div>
                <div className="metric-foot"><span className="trend"><ArrowUpRight size={14}/>{metric.change}</span><span>{metric.note}</span></div>
              </article>;
            })}
          </section>

          <section className="middle-grid">
            <article className="panel enrollment-panel">
              <div className="panel-heading"><div><h2>Enrolment overview</h2><p>Student registrations through the year</p></div><button className="select-period">This year <ChevronDown size={14}/></button></div>
              <div className="chart-summary"><strong>0</strong><span>No enrolment data yet</span></div>
<div className="chart-empty">Your enrolment chart will appear here when real student registrations are added.</div>
            </article>
            <article className="panel quick-panel">
              <div className="panel-heading"><div><h2>Quick actions</h2><p>Shortcuts to common tasks</p></div></div>
              <div className="quick-actions">
                <button onClick={() => selectPage('Students')}><span className="quick-icon red"><Users size={18}/></span><span><strong>Add a student</strong><small>Register a new learner</small></span><span className="quick-arrow">↗</span></button>
                <button onClick={() => selectPage('Courses')}><span className="quick-icon amber"><BookOpen size={18}/></span><span><strong>Create a course</strong><small>Set up a training programme</small></span><span className="quick-arrow">↗</span></button>
                <button onClick={() => selectPage('Payments')}><span className="quick-icon green"><CreditCard size={18}/></span><span><strong>Record a payment</strong><small>Update a learner’s fees</small></span><span className="quick-arrow">↗</span></button>
              </div>
            </article>
          </section>

          <section className="panel activity-panel">
            <div className="panel-heading activity-heading"><div><h2>Recent student activity</h2><p>A snapshot of the latest learner updates</p></div><button className="text-action" onClick={() => selectPage('Students')}>View all students <span>→</span></button></div>
            <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>LAST ACTIVITY</th><th>STATUS</th></tr></thead><tbody>
<tr><td colSpan="4" className="empty-state">No student activity yet. Register a learner to get started.</td></tr>
            </tbody></table></div>
          </section>

          <footer className="footer"><span>© 2026 GPOWER COMPUTER KERNEL</span><span>Built for learning. Designed for growth.</span></footer>
          </>}
        </div>
      </main>
    </div>
  );
}


function App() {
  const [session,setSession]=useState(null);
  const [checking,setChecking]=useState(true);
  const [signup,setSignup]=useState(false);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [fullName,setFullName]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  React.useEffect(()=>{
    if(!supabase){setChecking(false);setError('Cloud connection is not configured. Please contact the administrator.');return;}
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setChecking(false);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
    return ()=>subscription.unsubscribe();
  },[]);
  const submit=async(e)=>{
    e.preventDefault();setBusy(true);setError('');
    try{
      if(signup){
        const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:fullName}}});
        if(error)throw error;
        if(!data.session)setError('Account created. Check your email to confirm, then sign in.');
      }else{
        const {error}=await supabase.auth.signInWithPassword({email,password});
        if(error)throw error;
      }
    }catch(err){setError(err.message||'Authentication failed.');}
    finally{setBusy(false);}
  };
  if(checking)return <div className="auth-screen"><div className="auth-loading">Connecting securely to GPOWER…</div></div>;
  if(!session)return <div className="auth-screen"><form className="auth-card" onSubmit={submit}>
    <div className="auth-brand"><div className="auth-brand-mark"><Command size={22}/></div><div><strong>GPOWER</strong><div style={{fontSize:9,letterSpacing:2,color:'#93878a'}}>COMPUTER KERNEL</div></div></div>
    <h1>{signup?'Create administrator account':'Welcome back'}</h1><p>{signup?'Create your secure centre administrator login.':'Sign in to access your training-centre dashboard.'}</p>
    {signup&&<label>Full name<input required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Administrator name"/></label>}
    <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label>
    <label>Password<input required minLength="8" type="password" autoComplete={signup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
    {error&&<div className="auth-error">{error}</div>}
    <button className="auth-submit" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button>
    <button type="button" className="auth-switch" onClick={()=>{setSignup(!signup);setError('');}}> {signup?'Already have an account? Sign in':'New to GPOWER? Create administrator account'} </button>
  </form></div>;
  return <><Dashboard/><button onClick={()=>supabase.auth.signOut()} style={{position:'fixed',right:18,bottom:16,zIndex:50,border:'1px solid #eadde0',background:'#fff',color:'#8d2438',borderRadius:8,padding:'9px 13px',fontSize:11,fontWeight:700,boxShadow:'0 3px 12px #32151a12'}}>Sign out</button></>;
}

export default App;