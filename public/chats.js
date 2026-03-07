document.addEventListener("DOMContentLoaded", ()=>{
  const chatList = document.getElementById("chatList");
  const logoutBtn = document.getElementById("logoutBtn");
  const searchInput = document.getElementById("searchInput");
  const searchResult = document.getElementById("searchResult");

  const logoutModal = document.getElementById("logoutModal");
  const confirmLogout = document.getElementById("confirmLogout");
  const cancelLogout = document.getElementById("cancelLogout");

  const currentUser = localStorage.getItem("currentUser");
  if(!currentUser) window.location.href="index.html";

  // Список чатов (все пользователи кроме текущего)
  async function renderChats(){
    const res = await fetch("/search?phone="); // получаем всех пользователей
    chatList.innerHTML = "";
    Object.keys(window.users || {}).forEach(u=>{
      if(u === currentUser) return;
      const div = document.createElement("div");
      div.className="p-3 border-b cursor-pointer hover:bg-gray-100";
      div.textContent = u;
      div.addEventListener("click", ()=>{
        localStorage.setItem("currentChat", u);
        window.location.href="chat.html";
      });
      chatList.appendChild(div);
    });
  }

  // Поиск контактов
searchInput.addEventListener("input", async () => {
  const query = searchInput.value.trim();
  if (!query) { 
    searchResult.innerHTML = ""; 
    return; 
  }

  try {
    const res = await fetch(`/search?phone=${query}`);
    const data = await res.json();
    searchResult.innerHTML = "";
    if (res.ok) {
      data.forEach(phone => {
        const div = document.createElement("div");
        div.textContent = phone;
        div.className = "cursor-pointer text-blue-600 hover:underline mb-1";
        div.addEventListener("click", () => {
          localStorage.setItem("currentChat", phone);
          window.location.href = "chat.html";
        });
        searchResult.appendChild(div);
      });
    } else searchResult.textContent = data.error;
  } catch (err) {
    searchResult.textContent = "Ошибка соединения";
  }
});

  // Выход
  logoutBtn.addEventListener("click", ()=>{ logoutModal.classList.remove("hidden"); logoutModal.classList.add("flex"); });
  confirmLogout.addEventListener("click", ()=>{
    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentChat");
    window.location.href="index.html";
  });
  cancelLogout.addEventListener("click", ()=>{ logoutModal.classList.add("hidden"); logoutModal.classList.remove("flex"); });

  renderChats();
});