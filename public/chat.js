document.addEventListener("DOMContentLoaded", ()=>{
  const socket = io();
  const messages = document.getElementById("messages");
  const input = document.getElementById("input");
  const sendBtn = document.getElementById("sendBtn");
  const chatTitle = document.getElementById("chatTitle");

  const currentUser = localStorage.getItem("currentUser");
  const currentChat = localStorage.getItem("currentChat");
  if(!currentUser || !currentChat) window.location.href="chats.html";

  chatTitle.textContent = currentChat;

  socket.emit("join", { chat: currentChat });

  socket.on("history", msgs=>{
    messages.innerHTML="";
    msgs.forEach(msg=>addMessage(msg));
  });

  socket.on("message", msg=>addMessage(msg));

  function addMessage({id, text, from, time}){
    const div = document.createElement("div");
    div.className = "flex max-w-[75%] " + (from===currentUser?"ml-auto":"mr-auto");
    div.innerHTML = `
      <div class="px-3 py-2 rounded-2xl text-sm shadow-sm ${from===currentUser?'bg-blue-500 text-white':'bg-gray-200 text-gray-900'}">
        <div>${text}</div>
        <div class="text-[10px] opacity-70 mt-1 text-right">${time}</div>
      </div>`;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function getTime(){ 
    const d = new Date(); 
    return d.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
  }

  sendBtn.addEventListener("click", ()=>{
    const text = input.value.trim();
    if(!text) return;
    const msg = {id:Date.now(), text, from:currentUser, time:getTime()};
    socket.emit("message", { chat: currentChat, msg });
    input.value="";
  });

  input.addEventListener("keydown", e=>{
    if(e.key==="Enter") sendBtn.click();
  });
});