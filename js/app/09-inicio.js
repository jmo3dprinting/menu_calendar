/* Nuestra Cocina · Inicio: pone la app en marcha (va la última).
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- INICIO ----------------
registerServiceWorker();
setupAppLogo();
initData();
applyDisplayPrefs();
initAppHistory();
setupCalendarSwipe();
renderAll();
setupAuth();
if (startTarget) goToTarget(startTarget);
