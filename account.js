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

$("rows").onclick = async e => {
  const { id, act } = e.target.dataset;
  if (!act) return;
  if (act === "delete" && !e.target.dataset.sure) {
    e.target.dataset.sure = 1;
    e.target.textContent = "Tap again to delete";
    return;
  }
  const t = db.from("registrations");
  const { error } = await (act === "delete" ? t.delete() : t.update({ status: act })).eq("id", id);
  if (error) say(error.message);
  else render();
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

render();
