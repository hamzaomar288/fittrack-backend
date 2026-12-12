// Read the HTML form when the user submits it.
document.getElementById("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault(); // Stop the browser reloading the page.
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const name = document.getElementById("name").value.trim();
    const message = document.getElementById("message");
    // Validate input before sending it to the backend.
    if (!email.includes("@") || !password || name.length < 2 || password.length < 12) { message.textContent = "Check your input."; return; }
    try {
        // Send JSON and allow the browser to receive session cookies.
        const res = await fetch(`${API}/auth/register`, {
            method: "POST", headers: {"Content-Type":"application/json"}, credentials:"include",
            body: JSON.stringify({name, email, password})
        });
        const data = await res.json();
        if (res.ok) { alert("Account created. Please log in."); window.location.href = "login.html"; }
        else message.textContent = data.message || "Request failed";
    } catch(error) { message.textContent = "Could not connect to the backend."; }
});
