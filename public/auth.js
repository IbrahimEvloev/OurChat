document.addEventListener("DOMContentLoaded", () => {

  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const loginName = document.getElementById("loginName");
  const loginPassword = document.getElementById("loginPassword");

  const regName = document.getElementById("regName");
  const regPassword = document.getElementById("regPassword");

  let users = JSON.parse(localStorage.getItem("users")) || {};

  // Переключение вкладок
  loginTab.addEventListener("click", ()=>{
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    loginTab.classList.add("border-blue-500","border-b-2");
    registerTab.classList.remove("border-blue-500","border-b-2");
  });

  registerTab.addEventListener("click", ()=>{
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    registerTab.classList.add("border-blue-500","border-b-2");
    loginTab.classList.remove("border-blue-500","border-b-2");
  });

  // Функция для очистки номера (только цифры)
  function normalizePhone(input){
    return input.replace(/\D/g,''); // оставляет только цифры
  }

  // Автоподстановка +7
  function setupAutoPlus7(input){
    input.addEventListener("focus", ()=>{
      if(!input.value.startsWith("+7")){
        input.value = "+7";
      }
    });
    input.addEventListener("input", ()=>{
      // запрещаем удалить +7
      if(!input.value.startsWith("+7")){
        input.value = "+7" + input.value.replace(/\D/g,'');
      }
    });
  }

  setupAutoPlus7(loginName);
  setupAutoPlus7(regName);

  // Регистрация
  registerForm.addEventListener("submit",(e)=>{
    e.preventDefault();

    let name = normalizePhone(regName.value.trim());
    const password = regPassword.value.trim();

    if(!name || !password){
      alert("Заполните все поля");
      return;
    }

    if(users[name]){
      alert("Пользователь уже существует");
      return;
    }

    users[name] = { name, password };

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", name);

    window.location.replace("chats.html");
  });

  // Вход
  loginForm.addEventListener("submit",(e)=>{
    e.preventDefault();

    let name = normalizePhone(loginName.value.trim());
    const password = loginPassword.value.trim();

    if(!name || !password){
      alert("Заполните все поля");
      return;
    }

    if(!users[name] || users[name].password !== password){
      alert("Неверные данные");
      return;
    }

    localStorage.setItem("currentUser", name);
    window.location.replace("chats.html");
  });

});