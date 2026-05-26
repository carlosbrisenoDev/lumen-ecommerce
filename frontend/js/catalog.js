document.addEventListener('DOMContentLoaded', async () => {
  const categorySelect = document.querySelector('#category');
  const searchInput = document.querySelector('#search');
  const grid = document.querySelector('#grid');

  try{
    const categories = await API.get('/api/categories');
    categorySelect.innerHTML = '<option value="">Todas</option>' +
      categories.map(c => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');
  }catch(e){
    categorySelect.innerHTML = '<option value="">Todas</option>';
  }

  async function load(){
    const params = new URLSearchParams();
    const s = searchInput.value.trim();
    const cat = categorySelect.value;
    if(s) params.set('search', s);
    if(cat) params.set('category', cat);

    try{
      const products = await API.get('/api/products?' + params.toString());
      grid.innerHTML = products.map(p => cardHTML(p)).join('');
      if(!products.length) grid.innerHTML = '<div class="small">No hay productos con ese filtro.</div>';
    }catch(e){
      grid.innerHTML = '<div class="small">No se pudo cargar el catálogo.</div>';
    }
  }

  document.querySelector('#btnSearch').addEventListener('click', load);
  categorySelect.addEventListener('change', load);
  searchInput.addEventListener('keydown', (ev) => { if(ev.key === 'Enter') load(); });

  load();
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
