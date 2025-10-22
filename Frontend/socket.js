// socket.js
const socket = io("http://localhost:4000");

// Jika halaman user
if (window.location.pathname.includes("user.html")) {
  const notifContainer = document.getElementById("notifContainer");

  socket.on("receiveNotification", (msg) => {
    console.log("📢 Notif diterima:", msg);
    const div = document.createElement("div");
    div.className = "notif";
    div.innerHTML = `<strong>${msg.title}</strong><br>${msg.body}`;
    notifContainer.prepend(div);

    // Push notifikasi browser
    if (Notification.permission === "granted") {
      new Notification(msg.title, { body: msg.body, icon: "/logo.png" });
    }
  });
}

// Jika halaman admin
if (window.location.pathname.includes("admin.html")) {
  const form = document.getElementById("notifForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("notifTitle").value;
    const body = document.getElementById("notifBody").value;
    socket.emit("sendNotification", { title, body });
    alert("✅ Notifikasi dikirim ke semua user!");
  });
}
