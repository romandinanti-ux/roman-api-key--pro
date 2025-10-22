const API = "http://localhost:4000/api";

document.getElementById("buyBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const plan = document.getElementById("plan").value;
  const method = document.getElementById("method").value;
  const proof = document.getElementById("proof").files[0];
  if (!proof) return alert("Upload bukti dulu!");

  const fd = new FormData();
  fd.append("email", email);
  fd.append("plan", plan);
  fd.append("method", method);
  fd.append("proof", proof);

  const res = await fetch(`${API}/purchase`, { method: "POST", body: fd });
  const data = await res.json();
  if (data.success) alert("✅ Pembelian terkirim, tunggu verifikasi admin");
});
