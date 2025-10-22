const API_BASE = "http://localhost:4000/api";
let loggedIn = false;

// ================= LOGIN ====================
document.getElementById("login-btn").addEventListener("click", async () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorEl = document.getElementById("login-error");

  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (data.success) {
    loggedIn = true;
    document.getElementById("login-container").style.display = "none";
    document.getElementById("panel").style.display = "block";
    loadKeys();
  } else {
    errorEl.textContent = "❌ Username atau password salah!";
  }
});

// ================= LOAD KEYS ====================
async function loadKeys() {
  const res = await fetch(`${API_BASE}/key/list`);
  const data = await res.json();
  const listEl = document.getElementById("key-list");
  listEl.innerHTML = "";

  if (data.keys && data.keys.length > 0) {
    data.keys.forEach(k => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td class="mono">${k.key}</td>
        <td>${k.active ? "✅ Aktif" : "❌ Nonaktif"}</td>
        <td>
          <button class="toggle-btn" onclick="toggleKey('${k.key}')">🔄 Toggle</button>
          <button class="delete-btn" onclick="confirmDelete('${k.key}')">🗑️ Hapus</button>
        </td>
      `;
      listEl.appendChild(row);
    });
  } else {
    listEl.innerHTML = `<tr><td colspan="3">Belum ada API Key.</td></tr>`;
  }
}

// ================= GENERATE ====================
document.getElementById("generate-btn").addEventListener("click", async () => {
  await fetch(`${API_BASE}/key/generate`, { method: "POST" });
  loadKeys();
});

// ================= TOGGLE ====================
async function toggleKey(key) {
  await fetch(`${API_BASE}/key/toggle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key })
  });
  loadKeys();
}

// ================= DELETE (with confirmation) ====================
function confirmDelete(key) {
  const confirmBox = document.createElement("div");
  confirmBox.className = "confirm-box";
  confirmBox.innerHTML = `
    <div class="confirm-content">
      <p>Apakah Anda yakin ingin menghapus API Key ini?</p>
      <code>${key}</code>
      <div class="confirm-buttons">
        <button id="yes-btn">Ya, Hapus</button>
        <button id="no-btn">Batal</button>
      </div>
    </div>
  `;
  document.body.appendChild(confirmBox);

  document.getElementById("yes-btn").addEventListener("click", async () => {
    await fetch(`${API_BASE}/key/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key })
    });
    confirmBox.remove();
    loadKeys();
  });

  document.getElementById("no-btn").addEventListener("click", () => {
    confirmBox.remove();
  });
}

// ================= LOGOUT ====================
document.getElementById("logout-btn").addEventListener("click", () => {
  loggedIn = false;
  document.getElementById("panel").style.display = "none";
  document.getElementById("login-container").style.display = "block";
});
