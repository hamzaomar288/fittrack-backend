
// Keep the selected record ID while editing.
let editingId = null;
let user;

// Load workouts from the backend.
async function loadRecords() {
    const res = await fetch(`${API}/workouts`, {
        credentials: "include"
    });

    const data = await readResponse(res);

    showRows("rows", data, [
        "id",
        "exercise_name",
        "sets",
        "reps",
        "weight",
        "duration",
        "workout_date"
    ], (row, cell) => {

        actionButton(cell, "Edit", () => editRecord(row));
        actionButton(cell, "Delete", () => deleteRecord(row.id));
    });
}

// Copy an existing workout into the form.
function editRecord(row) {
    editingId = row.id;

    document.getElementById("formTitle").textContent =
        "Edit record " + row.id;

    document.getElementById("exercise_name").value =
        row.exercise_name ?? "";

    document.getElementById("sets").value =
        row.sets ?? "";

    document.getElementById("reps").value =
        row.reps ?? "";

    document.getElementById("weight").value =
        row.weight ?? "";

    document.getElementById("duration").value =
        row.duration ?? "";

    document.getElementById("workout_date").value =
        String(row.workout_date || "").slice(0, 10);

    document.getElementById("recordForm").scrollIntoView();
}

// Clear the form and reset the editing ID.
function clearForm() {
    editingId = null;

    // Use the original HTML form reset function.
    HTMLFormElement.prototype.reset.call(
        document.getElementById("recordForm")
    );

    document.getElementById("formTitle").textContent =
        "Add record";
}

// Clear the form when the Clear button is clicked.
document.getElementById("reset")
    .addEventListener("click", clearForm);

// Create or update a workout.
document.getElementById("recordForm")
    .addEventListener("submit", async (e) => {

    e.preventDefault();

    // Read the exercise name.
    const exercise_name =
        document.getElementById("exercise_name").value.trim();

    // Optional fields become null when left empty.
    const sets =
        document.getElementById("sets").value === ""
        ? null
        : Number(document.getElementById("sets").value);

    const reps =
        document.getElementById("reps").value === ""
        ? null
        : Number(document.getElementById("reps").value);

    const weight =
        document.getElementById("weight").value === ""
        ? null
        : Number(document.getElementById("weight").value);

    const duration = Number(
        document.getElementById("duration").value
    );

    const workout_date =
        document.getElementById("workout_date").value;

    try {
        // POST creates a workout and PUT updates a workout.
        const res = await fetch(
            `${API}/workouts` +
            (editingId === null ? "" : "/" + editingId),
            {
                method: editingId === null ? "POST" : "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    exercise_name,
                    sets,
                    reps,
                    weight,
                    duration,
                    workout_date
                })
            }
        );

        const data = await readResponse(res);

        message(data.message || "Saved");

        // Clear the form and refresh the table.
        clearForm();
        await loadRecords();

    } catch (error) {
        message(error.message);
    }
});

// Delete a workout after confirmation.
async function deleteRecord(id) {
    if (!confirm("Delete this record?")) return;

    const res = await fetch(`${API}/workouts/${id}`, {
        method: "DELETE",
        credentials: "include"
    });

    const data = await readResponse(res);

    message(data.message || "Deleted");

    await loadRecords();
}

// Check authentication before loading the page.
async function start() {
    try {
        user = await checkUser();

        document.getElementById("recordForm").hidden = false;

        await loadRecords();

    } catch (error) {
        message(error.message);
    }
}

// Start the page.
start();
