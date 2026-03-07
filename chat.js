document.addEventListener("DOMContentLoaded", () => {

  const chatTitle = document.getElementById("chatTitle");
  const chatStatus = document.getElementById("chatStatus");
  const messages = document.getElementById("messages");
  const wrapper = document.getElementById("messagesWrapper");
  const input = document.getElementById("input");
  const sendBtn = document.getElementById("sendBtn");

  let currentChat = localStorage.getItem("currentChat") || "bot";
  let users = JSON.parse(localStorage.getItem("users")) || {};
  let currentUser = localStorage.getItem("currentUser");

  if(!currentUser) window.location.href="index.html";

  // Онлайн статус
  users[currentUser].online = true;
  localStorage.setItem("users", JSON.stringify(users));
  window.addEventListener("beforeunload", ()=>{
    users[currentUser].online = false;
    localStorage.setItem("users", JSON.stringify(users));
  });

  let chats = JSON.parse(localStorage.getItem("chats")) || {};
  if(!chats[currentChat]) chats[currentChat] = [];

  function getTime(){ 
    const d = new Date(); 
    return d.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
  }

  function generateId(){
    return '_' + Math.random().toString(36).substr(2, 9);
  }

  // Создаем модальное окно подтверждения удаления
  const deleteModal = document.createElement("div");
  deleteModal.className = "fixed inset-0 bg-black/40 flex items-center justify-center hidden z-50";
  deleteModal.innerHTML = `
    <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 w-80 text-center">
      <p class="mb-4 text-gray-900 dark:text-white">Удалить это сообщение?</p>
      <div class="flex flex-col gap-2">
        <button id="modalDeleteBtn" class="py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 transition">Удалить</button>
        <button id="modalCancelBtn" class="py-2 rounded-xl bg-gray-200 text-gray-900 hover:bg-gray-300 transition">Отмена</button>
      </div>
    </div>
  `;
  document.body.appendChild(deleteModal);

  let selectedMsgId = null;

  function addMessage(msgObj){
    const {id, text, me, time} = msgObj;

    const msg = document.createElement("div");
    msg.className = "flex items-start gap-2 max-w-[75%] " + (me?"ml-auto flex-row-reverse":"mr-auto");
    msg.innerHTML = me
      ? `<div class="px-3 py-2 rounded-2xl text-sm shadow-sm bg-blue-500 text-white cursor-pointer transition hover:opacity-80">
           <div>${text}</div>
           <div class="text-[10px] opacity-70 mt-1 text-right">${time}</div>
         </div>`
      : `<div class="px-3 py-2 rounded-2xl text-sm shadow-sm bg-gray-200 text-gray-900 cursor-pointer transition hover:opacity-80">
           <div>${text}</div>
           <div class="text-[10px] opacity-70 mt-1 text-right">${time}</div>
         </div>`;

    // Клик на сообщение — показать модалку
    msg.addEventListener("click", ()=>{
      selectedMsgId = id;
      deleteModal.classList.remove("hidden");
    });

    messages.appendChild(msg);
    wrapper.scrollTop = wrapper.scrollHeight;
  }

  function renderChatHeader(){
    chatTitle.textContent = currentChat;
    const user = users[currentChat];
    if(user && user.online){
      chatStatus.textContent = "в сети";
      chatStatus.classList.remove("text-gray-400");
      chatStatus.classList.add("text-green-500");
    } else {
      chatStatus.textContent = "не в сети";
      chatStatus.classList.remove("text-green-500");
      chatStatus.classList.add("text-gray-400");
    }
  }

  function renderMessages(){
    messages.innerHTML = "";
    chats[currentChat]?.forEach(msg => addMessage(msg));
  }

  renderChatHeader();
  renderMessages();
  setInterval(renderChatHeader, 2000);

  // Модальные кнопки
  const modalDeleteBtn = document.getElementById("modalDeleteBtn");
  const modalCancelBtn = document.getElementById("modalCancelBtn");

  modalDeleteBtn.addEventListener("click", ()=>{
    chats[currentChat] = chats[currentChat].filter(m => m.id !== selectedMsgId);
    localStorage.setItem("chats", JSON.stringify(chats));
    renderMessages();
    deleteModal.classList.add("hidden");
  });

  modalCancelBtn.addEventListener("click", ()=>{
    deleteModal.classList.add("hidden");
  });

  // Клик вне модалки закрывает
  deleteModal.addEventListener("click", (e)=>{
    if(e.target === deleteModal){
      deleteModal.classList.add("hidden");
    }
  });

  // Отправка сообщений
  sendBtn.addEventListener("click", ()=>{
    const text = input.value.trim();
    if(!text) return;
    const msgObj = {id: generateId(), text, me:true, time:getTime()};
    chats[currentChat].push(msgObj);
    localStorage.setItem("chats", JSON.stringify(chats));
    addMessage(msgObj);
    input.value="";
  });

  input.addEventListener("keydown", e=>{
    if(e.key === "Enter") sendBtn.click();
  });

});