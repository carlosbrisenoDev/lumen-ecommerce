document.addEventListener('DOMContentLoaded', async () => {
  try{
    const products = await API.get('/api/products');
    const top = products.slice(0,4);
    const grid = document.querySelector('#homeGrid');
    grid.innerHTML = top.map(p => cardHTML(p)).join('');
  }catch(e){
    document.querySelector('#homeGrid').innerHTML = '<div class="small">No se pudieron cargar productos.</div>';
  }
});

function cardHTML(p){
  return `
  <a class="card product" href="/product?id=${p.id}">
    <img src="${p.imagen_url || 'https://picsum.photos/seed/p'+p.id+'/800/600'}" alt="${escapeHtml(p.nombre)}" />
    <div class="name">${escapeHtml(p.nombre)}</div>
    <div class="meta"><span>${escapeHtml(p.categoria)}</span><span class="price">$${Number(p.precio).toFixed(2)}</span></div>
  </a>`;
}

function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
}
