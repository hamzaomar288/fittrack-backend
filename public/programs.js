
// Keep the selected record ID while editing.
let editingId = null;
let user;

// Load training programs from the backend.
async function loadRecords() {
    const res = await fetch(`${API}/programs`, {
        credentials: "include"
    });

    const data = await readResponse(res);

    showRows("rows", data.programs, [
        "id",
        "name",
        "description",
        "duration"
    ], (row, cell) => {

        // Only administrators can edit or delete programs.
        if (user.role === "admin") {
            actionButton(cell, "Edit", () => editRecord(row));
            actionButton(cell, "Delete", () => deleteRecord(row.id));
        }
    });
}

// Copy an existing program into the form.
function editRecord(row) {
    editingId = row.id;

    document.getElementById("formTitle").textContent =
        "Edit record " + row.id;

    document.getElementById("name").value =
        row.name ?? "";

    document.getElementById("description").value =
        row.description ?? "";

    document.getElementById("duration").value =
        row.duration ?? "";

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

// Create or update a training program.
document.getElementById("recordForm")
    .addEventListener("submit", async (e) => {

    e.preventDefault();

    // Read the form values.
    const name =
        document.getElementById("name").value.trim();

    const description =
        document.getElementById("description").value.trim();

    const duration = Number(
        document.getElementById("duration").value
    );

    try {
        // POST creates a program and PUT updates a program.
        const res = await fetch(
            `${API}/programs` +
            (editingId === null ? "" : "/" + editingId),
            {
                method: editingId === null ? "POST" : "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    description,
                    duration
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

// Delete a program after confirmation.
async function deleteRecord(id) {
    if (!confirm("Delete this record?")) return;

    const res = await fetch(`${API}/programs/${id}`, {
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

        // Hide the management form from normal members.
        document.getElementById("recordForm").hidden =
            user.role !== "admin";

        await loadRecords();

    } catch (error) {
        message(error.message);
    }
}

// Start the page.
start();
