export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderPage(title, content) {
  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)}</title>
</head>
<body>
  <h2>${escapeHtml(title)}</h2>
  ${content}
  <p><a href="/RegisterForm.html">Зареєструвати десерт</a> | <a href="/SearchForm.html">Знайти десерт</a></p>
</body>
</html>`;
}

export function renderDessert(dessert) {
  let photo = '';
  if (dessert.photo_url) {
    photo = `<p>Фото: <a href="${escapeHtml(dessert.photo_url)}">${escapeHtml(dessert.photo_url)}</a></p>
  <img src="${escapeHtml(dessert.photo_url)}" alt="${escapeHtml(dessert.name)}" width="300">`;
  } else if (dessert.photo_url === null) {
    photo = '<p>Фото: не завантажено</p>';
  }
  return `<ul>
    <li>Ідентифікатор: ${dessert.id}</li>
    <li>Назва: ${escapeHtml(dessert.name)}</li>
    <li>Опис: ${escapeHtml(dessert.description || '—')}</li>
    <li>Дата реєстрації: ${escapeHtml(dessert.created_at)}</li>
  </ul>
  ${photo}`;
}