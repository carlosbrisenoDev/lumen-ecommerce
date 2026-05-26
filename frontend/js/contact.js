document.addEventListener('DOMContentLoaded', async () => {
  const form = document.querySelector('#form');
  const msg = document.querySelector('#msg');

  try{
    const items = await API.get(`/api/cart/${USER_ID}`);
    const total = items.reduce((s,i)=> s + i.cantidad * Number(i.precio), 0);
    document.querySelector('#total').textContent = '$' + total.toFixed(2);
  }catch(e){
    document.querySelector('#total').textContent = '$0.00';
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    try{
      const result = await API.send('/api/orders', 'POST', {
        user_id: USER_ID,
        name: data.name,
        email: data.email,
        address: data.address,
        notes: data.notes
      });

      msg.innerHTML = `<div class="card">Pedido confirmado <b>#${result.id}</b> — Total: <b>$${result.total}</b>.</div>`;
      form.reset();
      await updateCartBadge();
    }catch(e){
      msg.innerHTML = `<div class="card"><b>No se pudo confirmar el pedido.</b> Verifica tu carrito e inténtalo de nuevo.</div>`;
    }
  });
});
