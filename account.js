const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const say = t => $("msg").textContent = t || "";

async function render(){
  const { data: { session } } = await db.auth.getSession();
  $("auth").hidden = !!session;
  $("dash").hidden = !session;
  if (!session) return;

  const { data: admin } = await db.rpc("is_admin");
  $("who").textContent = admin ? "Admin: all registrations" : "My registrations";
  $("resAdmin").hidden = !admin;
  if (admin) loadResults();

  const { data, error } = await db.from("registrations").select("*").order("created_at", { ascending: false });
  if (error) return say(error.message);
  say(data.length ? "" : "No registrations yet.");

  $("rows").innerHTML = data.map(r => `<tr>
    <td>${esc(r.code)}</td>
    <td><b>${esc(r.team)}</b><br>${r.players.map(p => `${esc(p.ign)} (${esc(p.gid)} / ${esc(p.sid)})`).join("<br>")}</td>
    <td>${esc(r.name)}<br>${esc(r.phone)}<br>${esc(r.email)}</td>
    <td>${esc(r.status)}${admin ? `<br>${["approved", "rejected", "delete"].map(a =>
      `<button data-id="${r.id}" data-act="${a}">${{ approved: "Approve", rejected: "Reject", delete: "Delete" }[a]}</button>`).join(" ")}` : ""}</td></tr>`).join("");
}

async function loadResults(){
  const { data, error } = await db.from("results").select("*").order("tour_date", { ascending: false }).order("pos");
  if (error) return $("rmsg").textContent = error.message;
  $("resRows").innerHTML = data.map(r => `<tr>
    <td>${esc(r.tour)} (${esc(r.tour_date)})</td><td>${r.pos}. ${esc(r.team)}</td><td>${r.pts} pts</td>
    <td><button data-rid="${r.id}">Delete</button></td></tr>`).join("");
}

// returns true on the second tap
function confirmed(btn){
  if (btn.dataset.sure) return true;
  btn.dataset.sure = 1;
  btn.textContent = "Tap again to delete";
  return false;
}

$("rows").onclick = async e => {
  const { id, act } = e.target.dataset;
  if (!act) return;
  if (act === "delete" && !confirmed(e.target)) return;
  const t = db.from("registrations");
  const { error } = await (act === "delete" ? t.delete() : t.update({ status: act })).eq("id", id);
  if (error) say(error.message);
  else render();
};

$("resForm").onsubmit = async e => {
  e.preventDefault();
  const { error } = await db.from("results").insert({
    tour: $("rt").value.trim(), tour_date: $("rd").value, prize: $("rz").value.trim(),
    pos: Number($("rp").value), team: $("rn").value.trim(), pts: Number($("rs").value)
  });
  if (error) return $("rmsg").textContent = error.code === "23505" ? "That place already has a team." : error.message;
  $("rmsg").textContent = "Result saved.";
  $("rp").value = $("rn").value = $("rs").value = "";
  loadResults();
};

$("resRows").onclick = async e => {
  const { rid } = e.target.dataset;
  if (!rid || !confirmed(e.target)) return;
  const { error } = await db.from("results").delete().eq("id", rid);
  if (error) $("rmsg").textContent = error.message;
  else loadResults();
};

$("auth").onsubmit = async e => {
  e.preventDefault();
  const cred = { email: $("em").value.trim(), password: $("pw").value };
  const up = e.submitter.value === "up";
  say("Please wait...");
  const { data, error } = up ? await db.auth.signUp(cred) : await db.auth.signInWithPassword(cred);
  if (error) return say(error.message);
  if (up && !data.session) return say("Check your email to confirm your account, then log in.");
  say();
  render();
};

$("out").onclick = async () => {
  await db.auth.signOut();
  $("rows").innerHTML = "";
  say();
  render();
};

// auto-refresh
function refresh(){
  if (!document.hidden && !$("dash").hidden && !document.querySelector("[data-sure]")) render();
}
setInterval(refresh, 10000);
document.addEventListener("visibilitychange", refresh);

render();
