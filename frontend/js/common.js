async function updateCartBadge(){
  try{
    const items = await API.get(`/api/cart/${USER_ID}`);
    const count = items.reduce((s,i)=>s+i.cantidad,0);
    const badge = document.querySelector('#cartCount');
    if(badge) badge.textContent = count;
  }catch(e){
    const badge = document.querySelector('#cartCount');
    if(badge) badge.textContent = '0';
  }
}

function updateNav(){
  const linksContainer = document.querySelector('.links');
  if(!linksContainer) return;

  const userStr = localStorage.getItem('user');
  let user = null;
  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch(e) {}
  }

  let linksHtml = `<a class="link" href="/catalog">Catálogo</a>`;
  
  // Agregar carrito con su badge correspondiente
  linksHtml += `<a class="link" href="/cart">Carrito <span id="cartCount" class="badge">0</span></a>`;

  if (user && user.rol === 'admin') {
    linksHtml += `<a class="link" href="/admin">Administración</a>`;
  }

  if (user) {
    linksHtml += `
      <span class="small" style="color:var(--primary);font-weight:600;margin-left:8px">👋 Hola, ${escapeHtml(user.nombre)}</span>
      <a class="link" href="#" id="btnLogout" style="color:#fca5a5;margin-left:4px">Salir</a>
    `;
  } else {
    linksHtml += `<a class="link" href="/login" style="font-weight:600;color:var(--primary)">Iniciar Sesión</a>`;
  }

  linksContainer.innerHTML = linksHtml;

  // Registrar handler para logout
  const btnLogout = document.querySelector('#btnLogout');
  if(btnLogout) {
    btnLogout.addEventListener('click', (ev) => {
      ev.preventDefault();
      localStorage.clear();
      window.location.href = '/';
    });
  }
}

function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
}

document.addEventListener('DOMContentLoaded', () => {
  updateNav();
  updateCartBadge();
});
