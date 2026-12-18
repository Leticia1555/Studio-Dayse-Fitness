// Navegação entre as áreas do sistema.
function go(id) {
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");

  document.querySelectorAll("footer button").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === id);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Exibe uma mensagem temporária na tela.
function notify(message) {
  const notification = document.createElement("div");
  notification.textContent = message;

  notification.style.cssText = `
    position: fixed;
    bottom: 85px;
    left: 50%;
    transform: translateX(-50%);
    background: #f20b70;
    color: white;
    padding: 13px 20px;
    border-radius: 30px;
    z-index: 30;
    box-shadow: 0 5px 25px #0008;
    text-align: center;
    width: max-content;
    max-width: 90vw;
  `;

  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 2600);
}

// Abre a janela de uma ação.
function openModal(title) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalText").textContent =
    "Esta é uma demonstração interativa do sistema Studio Dayse Fitness.";

  document.getElementById("modal").classList.add("show");
}

// Fecha a janela de uma ação.
function closeModal() {
  document.getElementById("modal").classList.remove("show");
}

// Valida o formulário demonstrativo e exibe a confirmação.
function submitModal() {
  const name = document.getElementById("name").value.trim();

  if (!name) {
    notify("Informe seu nome para continuar.");
    return;
  }

  closeModal();
  notify(`Solicitação registrada para ${name}! (modo demonstração)`);
  document.getElementById("name").value = "";
}
