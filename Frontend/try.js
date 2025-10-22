const API_URL = "http://localhost:4000/api";

document.getElementById("testApi").addEventListener("click", async () => {
  const apiKey = document.getElementById("apiKey").value;
  const res = await fetch(`${API_URL}/test`, {
    headers: { "x-api-key": apiKey }
  });

  const data = await res.json();
  document.getElementById("result").textContent = JSON.stringify(data, null, 2);
});

document.getElementById("bayar").addEventListener("click", () => {
  const plan = document.getElementById("plan").value;
  const status = document.getElementById("paymentStatus");

  // simulasi pembayaran
  setTimeout(() => {
    status.innerHTML = `✅ Pembayaran untuk paket <b>${plan}</b> berhasil!<br>API Key Anda aktif.`;
  }, 1000);
});
