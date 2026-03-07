document.addEventListener("DOMContentLoaded", () => {

  const chatList = document.getElementById("chatList");
  const logoutBtn = document.getElementById("logoutBtn");
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const searchResult = document.getElementById("searchResult");

  const currentUser = localStorage.getItem("currentUser");
  if(!currentUser) window.location.replace("index.html");

  // Поиск пользователя
  searchBtn.addEventListener("click", async ()=>{
    const phone = searchInput.value.trim();
    if(!phone){ searchResult.textContent="Введите номер"; return; }

    try{
      const res = await fetch(`/search?phone=${phone}`);
      const data = await res.json();
      if(res.ok) searchResult.textContent=`Пользователь найден: ${data.phone}`;
      else searchResult.textContent = data.error;
    }catch(err){ searchResult.textContent="Ошибка сервера"; }
  });

});