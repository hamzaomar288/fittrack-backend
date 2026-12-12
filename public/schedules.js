
// Keep the selected record ID while editing.
let editingId = null;
let user;

// Load schedules from the backend.
async function loadRecords() {
    const res = await fetch(`${API}/schedules`, {
        credentials: "include"
    });

    const data = await readResponse(res);

    showRows("rows", data.schedules, [
        "id",
        "program_id",
        "program_name",
        "session_date",
        "start_time",
        "capacity"
    ], (row, cell) => {

        if (user.role === "admin") {
            actionButton(cell, "Edit", () => editRecord(row));
            actionButton(cell, "Delete", () => deleteRecord(row.id));
        } else {
            actionButton(cell, "Book", () => bookSession(row.id));
        }
    });
}

// Copy an existing schedule into the form.
function editRecord(row) {
    editingId = row.id;

    document.getElementById("formTitle").textContent =
        "Edit record " + row.id;

    document.getElementById("program_id").value =
        row.program_id ?? "";

    document.getElementById("session_date").value =
        String(row.session_date || "").slice(0, 10);

    document.getElementById("start_time").value =
        String(row.start_time || "").slice(0, 5);

    document.getElementById("capacity").value =
        row.capacity ?? "";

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

// Create or update a schedule.
document.getElementById("recordForm")
    .addEventListener("submit", async (e) => {

    e.preventDefault();

    // Read the form values.
    const program_id = Number(
        document.getElementById("program_id").value
    );

    const session_date =
        document.getElementById("session_date").value;

    const start_time =
        document.getElementById("start_time").value;

    const capacity = Number(
        document.getElementById("capacity").value
    );

    try {
        // POST creates a record and PUT updates a record.
        const res = await fetch(
            `${API}/schedules` +
            (editingId === null ? "" : "/" + editingId),
            {
                method: editingId === null ? "POST" : "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    program_id,
                    session_date,
                    start_time,
                    capacity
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

// Delete a schedule after confirmation.
async function deleteRecord(id) {
    if (!confirm("Delete this record?")) return;

    const res = await fetch(`${API}/schedules/${id}`, {
        method: "DELETE",
        credentials: "include"
    });

    const data = await readResponse(res);

    message(data.message || "Deleted");

    await loadRecords();
}

// Allow members to book a training session.
async function bookSession(id) {
    const res = await fetch(`${API}/bookings`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            schedule_id: id
        })
    });

    const data = await readResponse(res);

    message(data.message || "Booked");
}

// Check authentication before loading the page.
async function start() {
    try {
        user = await checkUser();

        // Only administrators can manage schedules.
        document.getElementById("recordForm").hidden =
            user.role !== "admin";

        await loadRecords();

    } catch (error) {
        message(error.message);
    }
}

// Start the page.
start();
