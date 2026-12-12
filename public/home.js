// Display statistics returned by the database API.
function showStats(id, data) {
    const box = document.getElementById(id); box.replaceChildren();
    for (const key of Object.keys(data)) {
        const card = document.createElement("article");
        const label = document.createElement("p"); label.textContent = key.replaceAll("_", " ");
        const value = document.createElement("strong"); value.textContent = data[key] ?? 0;
        card.append(label, value); box.appendChild(card);
    }
}
// Load the correct dashboard for the logged-in role.
async function loadHome() { try { const user = await checkUser(); const res = await fetch(`${API}/${user.role === "admin" ? "admin/dashboard" : "progress/summary"}`, {credentials:"include"}); showStats("stats", await readResponse(res)); } catch(error) { message(error.message); } }
loadHome();
