if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('/smetki/sw.js', { scope: '/smetki/' }).catch(() => {});
