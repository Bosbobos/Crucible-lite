/** Убирает заставку index.html: она гаснет поверх уже отрисованного экрана (входа или чертежа). */
export function dismissBootSplash() {
  const el = document.getElementById('boot-splash');
  if (!el || el.classList.contains('gone')) return;
  el.classList.add('gone');
  window.setTimeout(() => el.remove(), 320);
}

// В открытой вкладке могут быть несохранённые ответы. Никогда не перезагружаем её автоматически.
export function warnModuleFailure(){
  dismissBootSplash();
  if(document.getElementById('module-warning'))return;
  const warning=document.createElement('div');
  warning.id='module-warning';
  warning.setAttribute('role','alert');
  warning.textContent='Не удалось загрузить часть приложения. Сохраните черновики и обновите страницу.';
  document.body.prepend(warning);
}
