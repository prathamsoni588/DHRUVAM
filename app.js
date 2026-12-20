const DB_KEY = "dhrum_ai_data_v1";
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const $ = id => document.getElementById(id);

function freshData(){
  const semId = "sem-" + Date.now();
  return {
    profile:{name:"Student",college:"",university:"",course:"",photo:"",theme:"light"},
    settings:{collegeStart:"09:00",collegeEnd:"16:00",workingDays:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],attendanceTarget:75,funnyNotifications:true},
    activeSemesterId:semId,
    semesters:[{id:semId,name:"Semester 3",startDate:"",endDate:"",subjects:["Data Structure","DBMS","Digital Fundamentals"].map((name,i)=>({id:"sub-"+i,name,teacher:"",color:["#2563eb","#16834a","#a05acb"][i]})),timetable:[],attendance:{},tasks:[],holidays:[]}],
    gtuNotices:[]
  };
}
function loadData(){
  try{const raw=localStorage.getItem(DB_KEY);if(raw){const d=JSON.parse(raw);if(d&&Array.isArray(d.semesters)&&d.semesters.length)return d;}}catch(e){}
  return freshData();
}
let data=loadData();
data.profile = data.profile || {};
// V3 migration: remove only the original demo profile shipped to every new install.
if(data.profile.name==="Pratham" && data.profile.college==="SVIT Vasad" &&
   data.profile.university==="GTU" && data.profile.course==="IT Engineering" &&
   !data.profile.photo && (!data.profile.theme || data.profile.theme==="light")){
  data.profile.name="Student";
  data.profile.college="";
  data.profile.university="";
  data.profile.course="";
}
data.profile.name = data.profile.name || "Student";
data.profile.college = data.profile.college || "";
data.profile.university = data.profile.university || "";
data.profile.course = data.profile.course || "";
data.profile.photo = data.profile.photo || "";
data.profile.theme = data.profile.theme || "light";
function applyTheme(){
  const allowed=["light","dark","ocean","purple"];
  const theme=allowed.includes(data.profile.theme)?data.profile.theme:"light";
  document.body.dataset.theme=theme;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta) meta.content=({light:"#f3f6fb",dark:"#101827",ocean:"#082f49",purple:"#24133f"})[theme];
}
function profileInitial(){return (data.profile.name||"S").trim().charAt(0).toUpperCase()||"S";}
function save(){
  try{localStorage.setItem(DB_KEY,JSON.stringify(data));}
  catch(e){toast("Storage is full. Try a smaller profile photo.");return false;}
  applyTheme();renderHome();renderBrandProfile();return true;
}
function renderBrandProfile(){
  const name=(data.profile.name||"Student").trim();
  const el=$("welcomeName");
  if(el)el.textContent=name && name!=="Student" ? `Hello, ${name} 👋` : "Hello 👋";
}
function activeSem(){return data.semesters.find(s=>s.id===data.activeSemesterId)||data.semesters[0];}
function uid(prefix){return prefix+"-"+Date.now()+"-"+Math.floor(Math.random()*9999);}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function todayISO(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function dayName(date=todayISO()){return DAYS[(new Date(date+"T12:00:00").getDay()+6)%7];}
function fmtDate(v){if(!v)return "Not set";return new Date(v+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});}
function pct(p,t){return t?Math.round(p/t*1000)/10:0;}
function allRecords(sem=activeSem()){return Object.values(sem.attendance||{}).flat();}
function totals(sem=activeSem()){const rows=allRecords(sem).filter(x=>x.status==="present"||x.status==="absent");const p=rows.filter(x=>x.status==="present").length;return {p,t:rows.length,percent:pct(p,rows.length)};}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300);}
function tasksForToday(){const sem=activeSem();return (sem.tasks||[]).filter(t=>t.date===todayISO());}
function renderHome(){
  if(!data.semesters.length)return;
  const sem=activeSem(),t=totals(sem),tasks=tasksForToday(),done=tasks.filter(x=>x.done).length;
  $("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  $("activeSemesterChip").textContent=sem.name;
  $("overallAttendance").textContent=t.percent+"%";
  $("attendanceCount").textContent=t.p+" / "+t.t+" present";
  $("taskProgress").textContent=done+"/"+tasks.length;
  $("todayTasks").innerHTML=tasks.length?tasks.slice(0,5).map(task=>`<div class="task-row ${task.done?"done":""}"><input type="checkbox" ${task.done?"checked":""} onchange="toggleTask('${task.id}')"><span class="task-text">${esc(task.title)}</span></div>`).join(""):`<div class="empty-state">No tasks for today. Add one above.</div>`;
  const todays=(sem.timetable||[]).filter(x=>x.day===dayName()).sort((a,b)=>a.start.localeCompare(b.start));
  $("todayTimetable").innerHTML=todays.length?todays.map(x=>`<div class="lecture-row"><span class="lecture-time">${esc(x.start)}–${esc(x.end)}</span><strong>${esc(subjectName(x.subjectId,sem))}</strong></div>`).join(""):`<div class="empty-state">No lectures scheduled for ${dayName()}.</div>`;
  const markedIds=new Set((sem.attendance[todayISO()]||[]).map(x=>x.timetableId));
  const unmarked=todays.filter(x=>!markedIds.has(x.id));
  $("quickAttendance").innerHTML=unmarked.length?unmarked.map(x=>`<div class="lecture-row"><div><strong>${esc(subjectName(x.subjectId,sem))}</strong><div class="lecture-time">${esc(x.start)}–${esc(x.end)}</div></div><div class="lecture-actions"><button class="small-btn present" onclick="markAttendance('${x.id}','present')">Present</button><button class="small-btn absent" onclick="markAttendance('${x.id}','absent')">Absent</button></div></div>`).join(""):`<div class="empty-state">All scheduled lectures are marked, or no lectures are scheduled.</div>`;
}
function subjectName(id,sem=activeSem()){return sem.subjects.find(s=>s.id===id)?.name||"Unknown subject";}
function toggleTask(id){const sem=activeSem(),task=sem.tasks.find(t=>t.id===id);if(task){task.done=!task.done;save();}}
function editAttendance(date,recordId,status){const sem=activeSem(),row=(sem.attendance[date]||[]).find(x=>x.id===recordId);if(!row)return;row.status=status;save();renderAttendance();toast("Attendance updated.");}
function markAttendance(timetableId,status){
  const sem=activeSem(),date=todayISO();sem.attendance[date]=sem.attendance[date]||[];
  const slot=sem.timetable.find(x=>x.id===timetableId);if(!slot)return;
  const old=sem.attendance[date].find(x=>x.timetableId===timetableId);
  const row={id:old?.id||uid("att"),timetableId,subjectId:slot.subjectId,status,date,start:slot.start,end:slot.end};
  if(old)Object.assign(old,row);else sem.attendance[date].push(row);
  save();toast("Attendance saved.");
}
$("quickTaskForm").addEventListener("submit",e=>{e.preventDefault();const title=$("quickTaskInput").value.trim();if(!title)return;const sem=activeSem();sem.tasks.push({id:uid("task"),title,date:todayISO(),done:false,priority:"normal"});$("quickTaskInput").value="";save();toast("Task added.");});
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.go)));
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");openPage(b.dataset.page);}));
let pageHistoryOpen=false;
let lastExitBack=0;
$("closePage").addEventListener("click",closePage);
function openPage(page){
  if(page==="home"){closePage();return;}
  if($("pageOverlay").classList.contains("hidden")&&!pageHistoryOpen){
    history.pushState({dhruvamPage:page},"",location.href);
    pageHistoryOpen=true;
  }
  $("pageOverlay").classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(x=>x.classList.toggle("active",x.dataset.page===page));
  const titles={tasks:"My Tasks",attendance:"Attendance",settings:"Settings",timetable:"My Timetable",profile:"My Profile"};
  $("pageTitle").textContent=titles[page]||"DHRUVAM";
  ({tasks:renderTasks,attendance:renderAttendance,settings:renderSettings,timetable:renderTimetable,profile:renderProfile}[page]||renderHome)();
}
function closePage(){
  if(pageHistoryOpen){history.back();return;}
  $("pageOverlay").classList.add("hidden");renderHome();
  document.querySelectorAll(".nav-btn").forEach(x=>x.classList.toggle("active",x.dataset.page==="home"));
}
window.addEventListener("popstate",()=>{
  if(!$("pageOverlay").classList.contains("hidden")){
    pageHistoryOpen=false;
    $("pageOverlay").classList.add("hidden");
    renderHome();
    document.querySelectorAll(".nav-btn").forEach(x=>x.classList.toggle("active",x.dataset.page==="home"));
    return;
  }
  const now=Date.now();
  if(now-lastExitBack<=2200){
    lastExitBack=0;
    history.back(); // leave the app's start entry so Android can close the standalone app
    return;
  }
  lastExitBack=now;
  toast("Press back again to exit DHRUVAM.");
  history.pushState({dhruvamExitGuard:true},"",location.href);
});
function renderTasks(){
 const sem=activeSem();$("pageContent").innerHTML=`<div class="card"><h3>Add a task</h3><form id="taskForm"><div class="field"><label>Task name</label><input name="title" required maxlength="100" placeholder="e.g. Complete DBMS assignment"></div><div class="form-grid"><div class="field"><label>Date</label><input name="date" type="date" value="${todayISO()}" required></div><div class="field"><label>Priority</label><select name="priority"><option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option></select></div></div><button class="primary-btn">Save task</button></form></div><div class="card"><h3>All tasks – ${esc(sem.name)}</h3><div id="allTasks"></div></div>`;
 $("taskForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);sem.tasks.push({id:uid("task"),title:f.get("title").trim(),date:f.get("date"),priority:f.get("priority"),done:false});renderTasks();save();toast("Task saved.");};
 const list=$("allTasks");const arr=[...sem.tasks].sort((a,b)=>a.date.localeCompare(b.date));list.innerHTML=arr.length?arr.map(t=>`<div class="task-row ${t.done?"done":""}"><input type="checkbox" ${t.done?"checked":""} onchange="changeTask('${t.id}')"><span class="task-text"><strong>${esc(t.title)}</strong><br><small class="muted">${fmtDate(t.date)} · ${esc(t.priority)}</small></span><button class="danger-btn" onclick="deleteTask('${t.id}')">Delete</button></div>`).join(""):`<p class="muted">No tasks yet.</p>`;
}
function changeTask(id){const t=activeSem().tasks.find(x=>x.id===id);if(t)t.done=!t.done;save();renderTasks();}
function deleteTask(id){const s=activeSem();s.tasks=s.tasks.filter(x=>x.id!==id);save();renderTasks();}
function renderTimetable(){
 const sem=activeSem();
 $("pageContent").innerHTML=`<div class="card"><h3>✨ AI timetable scanner</h3><p class="muted">Upload a clear timetable photo. Text recognition runs in your browser. Review the recognized text, then add the correct slots below.</p><div class="field"><label>Timetable photo</label><input id="timetableImage" type="file" accept="image/*"></div><button class="primary-btn" id="scanTimetableBtn" type="button">Scan timetable photo</button><p id="scanStatus" class="muted"></p><div id="scanResults"></div></div><div class="notice">OCR works best with a clear, straight, well-lit timetable photo. It may misread text, so verify everything before adding lecture slots.</div><div class="card"><h3>Add lecture slot</h3><form id="slotForm"><div class="form-grid"><div class="field"><label>Day</label><select name="day">${DAYS.map(d=>`<option>${d}</option>`).join("")}</select></div><div class="field"><label>Subject</label><select name="subjectId">${sem.subjects.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></div><div class="field"><label>Start time</label><input name="start" type="time" value="${data.settings.collegeStart}" required></div><div class="field"><label>End time</label><input name="end" type="time" value="10:00" required></div></div><button class="primary-btn">Add lecture</button></form></div><div class="card"><h3>Weekly timetable</h3><div id="slotsList"></div></div>`;
 $("slotForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),start=f.get("start"),end=f.get("end");if(end<=start){toast("End time must be after start time.");return;}sem.timetable.push({id:uid("slot"),day:f.get("day"),subjectId:f.get("subjectId"),start,end});renderTimetable();save();toast("Lecture added.");};
 $("scanTimetableBtn").onclick=scanTimetableImage;renderSlots();
}
async function scanTimetableImage(){
 const file=$("timetableImage").files?.[0];if(!file){toast("Choose a timetable photo first.");return;}
 const status=$("scanStatus"),out=$("scanResults");status.textContent="Loading text recognition… internet is needed for the first load.";out.innerHTML="";
 try{if(!window.Tesseract){await new Promise((resolve,reject)=>{const sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";sc.onload=resolve;sc.onerror=()=>reject(new Error("OCR library could not load"));document.head.appendChild(sc);});}
 const result=await Tesseract.recognize(file,"eng",{logger:m=>{if(m.status==="recognizing text")status.textContent=`Reading timetable… ${Math.round((m.progress||0)*100)}%`;}});
 status.textContent="Text detected. Review and correct it below.";out.innerHTML=`<div class="field"><label>Recognized timetable text (editable)</label><textarea id="ocrText" rows="9">${esc(result.data.text||"")}</textarea></div><p class="muted">Timetable layouts differ, so please verify the detected text and add each correct day, subject and time using the form below.</p>`;
 }catch(e){status.textContent="Could not scan this image. Try a clearer photo or enter the timetable manually.";}
}
function renderSlots(){const sem=activeSem(),el=$("slotsList");if(!el)return;const arr=[...sem.timetable].sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.start.localeCompare(b.start));el.innerHTML=arr.length?arr.map(x=>`<div class="lecture-row"><div><strong>${esc(x.day)} · ${esc(subjectName(x.subjectId))}</strong><div class="lecture-time">${esc(x.start)}–${esc(x.end)}</div></div><button class="danger-btn" onclick="deleteSlot('${x.id}')">Remove</button></div>`).join(""):`<p class="muted">No lecture slots added.</p>`;}
function deleteSlot(id){const s=activeSem();s.timetable=s.timetable.filter(x=>x.id!==id);save();renderSlots();}
function renderAttendance(){
 const sem=activeSem(),t=totals(sem),target=Number(data.settings.attendanceTarget)||75;
 const per=sem.subjects.map(s=>{const rows=allRecords(sem).filter(x=>x.subjectId===s.id&&(x.status==="present"||x.status==="absent"));const p=rows.filter(x=>x.status==="present").length;return {s,p,total:rows.length,percent:pct(p,rows.length)};});
 $("pageContent").innerHTML=`<div class="stats-grid"><article class="stat-card blue"><span>Overall attendance</span><strong>${t.percent}%</strong><small>${t.p} present out of ${t.t}</small></article><article class="stat-card green"><span>Your target</span><strong>${target}%</strong><small>${t.percent>=target?"Target reached":"Target not reached yet"}</small></article></div><div class="card"><h3>Subject-wise attendance</h3>${per.map(x=>`<div class="record-row"><div style="flex:1"><strong>${esc(x.s.name)}</strong><div class="progress"><span style="width:${x.percent}%"></span></div><small class="muted">${x.p}/${x.total} lectures · ${x.percent}%</small></div></div>`).join("")||"<p class='muted'>No subjects yet.</p>"}</div><div class="card"><h3>Attendance history</h3><div id="historyList"></div></div><div class="notice">Attendance is based only on lectures you mark. Holidays and cancelled lectures are excluded. Verify your official college attendance separately.</div>`;
 const history=Object.entries(sem.attendance).sort((a,b)=>b[0].localeCompare(a[0]));$("historyList").innerHTML=history.length?history.map(([date,rows])=>`<div class="card"><strong>${fmtDate(date)}</strong>${rows.map(r=>`<div class="record-row"><span>${esc(subjectName(r.subjectId,sem))} · ${esc(r.start||"")}</span><select aria-label="Change attendance" onchange="editAttendance('${date}','${r.id}',this.value)"><option value="present" ${r.status==="present"?"selected":""}>Present</option><option value="absent" ${r.status==="absent"?"selected":""}>Absent</option><option value="cancelled" ${r.status==="cancelled"?"selected":""}>Cancelled</option></select></div>`).join("")}</div>`).join(""):"<p class='muted'>No attendance records yet.</p>";
}

async function compressProfilePhoto(file){
  const objectUrl=URL.createObjectURL(file);
  try{
    const img=await new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>reject(new Error("Image could not be opened"));
      image.src=objectUrl;
    });
    const maxSide=640,scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext("2d");
    if(!ctx)throw new Error("Canvas unavailable");
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg",0.82);
  }finally{URL.revokeObjectURL(objectUrl);}
}

function renderProfile(){
 const p=data.profile;
 const themes=[["light","Light"],["dark","Midnight"],["ocean","Ocean"],["purple","Royal Purple"]];
 $("pageContent").innerHTML=`
 <div class="profile-hero">
   <div class="avatar-large" id="profileAvatar">${p.photo?`<img src="${p.photo}" alt="Profile photo">`:esc(profileInitial())}</div>
   <div><div class="eyebrow">PERSONAL SPACE</div><h3>${esc(p.name||"Student")}</h3><p class="muted">Your profile is saved on this device.</p></div>
 </div>
 <div class="card">
  <h3>Personal information</h3>
  <form id="profileForm">
   <div class="field"><label>Your name</label><input name="name" maxlength="60" required value="${esc(p.name)}" placeholder="Enter your name"></div>
   <div class="field"><label>College name</label><input name="college" maxlength="100" value="${esc(p.college)}" placeholder="Your college"></div>
   <div class="field"><label>University</label><input name="university" maxlength="100" value="${esc(p.university)}" placeholder="Your university"></div>
   <div class="field"><label>Course / Branch</label><input name="course" maxlength="100" value="${esc(p.course)}" placeholder="e.g. IT Engineering"></div>
   <div class="field"><label>Profile photo</label><input id="profilePhotoInput" type="file" accept="image/*"></div>
   <div class="actions"><button class="primary-btn" type="submit">Save profile</button><button class="secondary-btn" type="button" id="removePhotoBtn">Remove photo</button></div>
  </form>
 </div>
 <div class="card">
  <h3>Choose your app theme</h3>
  <p class="muted">Your theme affects only this browser/device profile.</p>
  <div class="theme-grid">${themes.map(([id,label])=>`<button type="button" class="theme-choice ${p.theme===id?"selected":""}" data-theme-choice="${id}"><span class="theme-swatch ${id}"></span><strong>${label}</strong><small>${p.theme===id?"Selected":"Tap to apply"}</small></button>`).join("")}</div>
 </div>
 <div class="brand-lock"><strong>DHRUVAM</strong><span>Official app name · Cannot be changed</span></div>`;
 $("profileForm").onsubmit=e=>{
   e.preventDefault();const f=new FormData(e.target);
   p.name=String(f.get("name")||"").trim()||"Student";
   p.college=String(f.get("college")||"").trim();
   p.university=String(f.get("university")||"").trim();
   p.course=String(f.get("course")||"").trim();
   save();renderProfile();toast("Profile saved on this device.");
 };
 $("profilePhotoInput").onchange=async e=>{
   const file=e.target.files&&e.target.files[0];if(!file)return;
   if(!file.type.startsWith("image/")){toast("Choose an image file.");e.target.value="";return;}
   if(file.size>10*1024*1024){toast("Choose a photo smaller than 10 MB.");e.target.value="";return;}
   try{
     const photo=await compressProfilePhoto(file);
     const previousPhoto=p.photo;
     p.photo=photo;
     if(save()){renderProfile();toast("Profile photo saved.");}
     else{p.photo=previousPhoto;}
   }catch(err){toast("This photo could not be processed. Try another image.");}
   e.target.value="";
 };
 $("removePhotoBtn").onclick=()=>{p.photo="";save();renderProfile();toast("Profile photo removed.");};
 document.querySelectorAll("[data-theme-choice]").forEach(btn=>btn.onclick=()=>{
   p.theme=btn.dataset.themeChoice;save();renderProfile();toast("Theme updated.");
 });
}

function renderSettings(){
 const sem=activeSem();$("pageContent").innerHTML=`
 <div class="card"><h3>Semester manager</h3><div class="field"><label>Switch active semester</label><select id="switchSem">${data.semesters.map(s=>`<option value="${s.id}" ${s.id===sem.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select></div><div class="actions"><button class="secondary-btn" id="newSemBtn">+ Create semester</button><button class="secondary-btn" id="editSemBtn">Edit active semester</button></div><div class="field"><label>Semester start date</label><input id="semStart" type="date" value="${sem.startDate||""}"></div><div class="field"><label>Semester end date</label><input id="semEnd" type="date" value="${sem.endDate||""}"></div><button class="primary-btn" id="saveDates">Save semester dates</button></div>
 <div class="card"><h3>College settings</h3><div class="form-grid"><div class="field"><label>College starts</label><input id="collegeStart" type="time" value="${data.settings.collegeStart}"></div><div class="field"><label>College ends</label><input id="collegeEnd" type="time" value="${data.settings.collegeEnd}"></div></div><div class="field"><label>Working days</label><div class="day-checks">${DAYS.map(d=>`<label><input type="checkbox" class="workday" value="${d}" style="width:auto" ${data.settings.workingDays.includes(d)?"checked":""}> ${d.slice(0,3)}</label>`).join("")}</div></div><div class="field"><label>Attendance target (%)</label><input id="target" type="number" min="1" max="100" value="${data.settings.attendanceTarget}"></div><button class="primary-btn" id="saveCollege">Save college settings</button></div>
 <div class="card"><h3>Manage subjects – ${esc(sem.name)}</h3><form id="subjectForm" class="inline-form"><input name="subject" placeholder="New subject name" maxlength="80" required><button class="primary-btn">Add</button></form><div id="subjectsList"></div></div>
 <div class="card"><h3>GTU calendar connection</h3><p class="muted">GTU dates are not automatically imported in this first offline version. This section will later connect to a verified official GTU calendar source. You can currently set your semester dates manually.</p><a href="https://www.gtu.ac.in/" target="_blank" rel="noopener">Open official GTU website ↗</a></div>
 <div class="card"><h3>😂 Funny reminders</h3><p class="muted">Allow notifications for playful task and lecture reminders while DHRUVAM is open.</p><label><input id="funnyNotifyToggle" type="checkbox" style="width:auto" ${data.settings.funnyNotifications!==false?"checked":""}> Enable funny reminders</label><p><button class="secondary-btn" id="enableNotifyBtn" type="button">Allow notifications</button></p><p class="muted" id="notifyStatus"></p></div><div class="card"><h3>About DHRUVAM</h3><p class="muted">DHRUVAM · Personal student planner · Version 4.0</p><p class="muted">The app name is fixed. Personal details and themes can be changed from Profile.</p></div>`;
 $("funnyNotifyToggle").onchange=e=>{data.settings.funnyNotifications=e.target.checked;save();toast("Reminder setting saved.");};
 $("enableNotifyBtn").onclick=async()=>{if(!("Notification" in window)){ $("notifyStatus").textContent="This browser does not support notifications.";return;}const permission=await Notification.requestPermission();$("notifyStatus").textContent=permission==="granted"?"Notifications allowed. Keep DHRUVAM open for reminders.":"Permission was not granted.";if(permission==="granted")new Notification("DHRUVAM is ready! 🎉",{body:"Your tasks are waiting… don't let them win. 😜",icon:"./icon-192.png"});};
 $("switchSem").onchange=e=>{data.activeSemesterId=e.target.value;save();renderSettings();toast("Semester switched.");};
 $("newSemBtn").onclick=createSemester;
 $("editSemBtn").onclick=()=>{const n=prompt("Enter semester name:",sem.name);if(n&&n.trim()){sem.name=n.trim();save();renderSettings();}};
 $("saveDates").onclick=()=>{const a=$("semStart").value,b=$("semEnd").value;if(a&&b&&b<a){toast("End date cannot be before start date.");return;}sem.startDate=a;sem.endDate=b;save();toast("Semester dates saved.");};
 $("saveCollege").onclick=()=>{const a=$("collegeStart").value,b=$("collegeEnd").value;if(!a||!b||b<=a){toast("Check college start and end time.");return;}data.settings.collegeStart=a;data.settings.collegeEnd=b;data.settings.workingDays=[...document.querySelectorAll(".workday:checked")].map(x=>x.value);data.settings.attendanceTarget=Math.max(1,Math.min(100,Number($("target").value)||75));save();toast("College settings saved.");};
 $("subjectForm").onsubmit=e=>{e.preventDefault();const name=new FormData(e.target).get("subject").trim();if(!name)return;if(sem.subjects.some(s=>s.name.toLowerCase()===name.toLowerCase())){toast("Subject already exists.");return;}sem.subjects.push({id:uid("sub"),name,teacher:""});save();renderSettings();toast("Subject added.");};
 renderSubjects();
}
function renderSubjects(){const el=$("subjectsList"),sem=activeSem();if(!el)return;el.innerHTML=sem.subjects.length?sem.subjects.map(s=>`<div class="subject-row"><span>${esc(s.name)}</span><button class="danger-btn" onclick="removeSubject('${s.id}')">Remove</button></div>`).join(""):"<p class='muted'>No subjects added.</p>";}
function removeSubject(id){if(!confirm("Remove this subject? Existing attendance records will remain in history but the subject will be removed from the subject list."))return;const s=activeSem();s.subjects=s.subjects.filter(x=>x.id!==id);s.timetable=s.timetable.filter(x=>x.subjectId!==id);save();renderSettings();}
function createSemester(){const name=prompt("New semester name (e.g. Semester 4):");if(!name||!name.trim())return;const sem={id:uid("sem"),name:name.trim(),startDate:"",endDate:"",subjects:[],timetable:[],attendance:{},tasks:[],holidays:[]};data.semesters.push(sem);data.activeSemesterId=sem.id;save();renderSettings();toast("New semester created.");}

const taskJokes=["Your task is calling. Pick up! 📞😂","Future you says: please do this now. 😅","Your to-do list is getting dramatic. 🎭","Procrastination called. We declined. 😎"];
const attendanceJokes=["Lecture time! Your attendance needs you. 🏃","Your future percentage is watching. 👀","Don't let the attendance register miss you! 😂"];
let lastFunnyTaskHour="",lastFunnyClass="";
function runFunnyReminders(){if(data.settings.funnyNotifications===false||document.visibilityState==="hidden"||!("Notification" in window)||Notification.permission!=="granted")return;const now=new Date(),hour=now.toISOString().slice(0,13),time=now.toTimeString().slice(0,5),sem=activeSem();if(tasksForToday().some(t=>!t.done)&&now.getMinutes()===0&&lastFunnyTaskHour!==hour){lastFunnyTaskHour=hour;new Notification("DHRUVAM task reminder 😂",{body:taskJokes[now.getHours()%taskJokes.length],icon:"./icon-192.png"});}const slot=(sem.timetable||[]).find(x=>x.day===dayName()&&x.start===time);if(slot&&lastFunnyClass!==hour){lastFunnyClass=hour;new Notification("DHRUVAM attendance reminder 🎓",{body:attendanceJokes[now.getHours()%attendanceJokes.length],icon:"./icon-192.png"});}}
setInterval(runFunnyReminders,15000);

if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));}
applyTheme();
renderHome();
renderBrandProfile();
if(!history.state || !history.state.dhruvamRoot){
  history.replaceState({dhruvamRoot:true},"",location.href);
  history.pushState({dhruvamExitGuard:true},"",location.href);
}
