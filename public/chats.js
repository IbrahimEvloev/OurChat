document.addEventListener("DOMContentLoaded", () => {
  const chatList = document.getElementById("chatList");
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const searchResult = document.getElementById("searchResult");
  const logoutBtn = document.getElementById("logoutBtn");

  const currentUser = localStorage.getItem("currentUser");

  if (!currentUser) {
    window.location.href = "index.html";
    return;
  }

  function renderChats() {
    chatList.innerHTML = "";

    const chats = JSON.parse(localStorage.getItem("chats")) || [];

    chats.forEach(phone => {
      const div = document.createElement("div");
      div.className = "p-3 border-b cursor-pointer hover:bg-gray-100";

      div.textContent = phone;

      div.onclick = () => {
        localStorage.setItem("currentChat", phone);
        window.location.href = "chat.html";
      };

      chatList.appendChild(div);
    });
  }

  searchBtn.onclick = async () => {
    const phone = searchInput.value.trim();

    if (!phone) {
      searchResult.textContent = "Введите номер";
      return;
    }

    try {
      const res = await fetch(`/search?phone=${phone}`);
      const data = await res.json();

      if (!res.ok) {
        searchResult.textContent = data.error;
        return;
      }

      searchResult.textContent = "Пользователь найден";

      let chats = JSON.parse(localStorage.getItem("chats")) || [];

      if (!chats.includes(phone)) {
        chats.push(phone);
      }

      localStorage.setItem("chats", JSON.stringify(chats));

      renderChats();

    } catch (err) {
      searchResult.textContent = "Ошибка сервера";
    }
  };

  logoutBtn.onclick = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  };

  renderChats();
});