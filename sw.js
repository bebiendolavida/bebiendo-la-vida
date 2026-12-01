// Service worker del panel: avisos de pedidos. No guarda páginas en caché (siempre la versión publicada).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let aviso = {};
  try {
    aviso = e.data.json();
  } catch {
    /* aviso sin contenido legible */
  }
  e.waitUntil(
    self.registration.showNotification(aviso.titulo || 'Nuevo pedido', {
      body: aviso.cuerpo || '',
      icon: './iconos/icono-192.png',
      badge: './iconos/icono-192.png',
      data: { url: aviso.url || './#/admin/pedidos' },
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const destino = new URL(e.notification.data?.url || './#/admin/pedidos', self.registration.scope);
  // Solo páginas de esta tienda.
  if (!destino.href.startsWith(self.registration.scope)) return;
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((ventanas) => {
      const abierta = ventanas.find((v) => v.url.startsWith(self.registration.scope));
      return abierta ? abierta.navigate(destino.href).then((v) => v && v.focus()) : self.clients.openWindow(destino.href);
    }),
  );
});
