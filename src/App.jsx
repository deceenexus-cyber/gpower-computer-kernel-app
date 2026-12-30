import React, { useState } from 'react';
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
  { label: 'Total students', value: '128', change: '+12.8%', positive: true, icon: Users, note: 'vs. last month' },
  { label: 'Active courses', value: '12', change: '+2 new', positive: true, icon: BookOpen, note: 'this term' },
  { label: 'Attendance rate', value: '94.2%', change: '+4.6%', positive: true, icon: Activity, note: 'vs. last month' },
  { label: 'Fees collected', value: '₦2.4m', change: '+8.2%', positive: true, icon: Wallet, note: 'vs. last month' },
];

const learners = [
  { initials: 'AO', name: 'Amina Okafor', course: 'Graphics Design', date: 'Today, 09:12 AM', status: 'Present', color: 'rose' },
  { initials: 'DA', name: 'Daniel Adeyemi', course: 'Web Development', date: 'Today, 09:05 AM', status: 'Present', color: 'gold' },
  { initials: 'CO', name: 'Chiamaka Obi', course: 'Computer Basics', date: 'Today, 08:58 AM', status: 'Late', color: 'violet' },
  { initials: 'YM', name: 'Yusuf Mohammed', course: 'Data Analysis', date: 'Yesterday', status: 'Present', color: 'green' },
];

const bars = [36, 52, 43, 68, 55, 76, 62, 88, 70, 94, 78, 100];


function StudentWorkspace({ search }) {
  const starter = [
    { id: 'GK-1001', name: 'Amina Okafor', email: 'amina@example.com', phone: '08000000001', course: 'Graphics Design', status: 'Active' },
    { id: 'GK-1002', name: 'Daniel Adeyemi', email: 'daniel@example.com', phone: '08000000002', course: 'Web Development', status: 'Active' },
    { id: 'GK-1003', name: 'Chiamaka Obi', email: 'chiamaka@example.com', phone: '08000000003', course: 'Computer Basics', status: 'Active' },
    { id: 'GK-1004', name: 'Yusuf Mohammed', email: 'yusuf@example.com', phone: '08000000004', course: 'Data Analysis', status: 'Inactive' }
  ];
  const [students, setStudents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gpower_students_v1')) || starter; }
    catch { return starter; }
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

function App() {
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
          {active === "Students" ? <StudentWorkspace search={search} /> : <>
          <div className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot"/> CENTRE OVERVIEW</div><h1>Good afternoon, Admin<span>.</span></h1><p>Here’s what’s happening at your training centre today.</p></div>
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
              <div className="chart-summary"><strong>128</strong><span><ArrowUpRight size={14}/> 12.8% <small>vs last year</small></span></div>
              <div className="bar-chart" aria-label="Illustrative monthly enrolment chart">{bars.map((height, i) => <div className="bar-column" key={i}><div className={`bar ${i === 9 ? 'bar-highlight' : ''}`} style={{height: height + '%'}}/><span>{['J','F','M','A','M','J','J','A','S','O','N','D'][i]}</span></div>)}</div>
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
              {learners.filter(l => (l.name + l.course).toLowerCase().includes(search.toLowerCase())).map(person => <tr key={person.name}><td><div className="student-cell"><div className={`student-avatar ${person.color}`}>{person.initials}</div><strong>{person.name}</strong></div></td><td>{person.course}</td><td>{person.date}</td><td><span className={`status ${person.status.toLowerCase()}`}><i/>{person.status}</span></td></tr>)}
              {learners.filter(l => (l.name + l.course).toLowerCase().includes(search.toLowerCase())).length === 0 && <tr><td colSpan="4" className="empty-state">No matching demo records.</td></tr>}
            </tbody></table></div>
          </section>

          <footer className="footer"><span>© 2026 GPOWER COMPUTER KERNEL</span><span>Built for learning. Designed for growth.</span></footer>
          </>}
        </div>
      </main>
    </div>
  );
}

export default App;