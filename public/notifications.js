// Receive live notifications over the existing secure WebSocket.
const socket = new WebSocket("wss://" + location.host + "/ws");
socket.addEventListener("message", (e) => {
    try { const data = JSON.parse(e.data); document.getElementById("notice").textContent = data.message || data.type; } catch(error) { console.error(error); }
});
socket.addEventListener("close", () => { document.getElementById("notice").textContent = "Live notifications disconnected"; });
