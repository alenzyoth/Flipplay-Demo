// Lapisan tampilan: hanya mengurus DOM, tidak memanggil API.
const $ = (selector) => document.querySelector(selector);

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;            // textContent, bukan innerHTML: mencegah XSS
  return node;
}

export function showStatus(message, isError = false, target = '#status') {
  $(target).textContent = message;
  $(target).className = isError ? 'error' : '';
}

export function renderBooks(books, onDelete) {
  $('#book-list').replaceChildren(...books.map((book) => {
    const info = document.createElement('div');
    info.append(
      element('h3', book.title),
      element('p', `${book.author} (${book.is_available ? 'tersedia' : 'dipinjam'})`),
    );
    const button = element('button', 'Hapus');
    button.type = 'button';
    button.className = 'danger';
    button.addEventListener('click', () => onDelete(book, button));

    const item = document.createElement('li');
    item.append(info, button);
    return item;
  }));
}

export function renderPagination({ current_page, last_page }, onChange) {
  $('#page-info').textContent = `Halaman ${current_page} dari ${last_page}`;
  $('#prev').disabled = current_page <= 1;
  $('#next').disabled = current_page >= last_page;
  $('#prev').onclick = () => onChange(current_page - 1);   // onclick menimpa, listener tidak menumpuk
  $('#next').onclick = () => onChange(current_page + 1);
}

export function showFieldErrors(form, errors = {}) {
  form.querySelectorAll('[id^="error-"]').forEach((el) => (el.textContent = ''));
  Object.entries(errors).forEach(([field, messages]) => {
    const el = form.querySelector(`#error-${field}`);
    if (el) el.textContent = messages[0];
  });
}
