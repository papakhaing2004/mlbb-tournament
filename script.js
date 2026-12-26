/* ===== Lord's Arena : edit the sample data below with your own ===== */
const TOURNAMENTS = [
  {id:"t1", name:"Lord's Opening Cup", date:"2026-12-20", status:"open", prize:"USD 500", slots:16},
  {id:"t2", name:"Winter Crown Clash", date:"2027-01-17", status:"open", prize:"USD 1,000", slots:32},
  {id:"t3", name:"Autumn Open 2026", date:"2026-10-11", status:"done", prize:"USD 800", slots:16,
    results:[{pos:1,team:"Night Owls",pts:21},{pos:2,team:"Crimson Fang",pts:18},{pos:3,team:"Storm Riders",pts:15},{pos:4,team:"Jade Dynasty",pts:12}]},
  {id:"t4", name:"Summer Showdown 2026", date:"2026-07-05", status:"done", prize:"USD 600", slots:16,
    results:[{pos:1,team:"Crimson Fang",pts:24},{pos:2,team:"Night Owls",pts:19},{pos:3,team:"Iron Wolves",pts:14},{pos:4,team:"Storm Riders",pts:11}]}
];
const SEED_PLAYERS = [
  {ign:"Nocturne",name:"Alex Tan",team:"Night Owls",role:"Jungler",rank:"Mythical Glory",gid:"100200301",sid:"2101"},
  {ign:"Vermilion",name:"Daniel Lim",team:"Crimson Fang",role:"Gold Lane",rank:"Mythical Immortal",gid:"100200302",sid:"2044"},
  {ign:"Tempest",name:"Rizal Ahmad",team:"Storm Riders",role:"Mid Lane",rank:"Mythical Honor",gid:"100200303",sid:"3310"},
  {ign:"Jade",name:"Wei Chen",team:"Jade Dynasty",role:"Roam",rank:"Mythical Glory",gid:"100200304",sid:"1988"},
  {ign:"Ironclad",name:"Marcus Lee",team:"Iron Wolves",role:"EXP Lane",rank:"Mythic",gid:"100200305",sid:"2750"}
];

/* Registrations are saved in this browser only. Full details are emailed via Netlify Forms. */
const KEY = "lordsarena_registrations_v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} };
const allPlayers = () => [...SEED_PLAYERS, ...load()];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate = d => new Date(d + "T00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});

/* ----- Navigation ----- */
function show(name){
  document.querySelectorAll("main section").forEach(s => s.hidden = s.id !== name);
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-current", b.dataset.go === name));
  if (name === "players") renderPlayers();
  if (name === "results") renderResults();
  if (name === "home") renderStats();
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-go]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); show(el.dataset.go); }));
$("yr").textContent = new Date().getFullYear();

/* ----- Home ----- */
const today = new Date(); today.setHours(0,0,0,0);
const open = TOURNAMENTS.filter(t => t.status === "open" && new Date(t.date + "T00:00") >= today)
  .sort((a,b) => a.date.localeCompare(b.date));
if (open.length) {
  const days = Math.round((new Date(open[0].date + "T00:00") - today) / 864e5);
  $("next").textContent = open[0].name + (days ? ` starts in ${days} day${days > 1 ? "s" : ""}` : " starts today");
  $("next").hidden = false;
}
function renderStats(){
  $("sT").textContent = TOURNAMENTS.length;
  $("sP").textContent = allPlayers().length;
  $("sO").textContent = open.length;
}
$("upcoming").innerHTML = open.map(t => `
  <div class="card">
    <span class="tag open">Registration open</span>
    <h3>${esc(t.name)}</h3>
    <p class="muted">${fmtDate(t.date)}<br>Prize pool: ${esc(t.prize)}<br>${t.slots} team slots</p>
    <button class="btn primary" data-pick="${t.id}">Register</button>
  </div>`).join("") || '<p class="muted">New tournaments will be announced soon.</p>';
$("tour").innerHTML = '<option value="">Select tournament</option>' + open.map(t => `<option value="${t.id}">${esc(t.name)} (${fmtDate(t.date)})</option>`).join("");
document.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { show("register"); $("tour").value = b.dataset.pick; $("name").focus(); });
renderStats();

/* ----- Registration ----- */
const isTeam = () => document.querySelector('input[name="reg_type"]:checked').value === "Team of 5";
function syncType(){
  const t = isTeam();
  $("teamWrap").hidden = !t; $("members").hidden = !t;
}
document.querySelectorAll('input[name="reg_type"]').forEach(r => r.addEventListener("change", syncType));

/* Myanmar phone: 09XXXXXXXXX (also accepts +959... or 959...) */
function normPhone(v){
  let p = v.replace(/[\s\-()]/g, "");
  if (p.startsWith("+959")) p = "0" + p.slice(3);
  else if (p.startsWith("959")) p = "0" + p.slice(2);
  return p;
}
const rules = {
  name: v => v.trim().length >= 2 || "Enter your full name.",
  ign:  v => v.trim().length >= 2 || "Enter your in-game name.",
  gid:  v => /^\d{6,12}$/.test(v.trim()) || "Game ID must be 6 to 12 digits.",
  sid:  v => /^\d{3,6}$/.test(v.trim()) || "Server ID must be 3 to 6 digits.",
  phone:v => /^09\d{7,9}$/.test(normPhone(v)) || "Enter a Myanmar number like 09893510061.",
  email:v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Enter a valid email address.",
  role: v => !!v || "Select your main role.",
  rank: v => !!v || "Select your current rank.",
  tour: v => !!v || "Select a tournament."
};
const setErr = (k, msg) => { const el = document.querySelector(`[data-for="${k}"]`); if (el) el.textContent = msg || ""; };

$("regForm").addEventListener("submit", e => {
  e.preventDefault();
  const team = isTeam();
  let ok = true;
  for (const k in rules) { const r = rules[k]($(k).value); setErr(k, r === true ? "" : r); if (r !== true) ok = false; }
  setErr("team",""); setErr("members","");

  const players = [{ign:$("ign").value.trim(), gid:$("gid").value.trim(), sid:$("sid").value.trim()}];
  if (team) {
    if ($("team").value.trim().length < 2) { setErr("team","Enter your team name."); ok = false; }
    for (let i = 2; i <= 5; i++) {
      const m = {ign:$("m"+i+"_ign").value.trim(), gid:$("m"+i+"_gid").value.trim(), sid:$("m"+i+"_sid").value.trim()};
      if (m.ign.length < 2 || !/^\d{6,12}$/.test(m.gid) || !/^\d{3,6}$/.test(m.sid)) {
        setErr("members", "Fill in IGN, Game ID (6-12 digits) and Server ID (3-6 digits) for Player " + i + "."); ok = false; break;
      }
      players.push(m);
    }
    if (ok && new Set(players.map(p => p.gid)).size !== players.length) { setErr("members","Each player needs a different Game ID."); ok = false; }
  }
  if (!ok) {
    const bad = [...document.querySelectorAll("#regForm .error")].find(x => x.textContent);
    if (bad) { bad.scrollIntoView({block:"center"}); bad.parentElement.querySelector("input,select")?.focus({preventScroll:true}); }
    return;
  }

  const tour = $("tour").value, list = load();
  const taken = players.find(p => list.some(x => x.gid === p.gid && x.tour === tour));
  if (taken) { setErr(team ? "members" : "gid", "Game ID " + taken.gid + " is already registered for that tournament."); return; }
  const teamName = team ? $("team").value.trim() : "Solo";
  if (team && list.some(x => x.tour === tour && x.team.toLowerCase() === teamName.toLowerCase())) { setErr("team","This team name is already registered for that tournament."); return; }

  const t = TOURNAMENTS.find(x => x.id === tour);
  const code = "LA-" + Math.random().toString(36).slice(2,8).toUpperCase();
  const phone = normPhone($("phone").value);

  const data = {
    "form-name":"registration", "bot-field":"",
    subject: `New registration ${code} - ${t.name}`,
    reg_type: team ? "Team of 5" : "Solo", registration_code: code, tournament: t.name,
    name:$("name").value.trim(), ign:players[0].ign, gid:players[0].gid, sid:players[0].sid,
    phone, email:$("email").value.trim(), team:teamName, role:$("role").value, rank:$("rank").value
  };
  for (let i = 2; i <= 5; i++) {
    const p = players[i-1] || {ign:"",gid:"",sid:""};
    data["m"+i+"_ign"] = p.ign; data["m"+i+"_gid"] = p.gid; data["m"+i+"_sid"] = p.sid;
  }

  const btn = e.submitter; btn.disabled = true; btn.textContent = "Submitting...";
  const box = $("done");
  fetch("/", {method:"POST", headers:{"Content-Type":"application/x-www-form-urlencoded"}, body:new URLSearchParams(data).toString()})
    .then(r => { if (!r.ok) throw new Error("fail");
      players.forEach((p, i) => list.push({code, tour, ign:p.ign, gid:p.gid, sid:p.sid, team:teamName,
        name: i === 0 ? data.name : "-", role: i === 0 ? data.role : (team ? "Team member" : ""), rank: i === 0 ? data.rank : "-"}));
      save(list);
      box.className = "notice"; box.hidden = false;
      box.innerHTML = `<strong>Registration received.</strong><br>${team ? "Team " + esc(teamName) : esc(data.ign)} is registered for ${esc(t.name)}.<br>Your registration code: <strong class="code">${code}</strong> <button type="button" class="copy">Copy code</button>`;
      box.querySelector(".copy").onclick = ev => navigator.clipboard?.writeText(code).then(() => ev.target.textContent = "Copied");
      box.scrollIntoView({block:"center"});
      $("regForm").reset(); syncType(); renderStats(); })
    .catch(() => { box.className = "notice bad"; box.hidden = false;
      box.textContent = "Your registration was not sent. Check your connection and try again."; box.scrollIntoView({block:"center"}); })
    .finally(() => { btn.disabled = false; btn.textContent = "Submit registration"; });
});

/* ----- Results ----- */
function renderResults(){
  const q = $("qr").value.trim().toLowerCase();
  const done = TOURNAMENTS.filter(t => t.status === "done").filter(t =>
    !q || t.name.toLowerCase().includes(q) || t.results.some(r => r.team.toLowerCase().includes(q)));
  $("resList").innerHTML = done.length ? done.map(t => `
    <h3 class="res-head">${esc(t.name)} <span class="tag done">Completed</span></h3>
    <p class="muted">${fmtDate(t.date)} &middot; Prize pool ${esc(t.prize)}</p>
    <div class="scroll"><table><thead><tr><th>Place</th><th>Team</th><th>Points</th></tr></thead><tbody>
    ${t.results.map(r => `<tr><td>${r.pos}</td><td>${esc(r.team)}</td><td>${r.pts}</td></tr>`).join("")}
    </tbody></table></div>`).join("") : '<p class="muted">No results match your search.</p>';
}
$("qr").addEventListener("input", renderResults);

/* ----- Players ----- */
function renderPlayers(){
  const q = $("qp").value.trim().toLowerCase();
  const list = allPlayers().filter(p => !q || [p.ign,p.team,p.role,p.name].some(x => x.toLowerCase().includes(q)));
  $("plEmpty").hidden = list.length > 0;
  $("plList").innerHTML = list.map(p => `
    <button class="card player" data-ign="${esc(p.ign)}" data-gid="${esc(p.gid)}">
      <h3>${esc(p.ign)}</h3>
      <div class="muted">${esc(p.team)}</div>
      <div style="margin-top:10px">${[p.role,p.rank].filter(x => x && x !== "-").map(x => `<span class="tag">${esc(x)}</span>`).join(" ")}</div>
    </button>`).join("");
  document.querySelectorAll(".player").forEach(b => b.onclick = () => {
    const p = allPlayers().find(x => x.gid === b.dataset.gid && x.ign === b.dataset.ign);
    $("dlgTitle").textContent = p.ign;
    $("dlgBody").innerHTML = `<dt>Name</dt><dd>${esc(p.name)}</dd><dt>Team</dt><dd>${esc(p.team)}</dd><dt>Role</dt><dd>${esc(p.role || "-")}</dd><dt>Rank</dt><dd>${esc(p.rank)}</dd><dt>Game ID</dt><dd>${esc(p.gid)} (${esc(p.sid)})</dd>`;
    $("dlg").showModal();
  });
}
$("qp").addEventListener("input", renderPlayers);
$("dlgClose").onclick = () => $("dlg").close();
