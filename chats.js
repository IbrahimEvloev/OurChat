document.addEventListener("DOMContentLoaded", () => {

  const chatList = document.getElementById("chatList");
  const logoutBtn = document.getElementById("logoutBtn");
  const searchInput = document.getElementById("searchInput");

  const logoutModal = document.getElementById("logoutModal");
  const confirmLogout = document.getElementById("confirmLogout");
  const cancelLogout = document.getElementById("cancelLogout");

  let users = JSON.parse(localStorage.getItem("users")) || {};
  let currentUser = localStorage.getItem("currentUser");

  if (!currentUser) {
    window.location.href = "index.html";
    return;
  }

  function renderChats(){
    chatList.innerHTML = "";

    Object.keys(users).forEach(name => {
      if(name === currentUser) return;

      const div = document.createElement("div");
      div.className = "p-3 border-b cursor-pointer hover:bg-gray-100 transition";
      div.textContent = name;

      div.addEventListener("click", () => {
        localStorage.setItem("currentChat", name);
        window.location.href = "chat.html";
      });

      chatList.appendChild(div);
    });
  }

  // Поиск
  searchInput.addEventListener("input", ()=>{
    const query = searchInput.value.toLowerCase();
    document.querySelectorAll("#chatList > div").forEach(chat => {
      chat.style.display = chat.textContent.toLowerCase().includes(query) ? "block" : "none";
    });
  });

  // Выйти — открыть модал
  logoutBtn.addEventListener("click", ()=>{
    logoutModal.classList.remove("hidden");
    logoutModal.classList.add("flex");
  });

  // Подтверждение выхода
  confirmLogout.addEventListener("click", ()=>{
    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentChat");
    window.location.href = "index.html";
  });

  // Отмена выхода
  cancelLogout.addEventListener("click", ()=>{
    logoutModal.classList.add("hidden");
    logoutModal.classList.remove("flex");
  });

  renderChats();

});