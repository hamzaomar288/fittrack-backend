// Read the HTML form when the user submits it.
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault(); // Stop the browser reloading the page.
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    
    const message = document.getElementById("message");
    // Validate input before sending it to the backend.
    if (!email.includes("@") || !password ) { message.textContent = "Check your input."; return; }
    try {
        // Send JSON and allow the browser to receive session cookies.
        const res = await fetch(`${API}/auth/login`, {
            method: "POST", headers: {"Content-Type":"application/json"}, credentials:"include",
            body: JSON.stringify({email, password})
        });
        const data = await res.json();
        if (res.ok) {  window.location.href = "home.html"; }
        else message.textContent = data.message || "Request failed";
    } catch(error) { message.textContent = "Could not connect to the backend."; }
});
