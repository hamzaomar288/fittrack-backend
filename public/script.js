// Display server messages safely as text, not HTML.
function message(text) { document.getElementById("message").textContent = text; }
// Check the session cookie before showing protected data.
async function checkUser() {
    const res = await fetch(`${API}/auth/me`, { credentials: "include" });
    if (res.status === 401) { window.location.href = "login.html"; throw new Error("Please log in"); }
    if (!res.ok) throw new Error("Could not check session");
    const data = await res.json();
    document.getElementById("identity").textContent = data.user.name + " · " + data.user.role;
    document.querySelectorAll("[data-admin]").forEach(el => el.hidden = data.user.role !== "admin");
    document.querySelectorAll("[data-member]").forEach(el => el.hidden = data.user.role === "admin");
    return data.user;
}
// Build table rows using textContent to avoid injecting HTML from the database.
function showRows(id, rows, fields, actions) {
    const body = document.getElementById(id);
    body.replaceChildren();
    for (const row of rows) {
        const tr = document.createElement("tr");
        for (const field of fields) {
            const td = document.createElement("td");
            td.textContent = row[field] ?? "—";
            tr.appendChild(td);
        }
        if (actions) { const td = document.createElement("td"); actions(row, td); tr.appendChild(td); }
        body.appendChild(tr);
    }
    if (!rows.length) { const tr = body.insertRow(); const td = tr.insertCell(); td.colSpan = fields.length + (actions ? 1 : 0); td.textContent = "No records yet."; }
}
// Create a button for a specific database record.
function actionButton(cell, label, action) {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", async () => { button.disabled = true; try { await action(); } catch (error) { message(error.message); } finally { button.disabled = false; } });
    cell.appendChild(button);
}
// Convert a JSON response and report errors from the backend.
async function readResponse(res) {
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}
// End the server session before returning to login.
document.getElementById("logout").addEventListener("click", async () => {
    try { await readResponse(await fetch(`${API}/auth/logout`, {method:"POST", credentials:"include"})); window.location.href="login.html"; }
    catch(error) { message(error.message); }
});
// Save only display preferences in server-managed cookies.
let theme = "dark";
const section = location.pathname.split("/").pop().replace(".html", "");
async function savePreference() {
    await readResponse(await fetch(`${API}/preferences`, {method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({theme, section})}));
}
async function loadPreference() {
    try { const data = await readResponse(await fetch(`${API}/preferences`, {credentials:"include"})); theme=data.theme; document.body.classList.toggle("light",theme==="light"); await savePreference(); } catch(error) { console.error(error); }
}
document.getElementById("theme").addEventListener("click", async () => {
    theme = theme === "dark" ? "light" : "dark";
    document.body.classList.toggle("light",theme === "light");
    try { await savePreference(); } catch(error) { message(error.message); }
});
loadPreference();
