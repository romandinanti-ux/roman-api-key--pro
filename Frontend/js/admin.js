const API = "http://localhost:4000/api";
const socket = io("http://localhost:4000");

document.getElementById("loadPayments").addEventListener("click", async () => {
  const res = await fetch(`${API}/stats`);
  const data = await res.json();
  document.getElementById("list").innerHTML = "<li>Tidak ada pending manual</li>";
});

socket.on("apiLog", log => {
  const div = document.getElementById("logs");
  div.innerHTML += `<p>${log.email} - ${log.time}</p>`;
});
