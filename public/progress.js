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
        const summary = await fetch(`${API}/progress/summary`, {credentials:"include"});
        showStats("stats", await readResponse(summary));
        // Load exercises.
        const res0 = await fetch(`${API}/progress/exercises`, {credentials:"include"});
        showRows("exercises", await readResponse(res0), ['exercise_name', 'total_workouts', 'max_weight', 'average_weight', 'total_volume']);
        // Load history.
        const res1 = await fetch(`${API}/progress/history`, {credentials:"include"});
        showRows("history", await readResponse(res1), ['workout_date', 'exercise_name', 'total_minutes', 'max_weight', 'total_volume']);
    } catch(error) { message(error.message); }
}
start();
