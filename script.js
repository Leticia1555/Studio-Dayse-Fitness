// Navegação entre as páginas.
function go(id) {
  const page = document.getElementById(id);
  if (!page) {
    const pages = {
      home: 'index.html', student: 'aluno.html', teacher: 'professor.html',
      owner: 'dono.html', schedule: 'horarios.html',
      modalities: 'modalidades.html', about: 'sobre.html', contact: 'contato.html'
    };
    if (pages[id]) window.location.href = pages[id];
    return;
  }
  document.querySelectorAll('.page').forEach(item => item.classList.remove('active'));
  page.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function notify(message) {
  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role','status'); toast.textContent = message;
  document.body.appendChild(toast); setTimeout(() => toast.remove(), 2600);
}
function selectDay(day, button) {
  document.querySelectorAll('.day-tab').forEach(tab => tab.classList.remove('active'));
  button.classList.add('active');
  const data = {
    Seg:[['06h00 às 07h00','Hidro'],['08h00 às 09h00','Natação'],['10h00 às 11h00','Pilates'],['17h00 às 18h00','Musculação'],['18h00 às 19h00','Muay-Thai'],['19h00 às 20h00','Jiu-Jitsu'],['20h00 às 21h00','Funcional']],
    Ter:[['07h00 às 08h00','Natação'],['09h00 às 10h00','Pilates'],['16h00 às 17h00','Hidro'],['18h00 às 19h00','Funcional'],['19h00 às 20h00','Muay-Thai']],
    Qua:[['06h00 às 07h00','Hidro'],['08h00 às 09h00','Natação'],['10h00 às 11h00','Pilates'],['17h00 às 18h00','Musculação'],['19h00 às 20h00','Jiu-Jitsu']],
    Qui:[['07h00 às 08h00','Natação'],['09h00 às 10h00','Pilates'],['16h00 às 17h00','Hidro'],['18h00 às 19h00','Funcional'],['20h00 às 21h00','Muay-Thai']],
    Sex:[['06h00 às 07h00','Hidro'],['08h00 às 09h00','Natação'],['10h00 às 11h00','Pilates'],['18h00 às 19h00','Muay-Thai'],['19h00 às 20h00','Jiu-Jitsu']],
    'Sáb':[['08h00 às 09h00','Natação'],['09h00 às 10h00','Funcional'],['10h00 às 11h00','Pilates'],['11h00 às 12h00','Hidro']]
  };
  document.getElementById('scheduleList').innerHTML = data[day].map(([time,name]) => `<button class="schedule-row" onclick="scheduleInfo('${time}','${name}')"><span class="clock">◷</span><b>${time}</b><span>${name}</span><i>›</i></button>`).join('');
}
function scheduleInfo(time, activity) { openModal('Aula de ' + activity); document.getElementById('modalText').textContent = `Horário: ${time}. Consulte a recepção para confirmar a disponibilidade.`; }
function modalityInfo(name, description) { openModal(name); document.getElementById('modalText').textContent = description; }
function openModal(title) { document.getElementById('modalTitle').textContent = title; document.getElementById('modalText').textContent = 'Esta é uma demonstração interativa do sistema Studio Dayse Fitness.'; document.getElementById('modal').classList.add('show'); const f = document.getElementById('name'); if (f) f.focus(); }
function closeModal() { document.getElementById('modal').classList.remove('show'); }
function submitModal() { const name = document.getElementById('name').value.trim(); if (!name) { notify('Informe seu nome para continuar.'); return; } closeModal(); notify(`Solicitação registrada para ${name}! (modo demonstração)`); document.getElementById('name').value = ''; }

document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
