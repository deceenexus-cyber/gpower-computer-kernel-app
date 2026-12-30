import React, { useState } from 'react';
import { supabase } from './lib/supabase.js';
import { Html5Qrcode } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getRows, insertRow, updateRow, deleteRow, getCentreSettings, saveCentreSettings } from './lib/gpowerData.js';
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, CalendarDays,
  BarChart3, ChevronDown, CircleHelp, Command, CreditCard,
  GraduationCap, LayoutDashboard, Menu, MoreHorizontal, Search, Settings, Award,
  ShieldCheck, Sparkles, Users, Wallet, X, UserPlus, Pencil, Trash2, Save, Eye, Printer
} from 'lucide-react';

const navGroups = [
  { label: 'WORKSPACE', items: [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Students', icon: Users },
    { name: 'Certificates', icon: Award },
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


function AttendanceQrScanner({ onScan, onClose }) {
  const [error,setError]=useState('');
  const [starting,setStarting]=useState(true);
  React.useEffect(()=>{
    const scanner=new Html5Qrcode('gpower-qr-reader');
    let active=true;
    scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:230,height:230}},async decoded=>{
      if(!active)return;
      active=false;
      try{await scanner.stop();}catch{}
      onScan(decoded);
    },()=>{}).then(()=>{if(active)setStarting(false);}).catch(e=>{if(active){setError(e.message||'Camera could not start. Check camera permission and try again.');setStarting(false);}});
    return ()=>{active=false;if(scanner.isScanning)scanner.stop().catch(()=>{});};
  },[]);
  return <div className="modal-backdrop"><section className="student-modal qr-scanner-modal"><div className="modal-heading"><div><h2>Scan student ID</h2><p>Point the camera at the QR code on the learner's GPOWER ID card.</p></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div><div id="gpower-qr-reader" className="qr-reader"></div>{starting&&!error&&<p className="scanner-hint">Starting camera…</p>}{error&&<div className="auth-error">{error}</div>}<div className="modal-actions"><button className="secondary-action" onClick={onClose}>Cancel scan</button></div></section></div>;
}


function printStudentIdCard(student, logo, template, qr, onError) {
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const w=window.open('','_blank');
  if(!w){onError('Your browser blocked the print window. Allow pop-ups for this site, then try again.');return;}
  const theme=template==='premium'?'premium':template==='modern'?'modern':'classic';
  const frontPhoto=student.photoUrl?'<img class="photo" src="'+esc(student.photoUrl)+'" alt="Student photograph">':'<div class="photo"></div>';
  const logoHtml=logo?'<img class="logo" src="'+esc(logo)+'" alt="Centre logo">':'';
  const front='<article class="card '+theme+'"><header class="brand">'+logoHtml+'<div><b>GPOWER</b><small>COMPUTER KERNEL</small></div></header><main class="front"><div>'+frontPhoto+'</div><div class="info"><h2>'+esc(student.name)+'</h2><strong class="role">STUDENT</strong><dl><dt>STUDENT ID</dt><dd>'+esc(student.student_code||student.id.slice(0,8).toUpperCase())+'</dd><dt>COURSE</dt><dd>'+esc(student.course)+'</dd><dt>PHONE</dt><dd>'+esc(student.phone||'Not provided')+'</dd><dt>STATUS</dt><dd>'+esc(student.status)+'</dd></dl></div></main><footer>OFFICIAL STUDENT IDENTITY CARD</footer></article>';
  const back='<article class="card '+theme+'"><header class="backhead"><b>GPOWER COMPUTER KERNEL</b><small>GPCK · STUDENT ID</small></header><main class="back"><div class="qr">'+qr+'<small>SCAN FOR ID VERIFICATION &amp; ATTENDANCE</small></div><div class="return"><b>IF FOUND, PLEASE RETURN</b><p>This card is the property of GPOWER COMPUTER KERNEL (GPCK). If found, kindly return it to the training centre or call:</p><strong>08163392489</strong><strong>09114281463</strong><small>Thank you for your cooperation.</small></div></main><footer>PROPERTY OF GPOWER COMPUTER KERNEL</footer></article>';
  w.document.open();
  w.document.write('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>GPCK Student ID</title><style>*{box-sizing:border-box}body{margin:0;background:#eee;font-family:Arial,sans-serif;color:#30262a}.toolbar{position:sticky;top:0;background:#fff;padding:12px;text-align:center;box-shadow:0 2px 8px #0002;z-index:2}.toolbar button{background:#a71930;color:#fff;border:0;border-radius:7px;padding:12px 22px;font-size:16px;font-weight:700}.toolbar p{font-size:12px;margin:8px 0 0}.print-page{width:297mm;height:210mm;background:#fff;margin:14px auto;display:flex;align-items:center;justify-content:center;gap:8mm;page-break-after:always;break-after:page}.print-page:last-of-type{page-break-after:auto;break-after:auto}.card{width:85.6mm;height:54mm;padding:3mm;border:1px solid #9e233c;border-radius:2.5mm;background:#fff;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between}.brand{display:flex;align-items:center;justify-content:center;gap:2mm;border-bottom:1px solid #eadde0;padding-bottom:1.5mm;color:#9e233c}.brand b{display:block;font-size:11pt}.brand small{display:block;font-size:5pt;letter-spacing:1px}.logo{width:10mm;height:8mm;object-fit:contain}.front{display:flex;align-items:flex-start;gap:2.5mm;flex:1;padding-top:2mm}.photo{width:20mm;height:26mm;object-fit:cover;border:1px solid #eadde0;border-radius:1mm}.info{flex:1;min-width:0}.info h2{font-size:9pt;line-height:1.15;margin:0 0 1mm;overflow-wrap:anywhere}.role{font-size:5pt;color:#a71930;letter-spacing:1px}.info dl{display:grid;grid-template-columns:17mm 1fr;gap:1mm;margin:2mm 0 0;font-size:5.5pt}.info dt{font-weight:bold;color:#8d7e82}.info dd{margin:0;font-weight:bold;overflow-wrap:anywhere}.card footer{text-align:center;font-size:4.5pt;letter-spacing:1px;color:#9b858b}.backhead{text-align:center;color:#9e233c;border-bottom:1px solid #eadde0;padding-bottom:1.5mm}.backhead b{display:block;font-size:9pt}.backhead small{display:block;font-size:5pt;letter-spacing:1px;margin-top:1mm}.back{display:flex;align-items:center;gap:2mm;flex:1;padding:2mm 0}.qr{width:31mm;flex:none;text-align:center}.qr svg{display:block;width:27mm;height:27mm;margin:auto}.qr small{display:block;font-size:4pt;font-weight:bold;margin-top:1mm}.return{flex:1;min-width:0}.return>b{font-size:6.5pt;color:#a71930}.return p{font-size:5.5pt;line-height:1.3;margin:1.5mm 0}.return strong{display:block;font-size:7pt;margin:1mm 0}.return small{display:block;font-size:4.5pt;margin-top:1mm;color:#88777c}.premium{background:#321c25;color:#fff;border:1.5px solid #c9a45e}.premium .brand,.premium .backhead{color:#e7ca88;border-color:#795265}.premium .brand small,.premium .info dt,.premium footer,.premium .return p,.premium .return small{color:#e0cbd1}.premium .info dd,.premium .return strong{color:#fff}.premium .role,.premium .return>b{color:#e7ca88}.modern{border-radius:0;border-top:2mm solid #a71930}.modern .brand,.modern .backhead{color:#a71930}@media screen{.print-page{box-shadow:0 2px 12px #0002}}@page{size:A4 landscape;margin:0}@media print{body{background:#fff}.toolbar{display:none}.print-page{margin:0;width:297mm;height:210mm;box-shadow:none;gap:8mm}.card{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div class="toolbar"><button onclick="window.print()">Print front &amp; back</button><p>One A4 landscape page: front and back side by side. Print at 100% scale.</p></div><section class="print-page">'+front+''+back+'</section></body></html>');
  w.document.close();
}


function printBulkStudentIds(students, logo, template, onError) {
  if (!students.length) { onError('There are no students to print.'); return; }
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const w=window.open('','_blank');
  if(!w){onError('Your browser blocked the print window. Allow pop-ups for this site, then try again.');return;}
  const theme=template==='premium'?'premium':template==='modern'?'modern':'classic';
  const sheets=students.map(student=>{
    const qr=student.qr_token?renderToStaticMarkup(<QRCodeSVG value={'GPOWER-STUDENT:'+student.qr_token} size={112} level="H"/>):'';
    const photo=student.photoUrl?'<img class="photo" src="'+esc(student.photoUrl)+'" alt="Student photograph">':'<div class="photo"></div>';
    const logoHtml=logo?'<img class="logo" src="'+esc(logo)+'" alt="Centre logo">':'';
    const front='<article class="card '+theme+'"><header class="brand">'+logoHtml+'<div><b>GPOWER</b><small>COMPUTER KERNEL</small></div></header><main class="front"><div>'+photo+'</div><div class="info"><h2>'+esc(student.name)+'</h2><strong class="role">STUDENT</strong><dl><dt>STUDENT ID</dt><dd>'+esc(student.student_code||student.id.slice(0,8).toUpperCase())+'</dd><dt>COURSE</dt><dd>'+esc(student.course)+'</dd><dt>PHONE</dt><dd>'+esc(student.phone||'Not provided')+'</dd><dt>STATUS</dt><dd>'+esc(student.status)+'</dd></dl></div></main><footer>OFFICIAL STUDENT IDENTITY CARD</footer></article>';
    const back='<article class="card '+theme+'"><header class="backhead"><b>GPOWER COMPUTER KERNEL</b><small>GPCK · STUDENT ID</small></header><main class="back"><div class="qr">'+qr+'<small>SCAN FOR ID VERIFICATION &amp; ATTENDANCE</small></div><div class="return"><b>IF FOUND, PLEASE RETURN</b><p>This card is the property of GPOWER COMPUTER KERNEL (GPCK). If found, kindly return it to the training centre or call:</p><strong>08163392489</strong><strong>09114281463</strong><small>Thank you for your cooperation.</small></div></main><footer>PROPERTY OF GPOWER COMPUTER KERNEL</footer></article>';
    return '<section class="print-page">'+front+back+'</section>';
  }).join('');
  const styles='*{box-sizing:border-box}body{margin:0;background:#eee;font-family:Arial,sans-serif;color:#30262a}.toolbar{position:sticky;top:0;background:#fff;padding:12px;text-align:center;box-shadow:0 2px 8px #0002;z-index:2}.toolbar button{background:#a71930;color:#fff;border:0;border-radius:7px;padding:12px 22px;font-size:16px;font-weight:700}.toolbar p{font-size:12px;margin:8px 0 0}.print-page{width:297mm;height:210mm;background:#fff;margin:14px auto;display:flex;align-items:center;justify-content:center;gap:8mm;page-break-after:always;break-after:page}.card{width:85.6mm;height:54mm;padding:3mm;border:1px solid #9e233c;border-radius:2.5mm;background:#fff;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between}.brand{display:flex;align-items:center;justify-content:center;gap:2mm;border-bottom:1px solid #eadde0;padding-bottom:1.5mm;color:#9e233c}.brand b{display:block;font-size:11pt}.brand small{display:block;font-size:5pt;letter-spacing:1px}.logo{width:10mm;height:8mm;object-fit:contain}.front{display:flex;align-items:flex-start;gap:2.5mm;flex:1;padding-top:2mm}.photo{width:20mm;height:26mm;object-fit:cover;border:1px solid #eadde0;border-radius:1mm}.info{flex:1;min-width:0}.info h2{font-size:9pt;line-height:1.15;margin:0 0 1mm;overflow-wrap:anywhere}.role{font-size:5pt;color:#a71930;letter-spacing:1px}.info dl{display:grid;grid-template-columns:17mm 1fr;gap:1mm;margin:2mm 0 0;font-size:5.5pt}.info dt{font-weight:bold;color:#8d7e82}.info dd{margin:0;font-weight:bold;overflow-wrap:anywhere}.card footer{text-align:center;font-size:4.5pt;letter-spacing:1px;color:#9b858b}.backhead{text-align:center;color:#9e233c;border-bottom:1px solid #eadde0;padding-bottom:1.5mm}.backhead b{display:block;font-size:9pt}.backhead small{display:block;font-size:5pt;letter-spacing:1px;margin-top:1mm}.back{display:flex;align-items:center;gap:2mm;flex:1;padding:2mm 0}.qr{width:31mm;flex:none;text-align:center}.qr svg{display:block;width:27mm;height:27mm;margin:auto}.qr small{display:block;font-size:4pt;font-weight:bold;margin-top:1mm}.return{flex:1;min-width:0}.return>b{font-size:6.5pt;color:#a71930}.return p{font-size:5.5pt;line-height:1.3;margin:1.5mm 0}.return strong{display:block;font-size:7pt;margin:1mm 0}.return small{display:block;font-size:4.5pt;margin-top:1mm;color:#88777c}.premium{background:#321c25;color:#fff;border:1.5px solid #c9a45e}.premium .brand,.premium .backhead{color:#e7ca88;border-color:#795265}.premium .brand small,.premium .info dt,.premium footer,.premium .return p,.premium .return small{color:#e0cbd1}.premium .info dd,.premium .return strong{color:#fff}.premium .role,.premium .return>b{color:#e7ca88}.modern{border-radius:0;border-top:2mm solid #a71930}.modern .brand,.modern .backhead{color:#a71930}@page{size:A4 landscape;margin:0}@media print{body{background:#fff}.toolbar{display:none}.print-page{margin:0;width:297mm;height:210mm;gap:8mm}.card{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  w.document.open();
  w.document.write('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>GPCK Bulk Student IDs</title><style>'+styles+'</style></head><body><div class="toolbar"><button onclick="window.print()">Print all '+students.length+' ID(s)</button><p>Each student gets one A4 landscape sheet with front and back side by side. Print at 100% scale.</p></div>'+sheets+'</body></html>');
  w.document.close();
}

function StudentWorkspace({ search, userId }) {
  const [students,setStudents]=useState([]), [courses,setCourses]=useState([]);
  const [showForm,setShowForm]=useState(false), [editingId,setEditingId]=useState(null);
  const [form,setForm]=useState({name:'',email:'',phone:'',date_of_birth:'',course_id:'',status:'active'});
  const [photoFile,setPhotoFile]=useState(null), [photoPreview,setPhotoPreview]=useState('');
  const [feedback,setFeedback]=useState(''), [busy,setBusy]=useState(false), [activeProfile,setActiveProfile]=useState(null), [centreLogo,setCentreLogo]=useState(''), [cardTemplate,setCardTemplate]=useState('classic');
  const [bulkOpen,setBulkOpen]=useState(false), [bulkBusy,setBulkBusy]=useState(false), [bulkRows,setBulkRows]=useState([{name:'',email:'',phone:'',date_of_birth:'',course_id:'',status:'active'}]);
  const load=async()=>{try{const [s,c]=await Promise.all([getRows('students',userId,'*,courses(name)'),getRows('courses',userId)]);const withPhotos=await Promise.all(s.map(async x=>{let photoUrl='';if(x.photo_path){const {data,error}=await supabase.storage.from('student-passports').createSignedUrl(x.photo_path,3600);if(error)throw new Error('Passport photo could not be loaded: '+error.message);photoUrl=data?.signedUrl||'';}return {...x,photoUrl,name:x.full_name,course:x.courses?.name||'Unassigned',status:x.status[0].toUpperCase()+x.status.slice(1)};}));setStudents(withPhotos);setCourses(c);}catch(e){setFeedback(e.message||'Unable to load student records.');}};
  React.useEffect(()=>{load();getCentreSettings(userId).then(async row=>{if(row?.logo_path){const {data,error}=await supabase.storage.from('student-passports').createSignedUrl(row.logo_path,3600);if(!error)setCentreLogo(data?.signedUrl||'');}}).catch(()=>{});},[userId]);
  const filtered=students.filter(s=>(s.name+' '+s.email+' '+s.course+' '+(s.student_code||'')).toLowerCase().includes((search||'').toLowerCase()));
  const openNew=()=>{setEditingId(null);setForm({name:'',email:'',phone:'',date_of_birth:'',course_id:'',status:'active'});setPhotoFile(null);setPhotoPreview('');setShowForm(true);};
  const openEdit=s=>{setEditingId(s.id);setForm({name:s.name,email:s.email||'',phone:s.phone||'',date_of_birth:s.date_of_birth||'',course_id:s.course_id||'',status:s.status.toLowerCase()});setPhotoFile(null);setPhotoPreview(s.photoUrl||'');setShowForm(true);};
  const saveStudent=async e=>{e.preventDefault();setBusy(true);try{const payload={full_name:form.name.trim(),email:form.email||null,phone:form.phone||null,date_of_birth:form.date_of_birth||null,course_id:form.course_id||null,status:form.status,enrollment_date:editingId?undefined:new Date().toISOString().slice(0,10)};let student;if(editingId){delete payload.enrollment_date;student=await updateRow('students',userId,editingId,payload);}else student=await insertRow('students',userId,payload);if(photoFile){const ext=photoFile.type==='image/png'?'png':photoFile.type==='image/webp'?'webp':'jpg';const path=userId+'/'+student.id+'/'+Date.now()+'.'+ext;const {error:uploadError}=await supabase.storage.from('student-passports').upload(path,photoFile,{upsert:false,contentType:photoFile.type,cacheControl:'0'});if(uploadError)throw new Error('Passport upload failed: '+uploadError.message);const saved=await updateRow('students',userId,student.id,{photo_path:path});if(saved.photo_path!==path)throw new Error('The photo uploaded, but its record could not be linked. Please try again.');}setShowForm(false);setPhotoFile(null);setPhotoPreview('');setFeedback(editingId?'Student updated in cloud.':'Student registered in cloud.');await load();}catch(e){setFeedback(e.message||'Unable to save student.');}finally{setBusy(false);}};
  const addBulkRow=()=>setBulkRows(rows=>[...rows,{name:'',email:'',phone:'',date_of_birth:'',course_id:'',status:'active',photoFile:null,photoPreview:''}]);
  const updateBulkRow=(index,key,value)=>setBulkRows(rows=>rows.map((row,i)=>i===index?{...row,[key]:value}:row));
  const saveBulkStudents=async()=>{
    const rows=bulkRows.map(r=>({...r,name:r.name.trim(),email:r.email.trim(),phone:r.phone.trim()})).filter(r=>r.name);
    if(!rows.length){setFeedback('Enter at least one student name before saving.');return;}
    setBulkBusy(true);
    let saved=0;
    try{
      for(const row of rows){
        const student=await insertRow('students',userId,{full_name:row.name,email:row.email||null,phone:row.phone||null,date_of_birth:row.date_of_birth||null,course_id:row.course_id||null,status:row.status,enrollment_date:new Date().toISOString().slice(0,10)});
        saved++;
        if(row.photoFile){
          const ext=row.photoFile.type==='image/png'?'png':row.photoFile.type==='image/webp'?'webp':'jpg';
          const path=userId+'/'+student.id+'/'+Date.now()+'.'+ext;
          const {error:uploadError}=await supabase.storage.from('student-passports').upload(path,row.photoFile,{upsert:false,contentType:row.photoFile.type,cacheControl:'0'});
          if(uploadError)throw new Error('Passport upload failed for '+row.name+': '+uploadError.message);
          await updateRow('students',userId,student.id,{photo_path:path});
        }
      }
      setBulkOpen(false);setBulkRows([{name:'',email:'',phone:'',course_id:'',status:'active',photoFile:null,photoPreview:''}]);
      setFeedback(saved+' student(s) registered with selected passport photographs where provided.');
      await load();
    }catch(e){setFeedback(saved+' student(s) saved before an error: '+(e.message||'Unable to finish bulk registration.'));}
    finally{setBulkBusy(false);}
  };
  const removeStudent=async id=>{if(!window.confirm('Delete this student record? Related attendance entries will also be removed.'))return;try{await deleteRow('students',userId,id);setFeedback('Student deleted from cloud.');await load();}catch(e){setFeedback(e.message);}};
  return <div className="students-workspace"><div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> LEARNER RECORDS</div><h1>Students<span>.</span></h1><p>Register and manage learners at GPower Computer Kernel.</p></div></div><section className="student-action-grid"><button className="student-action-card" onClick={()=>{setBulkRows([{name:'',email:'',phone:'',course_id:'',status:'active',photoFile:null,photoPreview:''}]);setBulkOpen(true);}}><span className="student-action-icon"><Users size={21}/></span><span><strong>Bulk add students</strong><small>Enter multiple learners together in an editable table.</small></span><span className="student-action-arrow">→</span></button><button className="student-action-card" onClick={()=>printBulkStudentIds(filtered,centreLogo,cardTemplate,setFeedback)} disabled={!filtered.length}><span className="student-action-icon"><Printer size={21}/></span><span><strong>Bulk print IDs</strong><small>Print ID cards for all {filtered.length} student(s) currently shown.</small></span><span className="student-action-arrow">→</span></button></section>
  {feedback&&<div className="notice"><ShieldCheck size={17}/><span>{feedback}</span><button onClick={()=>setFeedback('')}><X size={15}/></button></div>}
  <div className="student-stats"><article className="metric-card"><div className="metric-top">Total registered</div><div className="metric-value">{students.length}</div><div className="metric-foot">Cloud records</div></article><article className="metric-card"><div className="metric-top">Active learners</div><div className="metric-value">{students.filter(s=>s.status==='Active').length}</div></article><article className="metric-card"><div className="metric-top">Inactive learners</div><div className="metric-value">{students.filter(s=>s.status==='Inactive').length}</div></article></div>
  <section className="panel activity-panel"><div className="panel-heading activity-heading"><div><h2>All students</h2><p>{filtered.length} record(s) found</p></div><span className="local-label">CLOUD SYNC</span></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>COURSE</th><th>PHONE</th><th>DATE OF BIRTH</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(s=><tr key={s.id}><td><div className="student-cell">{s.photoUrl?<img className="student-photo" src={s.photoUrl} alt={s.name+' passport'}/>:<div className="student-avatar rose">{s.name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</div>}<div><strong>{s.name}</strong><div className="student-email">{s.email||'No email added'}</div></div></div></td><td>{s.student_code||s.id.slice(0,8).toUpperCase()}</td><td>{s.course}</td><td>{s.phone||'—'}</td><td>{s.date_of_birth||'—'}</td><td><span className={'status '+(s.status==='Active'?'present':'late')}><i/>{s.status}</span></td><td><div className="row-actions"><button onClick={()=>setActiveProfile(s)} aria-label="View student profile" title="View profile"><Eye size={15}/></button><button onClick={()=>openEdit(s)} aria-label="Edit student"><Pencil size={15}/></button><button onClick={()=>removeStudent(s.id)} aria-label="Delete student"><Trash2 size={15}/></button></div></td></tr>)}{!filtered.length&&<tr><td colSpan="6" className="empty-state">No matching student records.</td></tr>}</tbody></table></div></section>
  <p className="storage-note"><ShieldCheck size={14}/> Records are stored in the secure GPOWER cloud database.</p>
  {bulkOpen&&<div className="modal-backdrop bulk-modal-backdrop"><section className="student-modal bulk-student-modal"><div className="modal-heading"><div><h2>Bulk student registration</h2><p>Add several learners at once. Rows without a name will be skipped.</p></div><button type="button" className="icon-button" onClick={()=>setBulkOpen(false)}><X size={19}/></button></div><div className="bulk-table-wrap"><table className="bulk-entry-table"><thead><tr><th>#</th><th>PHOTO</th><th>FULL NAME *</th><th>EMAIL</th><th>PHONE</th><th>DATE OF BIRTH</th><th>COURSE</th><th>STATUS</th><th></th></tr></thead><tbody>{bulkRows.map((row,index)=><tr key={index}><td>{index+1}</td><td><label className="bulk-photo-cell" title="Choose passport photograph">{row.photoPreview?<img src={row.photoPreview} alt="Passport preview"/>:<span><UserPlus size={16}/>Photo</span>}<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Passport photograph" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3*1024*1024){setFeedback('Choose a JPG, PNG or WEBP image under 3 MB.');e.target.value='';return;}updateBulkRow(index,'photoFile',file);updateBulkRow(index,'photoPreview',URL.createObjectURL(file));}}/></label></td><td><input aria-label={'Student '+(index+1)+' full name'} placeholder="Full name" value={row.name} onChange={e=>updateBulkRow(index,'name',e.target.value)}/></td><td><input aria-label="Email" type="email" placeholder="Email" value={row.email} onChange={e=>updateBulkRow(index,'email',e.target.value)}/></td><td><input aria-label="Phone" placeholder="Phone" value={row.phone} onChange={e=>updateBulkRow(index,'phone',e.target.value)}/></td><td><input aria-label="Date of birth" type="date" value={row.date_of_birth||''} onChange={e=>updateBulkRow(index,'date_of_birth',e.target.value)}/></td><td><select aria-label="Course" value={row.course_id} onChange={e=>updateBulkRow(index,'course_id',e.target.value)}><option value="">Unassigned</option>{courses.map(course=><option key={course.id} value={course.id}>{course.name}</option>)}</select></td><td><select aria-label="Status" value={row.status} onChange={e=>updateBulkRow(index,'status',e.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option><option value="graduated">Graduated</option></select></td><td><button type="button" className="bulk-remove-row" disabled={bulkRows.length===1} onClick={()=>setBulkRows(rows=>rows.filter((_,i)=>i!==index))} aria-label="Remove row"><X size={15}/></button></td></tr>)}</tbody></table></div><div className="bulk-modal-footer"><button type="button" className="secondary-action" onClick={addBulkRow}>+ Add another row</button><span>{bulkRows.filter(r=>r.name.trim()).length} ready to register</span></div><div className="modal-actions"><button type="button" className="secondary-action" onClick={()=>setBulkOpen(false)}>Cancel</button><button type="button" disabled={bulkBusy||!bulkRows.some(r=>r.name.trim())} className="primary-action" onClick={saveBulkStudents}><Save size={15}/>{bulkBusy?'Saving students…':'Save all students'}</button></div><p className="bulk-photo-note">Choose a passport photo in each row (JPG, PNG or WEBP · max 3 MB). Photos upload with the student records.</p></section></div>}
  {showForm&&<div className="modal-backdrop"><form className="student-modal" onSubmit={saveStudent}><div className="modal-heading"><div><h2>{editingId?'Edit student':'Register a student'}</h2><p>Details sync to the centre database.</p></div><button type="button" className="icon-button" onClick={()=>setShowForm(false)}><X size={19}/></button></div>
  <div className="passport-upload"><span>Passport photograph <small>(JPG, PNG or WEBP · max 3 MB)</small></span><div className="passport-picker">{photoPreview?<img src={photoPreview} alt="Passport preview"/>:<div className="passport-placeholder">PHOTO</div>}<label className="passport-file-label">{photoFile?'Change photo':'Upload photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>3*1024*1024){setFeedback('Choose a JPG, PNG or WEBP image under 3 MB.');e.target.value='';return;}setPhotoFile(f);setPhotoPreview(URL.createObjectURL(f));}}/></label></div></div><label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address <span>(optional)</span><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Phone number<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Date of birth<input type="date" value={form.date_of_birth} onChange={e=>setForm({...form,date_of_birth:e.target.value})}/></label><label>Course<select value={form.course_id} onChange={e=>setForm({...form,course_id:e.target.value})}><option value="">Unassigned</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Enrollment status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="active">Active</option><option value="inactive">Inactive</option><option value="graduated">Graduated</option></select></label><div className="modal-actions"><button type="button" className="secondary-action" onClick={()=>setShowForm(false)}>Cancel</button><button disabled={busy} type="submit" className="primary-action"><Save size={15}/>{busy?'Saving…':editingId?'Save changes':'Register student'}</button></div></form></div>}
  {activeProfile&&<div className="modal-backdrop"><section className="student-modal profile-modal"><label className="template-picker">Card design<select value={cardTemplate} onChange={e=>setCardTemplate(e.target.value)}><option value="classic">Classic · Crimson</option><option value="premium">Premium · Burgundy & Gold</option><option value="modern">Modern · Minimal</option></select></label><div className="modal-heading"><div><h2>Student profile</h2><p>GPOWER COMPUTER KERNEL</p></div><button className="icon-button" onClick={()=>setActiveProfile(null)}><X size={19}/></button></div><div className="id-card-sheet">
  <div className={`id-card-preview id-card-front template-${cardTemplate}`}>
    <div className="id-card-brand">{centreLogo&&<img className="id-card-logo" src={centreLogo} alt="Learning centre logo"/>}<strong>GPOWER</strong><span>COMPUTER KERNEL</span></div>
    <div className="id-card-front-main">{activeProfile.photoUrl?<img className="id-card-photo" src={activeProfile.photoUrl} alt="Student passport"/>:<div className="id-card-photo id-card-placeholder">{activeProfile.name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</div>}<div className="id-card-front-info"><h3>{activeProfile.name}</h3><p className="id-card-role">STUDENT</p><div className="id-card-details"><span>STUDENT ID</span><strong>{activeProfile.student_code||activeProfile.id.slice(0,8).toUpperCase()}</strong><span>COURSE</span><strong>{activeProfile.course}</strong><span>PHONE</span><strong>{activeProfile.phone||'Not provided'}</strong><span>DATE OF BIRTH</span><strong>{activeProfile.date_of_birth||'Not provided'}</strong><span>STATUS</span><strong>{activeProfile.status}</strong></div></div></div>
    <div className="id-card-footer">OFFICIAL STUDENT IDENTITY CARD</div>
  </div>
  <div className={`id-card-preview id-card-back template-${cardTemplate}`}>
    <div className="id-card-back-heading"><strong>GPOWER COMPUTER KERNEL</strong><span>GPCK · STUDENT ID</span></div>
    <div className="id-card-back-content"><div className="id-card-qr"><QRCodeSVG value={'GPOWER-STUDENT:'+activeProfile.qr_token} size={112} level="H"/><small>SCAN FOR ID VERIFICATION &amp; ATTENDANCE</small></div><div className="id-card-return"><strong>IF FOUND, PLEASE RETURN</strong><p>This card is the property of GPOWER COMPUTER KERNEL (GPCK). If found, kindly return it to the training centre or call:</p><b>08163392489</b><b>09114281463</b><small>Thank you for your cooperation.</small></div></div>
    <div className="id-card-back-footer">PROPERTY OF GPOWER COMPUTER KERNEL</div>
  </div>
</div><div className="modal-actions"><button className="secondary-action" onClick={()=>setActiveProfile(null)}>Close</button><button className="primary-action" onClick={()=>{const qr=document.querySelector(".id-card-back .id-card-qr svg")?.outerHTML||"";printStudentIdCard(activeProfile,centreLogo,cardTemplate,qr,setFeedback);}}><Printer size={15}/> Print ID card</button></div></section></div>}
  </div>;
}

function OperationsWorkspace({ page, userId }) {
 const [records,setRecords]=useState([]),[students,setStudents]=useState([]),[courses,setCourses]=useState([]),[formOpen,setFormOpen]=useState(false),[draft,setDraft]=useState({}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const [scanOpen,setScanOpen]=useState(false),[scanBusy,setScanBusy]=useState(false);
 const [bulkMarkBusy,setBulkMarkBusy]=useState(false);
 const table={Courses:'courses',Instructors:'instructors',Attendance:'attendance',Payments:'payments'}[page];
 const load=async()=>{try{if(table){const data=await getRows(table,userId);setRecords(data);}if(['Attendance','Payments'].includes(page)){const [s,c]=await Promise.all([getRows('students',userId),getRows('courses',userId)]);setStudents(s);setCourses(c);}}catch(e){setMessage(e.message);}};
 React.useEffect(()=>{load();},[page,userId]);
 const config={
 Courses:{desc:'Create and maintain the training programmes offered at your centre.',fields:[['name','Course name'],['duration','Duration'],['fee','Course fee (₦)']],headers:['COURSE','DURATION','FEE']},
 Instructors:{desc:'Keep instructor profiles and teaching assignments organised.',fields:[['full_name','Instructor name'],['specialty','Specialty'],['phone','Phone number']],headers:['INSTRUCTOR','SPECIALTY','PHONE']},
 Payments:{desc:'Record learner fee payments and keep a payment register.',fields:[['student_id','Student'],['amount','Amount paid (₦)'],['payment_method','Payment method']],headers:['STUDENT','AMOUNT','METHOD','DATE']},
 Attendance:{desc:'Record daily attendance for learners in your classes.',fields:[['student_id','Student'],['course_id','Course'],['status','Attendance']],headers:['STUDENT','COURSE','DATE','ATTENDANCE']}
 }[page];
 const save=async e=>{e.preventDefault();setBusy(true);try{let values={...draft};if(page==='Courses')values.fee=Number(values.fee||0);if(page==='Payments'){values.amount=Number(values.amount);values.payment_date=new Date().toISOString().slice(0,10);}if(page==='Attendance'){values.attendance_date=new Date().toISOString().slice(0,10);}await insertRow(table,userId,values);setDraft({});setFormOpen(false);setMessage('Saved successfully to the cloud database.');await load();}catch(e){setMessage(e.message);}finally{setBusy(false);}};
 const remove=async id=>{if(!window.confirm('Delete this record?'))return;try{await deleteRow(table,userId,id);await load();setMessage('Record deleted.');}catch(e){setMessage(e.message);}};
 const mark=async(id,status)=>{try{await updateRow('attendance',userId,id,{status:status.toLowerCase()});await load();}catch(e){setMessage(e.message);}};
 const markAllActiveToday=async()=>{
   setBulkMarkBusy(true);
   try{
     const activeStudents=students.filter(s=>s.status==='active');
     if(!activeStudents.length){setMessage('There are no active students to mark.');return;}
     const now=new Date();
     const today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
     const {data:existing,error:checkError}=await supabase.from('attendance').select('student_id').eq('owner_id',userId).eq('attendance_date',today);
     if(checkError)throw checkError;
     const already=new Set((existing||[]).map(x=>x.student_id));
     const rows=activeStudents.filter(s=>!already.has(s.id)).map(s=>({owner_id:userId,student_id:s.id,course_id:s.course_id||null,attendance_date:today,status:'present',notes:'Bulk marked present by administrator'}));
     if(!rows.length){setMessage('All active students already have an attendance record for today. No duplicates created.');return;}
     const {error:saveError}=await supabase.from('attendance').insert(rows);
     if(saveError)throw saveError;
     setMessage(rows.length+' active student(s) marked PRESENT. '+already.size+' existing record(s) were left unchanged.');
     await load();
   }catch(e){setMessage(e.message||'Unable to bulk mark attendance.');}
   finally{setBulkMarkBusy(false);}
 };
 const exportAttendanceCsv=()=>{
   const quote=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
   const lines=[['Student','Course','Date','Status','Notes'].map(quote).join(','),
     ...records.map(r=>[studentName(r.student_id),courseName(r.course_id),r.attendance_date,r.status,r.notes].map(quote).join(','))];
   const blob=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8;'});
   const url=URL.createObjectURL(blob);
   const link=document.createElement('a');link.href=url;link.download='GPOWER-attendance-'+new Date().toISOString().slice(0,10)+'.csv';link.click();URL.revokeObjectURL(url);
 };
 const scanAndMark=async raw=>{
   setScanOpen(false);setScanBusy(true);
   try{
     const prefix='GPOWER-STUDENT:';
     if(!raw.startsWith(prefix))throw new Error('This QR code is not a GPOWER student ID.');
     const token=raw.slice(prefix.length).trim();
     const {data:student,error}=await supabase.from('students').select('id,full_name,course_id,status').eq('owner_id',userId).eq('qr_token',token).maybeSingle();
     if(error)throw error;
     if(!student)throw new Error('Student not found in this centre. Check that the ID belongs to GPOWER.');
     if(student.status!=='active')throw new Error(student.full_name+' is not an active student. Attendance was not marked.');
     const now=new Date();
     const today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
     const {data:existingRows,error:checkError}=await supabase.from('attendance').select('id,status').eq('owner_id',userId).eq('student_id',student.id).eq('attendance_date',today).limit(1);
     if(checkError)throw checkError;
     const existing=existingRows?.[0];
     if(existing){setMessage(student.full_name+' is already marked '+existing.status+' for today. No duplicate entry created.');return;}
     await insertRow('attendance',userId,{student_id:student.id,course_id:student.course_id||null,attendance_date:today,status:'present',notes:'Marked present by administrator QR scan'});
     setMessage('✓ '+student.full_name+' marked PRESENT successfully.');
     await load();
   }catch(e){setMessage(e.message||'Unable to mark attendance from this QR code.');}
   finally{setScanBusy(false);}
 };
 const money=n=>'₦'+Number(n||0).toLocaleString('en-NG');
 if(page==='Reports')return <ReportsWorkspace userId={userId}/>;
 if(page==='Settings')return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">WORKSPACE PREFERENCES</div><h1>Settings<span>.</span></h1><p>Manage centre information.</p></div></div><SettingsPanel userId={userId}/></div>;
 if(page==='AI Assistant')return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">GPOWER INTELLIGENCE</div><h1>AI Assistant<span>.</span></h1><p>Your future AI helper for training operations.</p></div></div><div className="panel ai-placeholder"><div className="ai-orb"><Sparkles size={27}/></div><h2>Your training-centre assistant</h2><p>The interface is ready, but live AI answers are not enabled until an AI provider is configured.</p><div className="ai-capabilities"><span>Course explanations</span><span>Learning support</span><span>Admin insights</span></div></div></div>;
 const studentName=id=>students.find(s=>s.id===id)?.full_name||'Unknown student', courseName=id=>courses.find(c=>c.id===id)?.name||'—';
 return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">CENTRE MANAGEMENT</div><h1>{page}<span>.</span></h1><p>{config.desc}</p></div>{page==='Attendance'&&<><button className="secondary-action" onClick={exportAttendanceCsv} disabled={!records.length}>Export attendance</button><button className="secondary-action" disabled={scanBusy} onClick={()=>setScanOpen(true)}>{scanBusy?'Marking…':'Scan student ID'}</button><button className="secondary-action" disabled={bulkMarkBusy} onClick={markAllActiveToday}>{bulkMarkBusy?'Marking students…':'Mark all active present'}</button></>}<button className="primary-action" onClick={()=>{setDraft({});setFormOpen(true)}}>{page==='Payments'?'Record payment':page==='Attendance'?'Add attendance':page==='Courses'?'Create course':'Add instructor'}</button></div>
 {message&&<div className="notice"><ShieldCheck size={16}/><span>{message}</span><button onClick={()=>setMessage('')}><X size={14}/></button></div>}
 <section className="panel activity-panel"><div className="panel-heading activity-heading"><div><h2>{page} register</h2><p>{records.length} cloud record(s)</p></div><span className="local-label">CLOUD SYNC</span></div><div className="table-wrap"><table><thead><tr>{config.headers.map(h=><th key={h}>{h}</th>)}<th>ACTIONS</th></tr></thead><tbody>{records.map(r=><tr key={r.id}>{page==='Courses'?<><td>{r.name}</td><td>{r.duration||'—'}</td><td>{money(r.fee)}</td></>:page==='Instructors'?<><td>{r.full_name}</td><td>{r.specialty||'—'}</td><td>{r.phone||'—'}</td></>:page==='Payments'?<><td>{studentName(r.student_id)}</td><td>{money(r.amount)}</td><td>{r.payment_method}</td><td>{r.payment_date}</td></>:<><td>{studentName(r.student_id)}</td><td>{courseName(r.course_id)}</td><td>{r.attendance_date}</td><td><span className={'status '+(r.status==='present'?'present':'late')}>{r.status}</span></td></>}<td><div className="row-actions">{page==='Attendance'&&<><button onClick={()=>mark(r.id,'present')}>Present</button><button onClick={()=>mark(r.id,'absent')}>Absent</button></>}<button onClick={()=>remove(r.id)} aria-label="Delete record"><Trash2 size={15}/></button></div></td></tr>)}{!records.length&&<tr><td colSpan={config.headers.length+1} className="empty-state">No records yet. Add the first one.</td></tr>}</tbody></table></div></section><p className="storage-note"><ShieldCheck size={14}/> Changes are saved to the secure cloud database.</p>
 {scanOpen&&<AttendanceQrScanner onScan={scanAndMark} onClose={()=>setScanOpen(false)}/>}{formOpen&&<div className="modal-backdrop"><form className="student-modal" onSubmit={save}><div className="modal-heading"><div><h2>{page==='Payments'?'Record a payment':page==='Attendance'?'Add attendance':page==='Courses'?'Create a course':'Add instructor'}</h2><p>Complete the details to save this entry.</p></div><button type="button" className="icon-button" onClick={()=>setFormOpen(false)}><X size={18}/></button></div>{config.fields.map(([key,label])=><label key={key}>{label}{key==='student_id'?<select required value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}><option value="">Select student</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</select>:key==='course_id'?<select value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}><option value="">No course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>:key==='status'?<select value={draft[key]||'present'} onChange={e=>setDraft({...draft,[key]:e.target.value})}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option></select>:<input required type={key==='fee'||key==='amount'?'number':'text'} min={key==='fee'||key==='amount'?'0':undefined} value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>}</label>)}{page==='Payments'&&<label>Reference (optional)<input value={draft.reference||''} onChange={e=>setDraft({...draft,reference:e.target.value})}/></label>}<div className="modal-actions"><button type="button" className="secondary-action" onClick={()=>setFormOpen(false)}>Cancel</button><button disabled={busy} className="primary-action" type="submit"><Save size={15}/>{busy?'Saving…':'Save record'}</button></div></form></div>}</div>;
}
function ReportsWorkspace({userId}){const [data,setData]=useState({students:[],payments:[]});const [error,setError]=useState('');React.useEffect(()=>{Promise.all([getRows('students',userId),getRows('payments',userId)]).then(([students,payments])=>setData({students,payments})).catch(e=>setError(e.message));},[userId]);const total=data.payments.reduce((n,p)=>n+Number(p.amount||0),0);return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">CENTRE INSIGHTS</div><h1>Reports & Analytics<span>.</span></h1><p>Live summary of centre records.</p></div><button className="secondary-action" onClick={()=>window.print()}>Print report</button></div>{error&&<div className="notice">{error}</div>}<div className="student-stats"><article className="metric-card"><div className="metric-top">Students registered</div><div className="metric-value">{data.students.length}</div></article><article className="metric-card"><div className="metric-top">Payments recorded</div><div className="metric-value">{data.payments.length}</div></article><article className="metric-card"><div className="metric-top">Total payments</div><div className="metric-value">₦{total.toLocaleString('en-NG')}</div></article></div></div>}
function SettingsPanel({userId}) {
 const [centre,setCentre]=useState({centre_name:'GPower Computer Kernel',email:'',phone:'',address:'',logo_path:'',registration_no:'',signatory_name:'',signatory_designation:'',signature_path:'',stamp_path:'',stamp_type:'round',stamp_text:'GPOWER COMPUTER KERNEL',stamp_color:'#a71930'});
 const [assets,setAssets]=useState({logo:'',signature:'',stamp:''}),[files,setFiles]=useState({logo:null,signature:null,stamp:null}),[busy,setBusy]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState('');
 React.useEffect(()=>{getCentreSettings(userId).then(async row=>{if(row){setCentre(old=>({...old,...row}));const next={};for(const key of ['logo','signature','stamp']){const path=row[key+'_path'];if(path){const {data,error}=await supabase.storage.from('student-passports').createSignedUrl(path,3600);if(error)throw error;next[key]=data?.signedUrl||'';}}setAssets(old=>({...old,...next}));}}).catch(e=>setError(e.message));},[userId]);
 const update=(k,v)=>setCentre(old=>({...old,[k]:v}));
 const chooseFile=(kind,file)=>{if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3*1024*1024){setError('Choose a JPG, PNG or WEBP image under 3 MB.');return;}setFiles(old=>({...old,[kind]:file}));setAssets(old=>({...old,[kind]:URL.createObjectURL(file)}));setSaved(false);setError('');};
 const save=async e=>{e.preventDefault();setBusy(true);try{const paths={logo:centre.logo_path||null,signature:centre.signature_path||null,stamp:centre.stamp_path||null};for(const kind of ['logo','signature','stamp']){const file=files[kind];if(file){const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=userId+'/centre-'+kind+'/'+Date.now()+'.'+ext;const {error:uploadError}=await supabase.storage.from('student-passports').upload(path,file,{upsert:false,contentType:file.type,cacheControl:'0'});if(uploadError)throw uploadError;paths[kind]=path;}}
 const payload={centre_name:centre.centre_name,email:centre.email,phone:centre.phone,address:centre.address,registration_no:centre.registration_no||null,signatory_name:centre.signatory_name||null,signatory_designation:centre.signatory_designation||null,signature_path:paths.signature,stamp_path:paths.stamp,stamp_type:centre.stamp_type||'round',stamp_text:centre.stamp_text||'GPOWER COMPUTER KERNEL',stamp_color:centre.stamp_color||'#a71930',logo_path:paths.logo};
 const row=await saveCentreSettings(userId,payload);setCentre(row);const next={};for(const kind of ['logo','signature','stamp'])if(paths[kind]){const {data,error}=await supabase.storage.from('student-passports').createSignedUrl(paths[kind],3600);if(error)throw error;next[kind]=data?.signedUrl||'';}setAssets(old=>({...old,...next}));setFiles({logo:null,signature:null,stamp:null});setSaved(true);setError('');}catch(e){setError(e.message||'Unable to save centre settings.');}finally{setBusy(false);}};
 const assetControl=(kind,label)=> <div className="centre-logo-control"><strong>{label}</strong><small>PNG, JPG or WEBP · maximum 3 MB</small><div className="centre-logo-preview">{assets[kind]?<img src={assets[kind]} alt={label}/>:<span>{kind.toUpperCase()}</span>}</div><label className="logo-upload-label">Choose {kind}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseFile(kind,e.target.files?.[0])}/></label></div>;
 return <form className="panel settings-form document-settings-form" onSubmit={save}>
  <h2>Centre profile & branding</h2><p>Manage the centre identity used on receipts, certificates and official documents.</p>
  {assetControl('logo','Learning centre logo')}
  <div className="settings-fields">{[['centre_name','Centre name'],['email','Contact email'],['phone','Phone number'],['address','Centre address'],['registration_no','Official registration number'],['signatory_name','Authorised signatory name'],['signatory_designation','Signatory designation']].map(([k,l])=><label key={k}>{l}<input value={centre[k]||''} placeholder={k==='registration_no'?'Enter official number when confirmed':''} onChange={e=>update(k,e.target.value)}/></label>)}</div>
  <div className="document-settings-divider"><h2>Signature & official stamp</h2><p>These appear in the authorised area of printed receipts and certificates.</p></div>
  <div className="settings-fields">{assetControl('signature','Authorised signature image')} {assetControl('stamp','Official stamp image')}</div>
  <label>Stamp shape<select value={centre.stamp_type||'round'} onChange={e=>update('stamp_type',e.target.value)}><option value="round">Round official stamp</option><option value="rectangular">Rectangular stamp</option><option value="oval">Oval stamp</option><option value="custom">Use uploaded stamp image only</option></select></label>
  <label>Stamp wording<input value={centre.stamp_text||''} onChange={e=>update('stamp_text',e.target.value)} placeholder="GPOWER COMPUTER KERNEL"/></label>
  <label>Stamp colour<input type="color" value={centre.stamp_color||'#a71930'} onChange={e=>update('stamp_color',e.target.value)}/></label>
  <button disabled={busy} className="primary-action" type="submit"><Save size={15}/>{busy?'Saving…':'Save branding settings'}</button>{saved&&<span className="settings-saved">Centre branding, signature and stamp settings saved to cloud.</span>}{error&&<span className="auth-error">{error}</span>}
 </form>;
}

function printStudentCertificate(student, certificate, centre, assets) {
 const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const w=window.open('','_blank');if(!w){window.alert('Allow pop-ups to print the certificate.');return;}
 const stamp=centre.stamp_type==='custom'&&assets.stamp?'<img class="stamp-image" src="'+esc(assets.stamp)+'" alt="Official stamp">':'<div class="official-stamp '+esc(centre.stamp_type||'round')+'" style="--stamp-color:'+esc(centre.stamp_color||'#9f1835')+'"><span>'+esc(centre.stamp_text||centre.centre_name||'GPOWER COMPUTER KERNEL')+'</span><i>OFFICIAL</i></div>';
 const logo=assets.logo?'<img class="cert-logo" src="'+esc(assets.logo)+'" alt="Centre logo">':'<div class="logo-fallback">G</div>';
 const signature=assets.signature?'<img class="cert-signature" src="'+esc(assets.signature)+'" alt="Authorised signature">':'';
 const date=new Date((certificate.completion_date||certificate.issue_date)+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
 w.document.write('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Certificate - '+esc(student.full_name)+'</title><style>*{box-sizing:border-box}body{margin:0;background:#e9e5e3;color:#34252a;font-family:Georgia,"Times New Roman",serif}.toolbar{height:58px;display:flex;align-items:center;justify-content:center;gap:14px;background:#24151b;color:#fff;font:12px Arial;letter-spacing:.3px}.toolbar button{border:0;border-radius:4px;background:#a51d3a;color:#fff;padding:12px 24px;font-weight:700;letter-spacing:.5px}.toolbar span{opacity:.7}.certificate{--red:#921a35;--gold:#bd9653;width:297mm;height:210mm;margin:14px auto;padding:12mm 17mm;background:#fffdf9;position:relative;overflow:hidden;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;box-shadow:0 12px 50px #34252a24}.outer-frame{position:absolute;inset:5mm;border:1.2mm solid var(--red);pointer-events:none}.inner-frame{position:absolute;inset:8mm;border:.35mm solid var(--gold);pointer-events:none}.corner{position:absolute;width:25mm;height:25mm;border-color:var(--gold);border-style:solid}.corner.tl{top:7mm;left:7mm;border-width:1mm 0 0 1mm}.corner.tr{top:7mm;right:7mm;border-width:1mm 1mm 0 0}.corner.bl{bottom:7mm;left:7mm;border-width:0 0 1mm 1mm}.corner.br{bottom:7mm;right:7mm;border-width:0 1mm 1mm 0}.watermark{position:absolute;inset:0;display:grid;place-items:center;font:700 190pt Arial;color:#921a3507;transform:rotate(-18deg);pointer-events:none}.content{position:relative;z-index:1;width:100%;height:100%;display:flex;flex-direction:column;align-items:center}.brand-row{display:flex;align-items:center;justify-content:center;gap:6mm;margin:1mm 0 3mm}.cert-logo,.logo-fallback{width:20mm;height:20mm;object-fit:contain}.logo-fallback{border:1mm solid var(--gold);border-radius:50%;display:grid;place-items:center;color:var(--red);font:700 25pt Georgia}.org{font:700 17pt Arial,sans-serif;letter-spacing:2.8px;color:var(--red);text-transform:uppercase;text-align:left}.tagline{font:italic 9pt Georgia;color:#8c7774;text-align:left;margin-top:2mm;letter-spacing:1px}.reg{font:8pt Arial;color:#806d65;letter-spacing:.8px;margin:0 0 3mm}.ornament{display:flex;align-items:center;justify-content:center;gap:4mm;width:68%;margin:1mm auto 4mm;color:var(--gold);font:14pt Georgia}.ornament:before,.ornament:after{content:"";height:1px;background:linear-gradient(90deg,transparent,var(--gold));flex:1}.ornament:after{transform:scaleX(-1)}.kicker{font:700 10pt Arial;letter-spacing:5px;color:var(--gold);text-transform:uppercase}.certificate h1{font:italic 30pt Georgia;color:#38232a;margin:3mm 0 2mm}.presented{font:12pt Georgia;color:#766267;margin:0}.student-name{font:700 31pt Georgia;color:var(--red);padding:1mm 12mm 3mm;margin:3mm 0 2mm;min-width:55%;border-bottom:1px solid var(--gold);text-transform:uppercase;letter-spacing:1px}.body-copy{font:12pt/1.5 Georgia;color:#59474b;margin:2mm 0}.course{font:700 20pt Georgia;color:#35232a;margin:1mm 0 3mm;padding:0 12mm}.achievement{font:10pt Arial;color:#806d65;letter-spacing:.5px}.completion-date{font:700 10pt Arial;color:var(--red);margin-top:2mm}.bottom-rule{height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);width:82%;margin:5mm 0 0}.cert-bottom{width:83%;display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:10mm;margin-top:auto;margin-bottom:3mm;font:9pt Arial;color:#47363a}.sign-area,.stamp-area{min-height:31mm;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}.cert-signature{max-width:43mm;max-height:15mm;object-fit:contain}.sign-line{width:58mm;border-top:1px solid #6c555b;margin-top:2mm;padding-top:2mm;font-weight:700}.sign-area small,.stamp-area small{font-size:7pt;color:#8a777b;letter-spacing:1px;margin-top:1mm}.official-stamp{width:27mm;height:27mm;border:1.5px solid var(--stamp-color);color:var(--stamp-color);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm;padding:3mm;font:700 6pt Arial;text-align:center;transform:rotate(-9deg);text-transform:uppercase;outline:1px solid var(--stamp-color);outline-offset:2px}.official-stamp span{max-width:100%;overflow-wrap:anywhere}.official-stamp i{font-size:5pt;font-style:normal;letter-spacing:1px;border-top:1px solid currentColor;padding-top:1mm}.official-stamp.round{border-radius:50%}.official-stamp.oval{border-radius:50%;width:36mm;height:24mm}.official-stamp.rectangular{border-radius:1mm}.stamp-image{max-width:34mm;max-height:29mm;object-fit:contain}.cert-meta{position:absolute;bottom:10mm;left:0;right:0;display:flex;justify-content:space-between;padding:0 16mm;font:7.5pt Arial;color:#927e7b;letter-spacing:.6px}.cert-meta strong{color:var(--red)}@page{size:A4 landscape;margin:0}@media print{body{background:#fff}.toolbar{display:none}.certificate{margin:0;box-shadow:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}}@media screen and (max-width:900px){.certificate{transform-origin:top left;margin:0;max-width:none}}</style></head><body><div class="toolbar"><span>GPOWER COMPUTER KERNEL · OFFICIAL DOCUMENT</span><button onclick="window.print()">PRINT / SAVE AS PDF</button></div><main class="certificate"><div class="outer-frame"></div><div class="inner-frame"></div><div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div><div class="watermark">G</div><section class="content"><header class="brand-row">'+logo+'<div><div class="org">'+esc(centre.centre_name||'GPOWER COMPUTER KERNEL')+'</div><div class="tagline">KNOWLEDGE · SKILLS · OPPORTUNITY</div></div></header>'+(centre.registration_no?'<div class="reg">REGISTERED TRAINING CENTRE&nbsp;&nbsp; | &nbsp;&nbsp;REG. NO. '+esc(centre.registration_no)+'</div>':'')+'<div class="ornament">✦</div><div class="kicker">Certificate of Achievement</div><h1>This certificate is proudly presented to</h1><div class="student-name">'+esc(student.full_name)+'</div><p class="body-copy">In recognition of successful participation and completion of the training programme</p><div class="course">'+esc(certificate.course_name)+'</div><div class="achievement">AWARDED IN ACKNOWLEDGEMENT OF COMMITMENT, EFFORT AND SKILL DEVELOPMENT</div><div class="completion-date">COMPLETED ON&nbsp; '+esc(date.toUpperCase())+'</div><div class="bottom-rule"></div><footer class="cert-bottom"><div class="sign-area">'+signature+'<div class="sign-line">'+esc(centre.signatory_name||'Authorised Signatory')+'</div><small>'+esc(centre.signatory_designation||'CENTRE MANAGEMENT')+'</small></div><div class="stamp-area">'+stamp+'<small>OFFICIAL CENTRE SEAL</small></div><div class="sign-area"><div class="sign-line">CERTIFICATE VERIFICATION</div><small> CERTIFICATE NO. '+esc(certificate.certificate_number)+'</small></div></footer></section><div class="cert-meta"><span>GPOWER COMPUTER KERNEL</span><span><strong>EXPLORE · LEARN · GROW</strong></span><span>ISSUED: '+esc(new Date(certificate.issue_date+'T00:00:00').toLocaleDateString('en-GB'))+'</span></div></main></body></html>');
 w.document.close();
}
function CertificatesWorkspace({userId}) {
 const [students,setStudents]=useState([]),[courses,setCourses]=useState([]),[certificates,setCertificates]=useState([]),[centre,setCentre]=useState({centre_name:'GPOWER COMPUTER KERNEL',stamp_type:'round'}),[assets,setAssets]=useState({}),[studentId,setStudentId]=useState(''),[completionDate,setCompletionDate]=useState(new Date().toISOString().slice(0,10)),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const load=async()=>{try{const [s,c,cert,settings]=await Promise.all([getRows('students',userId),getRows('courses',userId),getRows('student_certificates',userId),getCentreSettings(userId)]);setStudents(s);setCourses(c);setCertificates(cert);if(settings){setCentre(settings);const next={};for(const kind of ['logo','signature','stamp'])if(settings[kind+'_path']){const {data,error}=await supabase.storage.from('student-passports').createSignedUrl(settings[kind+'_path'],3600);if(error)throw error;next[kind]=data?.signedUrl||'';}setAssets(next);}}catch(e){setMessage(e.message||'Unable to load certificates.');}};
 React.useEffect(()=>{load();},[userId]);
 const selected=students.find(s=>s.id===studentId);
 const issue=async()=>{if(!selected){setMessage('Select a student first.');return;}setBusy(true);try{const course=courses.find(c=>c.id===selected.course_id);const date=new Date().toISOString().slice(0,10);const number='GPCK-CERT-'+date.replaceAll('-','')+'-'+Math.random().toString(36).slice(2,7).toUpperCase();const cert=await insertRow('student_certificates',userId,{student_id:selected.id,certificate_number:number,course_name:course?.name||'Computer Training',issue_date:date,completion_date:completionDate||date});setCertificates(old=>[cert,...old]);setMessage('Certificate issued and saved. You can now print or save it as PDF.');printStudentCertificate(selected,cert,centre,assets);}catch(e){setMessage(e.message||'Unable to issue certificate.');}finally{setBusy(false);}};
 const printExisting=cert=>{const student=students.find(s=>s.id===cert.student_id);if(student)printStudentCertificate(student,cert,centre,assets);};
 return <div className="operations-workspace"><div className="welcome-row"><div><div className="eyebrow">STUDENT ACHIEVEMENTS</div><h1>Certificates<span>.</span></h1><p>Issue, print and keep a record of student completion certificates.</p></div></div>
 {message&&<div className="notice"><ShieldCheck size={16}/><span>{message}</span><button onClick={()=>setMessage('')}><X size={14}/></button></div>}
 <section className="panel certificate-issue-panel"><div className="panel-heading"><div><h2>Issue a student certificate</h2><p>Student and course details are filled from the centre register.</p></div><Award size={22}/></div>
 <div className="certificate-form-grid"><label>Select student<select value={studentId} onChange={e=>setStudentId(e.target.value)}><option value="">Choose a student</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</select></label><label>Completion date<input type="date" value={completionDate} onChange={e=>setCompletionDate(e.target.value)}/></label></div>
 {selected&&<div className="certificate-student-preview"><strong>{selected.full_name}</strong><span>{courses.find(c=>c.id===selected.course_id)?.name||'Computer Training'} · {selected.student_code||'Student'}</span></div>}
 <button className="primary-action" disabled={busy||!selected} onClick={issue}><Printer size={15}/>{busy?'Issuing…':'Issue & print certificate'}</button>
 </section>
 <section className="panel activity-panel"><div className="panel-heading activity-heading"><div><h2>Issued certificates</h2><p>{certificates.length} certificate record(s)</p></div><span className="local-label">CLOUD SYNC</span></div><div className="table-wrap"><table><thead><tr><th>CERTIFICATE NO.</th><th>STUDENT</th><th>COURSE</th><th>ISSUE DATE</th><th>ACTIONS</th></tr></thead><tbody>{certificates.map(cert=><tr key={cert.id}><td>{cert.certificate_number}</td><td>{students.find(s=>s.id===cert.student_id)?.full_name||'Student record unavailable'}</td><td>{cert.course_name}</td><td>{cert.issue_date}</td><td><button className="text-action" onClick={()=>printExisting(cert)}>Reprint</button></td></tr>)}{!certificates.length&&<tr><td colSpan="5" className="empty-state">No certificates issued yet.</td></tr>}</tbody></table></div></section>
 </div>;
}
function Dashboard({ userId }) {
  const [active, setActive] = useState('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [overview,setOverview] = useState({students:0,courses:0,attendance:'—',payments:'₦0'});
  const [upcomingBirthdays,setUpcomingBirthdays]=useState([]);
  React.useEffect(()=>{Promise.all([getRows('students',userId),getRows('courses',userId),getRows('attendance',userId),getRows('payments',userId)]).then(([s,c,a,p])=>{const present=a.filter(x=>x.status==='present').length;setOverview({students:s.length,courses:c.length,attendance:a.length?Math.round(present/a.length*100)+'%':'—',payments:'₦'+p.reduce((n,x)=>n+Number(x.amount||0),0).toLocaleString('en-NG')});const today=new Date();today.setHours(0,0,0,0);const upcoming=s.filter(x=>x.date_of_birth).map(x=>{const dob=new Date(x.date_of_birth+'T12:00:00');let next=new Date(today.getFullYear(),dob.getMonth(),dob.getDate(),12);if(next<today)next=new Date(today.getFullYear()+1,dob.getMonth(),dob.getDate(),12);return {...x,nextBirthday:next,daysUntil:Math.round((next-today)/86400000)};}).filter(x=>x.daysUntil<=30).sort((a,b)=>a.daysUntil-b.daysUntil);setUpcomingBirthdays(upcoming);}).catch(e=>setNotice(e.message));},[userId]);

  const selectPage = (name) => {
    setActive(name);
    setSidebarOpen(false);
    if (name !== 'Overview') setNotice(name + ' workspace selected. Cloud records are synced to this administrator account.');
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
          {active === "Students" ? <StudentWorkspace search={search} userId={userId} /> : active === "Certificates" ? <CertificatesWorkspace userId={userId} /> : ["Courses","Instructors","Attendance","Payments","Reports","AI Assistant","Settings"].includes(active) ? <OperationsWorkspace page={active} userId={userId} /> : <>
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
                <div className="metric-value">{i===0?overview.students:i===1?overview.courses:i===2?overview.attendance:overview.payments}</div>
                <div className="metric-foot"><span className="trend"><ArrowUpRight size={14}/>{metric.change}</span><span>{metric.note}</span></div>
              </article>;
            })}
          </section>

          <section className="panel activity-panel birthday-panel"><div className="panel-heading activity-heading"><div><h2>Upcoming birthdays 🎂</h2><p>Students celebrating in the next 30 days</p></div><span className="local-label">{upcomingBirthdays.length} upcoming</span></div>{upcomingBirthdays.length?<div className="birthday-list">{upcomingBirthdays.map(student=><div className="birthday-row" key={student.id}><div className="birthday-avatar">{student.full_name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</div><div className="birthday-person"><strong>{student.full_name}</strong><small>{student.date_of_birth?.slice(5)} · {student.daysUntil===0?'Today':student.daysUntil===1?'Tomorrow':'In '+student.daysUntil+' days'}</small></div><a className="text-action" href={'https://wa.me/'+(student.phone||'').replace(/\\D/g,'')+'?text='+encodeURIComponent('Happy birthday, '+student.full_name+'! 🎉 Wishing you a wonderful year ahead from GPOWER COMPUTER KERNEL.') } target="_blank" rel="noreferrer">Wish on WhatsApp ↗</a></div>)}</div>:<div className="empty-state">No birthdays in the next 30 days. Add dates of birth to student profiles to see reminders here.</div>}</section>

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
  return <><Dashboard userId={session.user.id}/><button onClick={()=>supabase.auth.signOut()} style={{position:'fixed',right:18,bottom:16,zIndex:50,border:'1px solid #eadde0',background:'#fff',color:'#8d2438',borderRadius:8,padding:'9px 13px',fontSize:11,fontWeight:700,boxShadow:'0 3px 12px #32151a12'}}>Sign out</button></>;
}

export default App;