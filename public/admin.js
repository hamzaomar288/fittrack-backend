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
// Load statistics and detailed records from the backend.
async function start() {
    try {
        const user = await checkUser();
        if (user.role !== "admin") { location.href="home.html"; return; }
        const summary = await fetch(`${API}/admin/dashboard`, {credentials:"include"});
        showStats("stats", await readResponse(summary));
        // Load members.
        const res0 = await fetch(`${API}/admin/members`, {credentials:"include"});
        showRows("members", await readResponse(res0), ['id', 'name', 'email', 'role']);
        // Load booking-statistics.
        const res1 = await fetch(`${API}/admin/booking-statistics`, {credentials:"include"});
        showRows("booking-statistics", await readResponse(res1), ['program_name', 'total_bookings', 'pending_bookings', 'confirmed_bookings', 'cancelled_bookings']);
        // Load session-statistics.
        const res2 = await fetch(`${API}/admin/session-statistics`, {credentials:"include"});
        showRows("session-statistics", await readResponse(res2), ['program_name', 'session_date', 'capacity', 'occupied_places', 'available_places']);
    } catch(error) { message(error.message); }
}
start();
