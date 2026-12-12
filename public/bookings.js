// Members see their own bookings; administrators see all bookings.
let user;
async function loadBookings() {
    const res = await fetch(`${API}/bookings` + (user.role === "admin" ? "" : "/my"), {credentials:"include"});
    showRows("rows", await readResponse(res), ['id', 'member_name', 'program_name', 'session_date', 'start_time', 'status'], (row, cell) => {
        if (row.status !== "cancelled") actionButton(cell,"Cancel",()=>changeBooking(row.id,"cancel"));
        if (user.role === "admin" && row.status === "pending") actionButton(cell,"Confirm",()=>changeBooking(row.id,"status"));
    });
}
// PATCH changes the booking status without deleting the record.
async function changeBooking(id, action) {
    if (!confirm("Change booking status?")) return;
    const res = await fetch(`${API}/bookings/${id}/${action}`, {method:"PATCH", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify(action === "status" ? {status:"confirmed"} : {})});
    const data = await readResponse(res); message(data.message); await loadBookings();
}
async function start() { try { user=await checkUser(); await loadBookings(); } catch(error) { message(error.message); } }
start();
