document.addEventListener("DOMContentLoaded", () => {

  const socket = io();

  const messages = document.getElementById("messages");
  const messageInput = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");

  const currentUser = localStorage.getItem("currentUser");
  const currentChat = localStorage.getItem("currentChat");

  if (!currentUser || !currentChat) {
    window.location.href = "chats.html";
    return;
  }

  const chatId = [currentUser, currentChat].sort().join("_");

  socket.emit("join", {
    user: currentUser,
    chat: chatId
  });

  function addMessage(msg) {

    const div = document.createElement("div");

    div.className =
      msg.from === currentUser
        ? "text-right p-2"
        : "text-left p-2";

    div.innerHTML = `
      <div class="inline-block bg-gray-200 rounded p-2">
        <div>${msg.text}</div>
        <div style="font-size:10px;color:gray">${msg.time}</div>
      </div>
    `;

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  sendBtn.onclick = () => {

    const text = messageInput.value.trim();

    if (!text) return;

    const msg = {
      id: Date.now(),
      text: text,
      from: currentUser,
      time: new Date().toLocaleTimeString()
    };

    socket.emit("message", {
      chat: chatId,
      msg: msg
    });

    messageInput.value = "";
  };

  socket.on("history", history => {
    messages.innerHTML = "";
    history.forEach(addMessage);
  });

  socket.on("message", msg => {
    addMessage(msg);
  });

});