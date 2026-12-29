// Pengendali: menghubungkan data (api.js) dengan tampilan (ui.js).
import { bookApi, login } from './api.js';
import { renderBooks, renderPagination, showFieldErrors, showStatus } from './ui.js';

const bookForm = document.querySelector('#book-form');
const loginForm = document.querySelector('#login-form');
let currentPage = 1;

const notify = (message, isError) => showStatus(message, isError, '#notice');

function explain(error) {
  if (error.status === 401) return 'Belum login atau sesi berakhir. Silakan login admin.';
  if (error.status === 403) return 'Akun ini tidak punya akses admin.';
  if (error instanceof TypeError) return 'Server tidak terjangkau. Cek php artisan serve dan CORS.';
  return error.message;
}

async function loadBooks(page = currentPage) {
  showStatus('Memuat data...');
  try {
    const { data, meta } = await bookApi.list(page);
    // Halaman jadi kosong setelah hapus item terakhir: mundur ke halaman terakhir.
    if (page > meta.last_page) return loadBooks(meta.last_page);
    currentPage = meta.current_page;
    renderBooks(data, deleteBook);
    renderPagination(meta, loadBooks);
    showStatus(data.length ? '' : 'Belum ada buku. Tambahkan lewat form.');
  } catch (error) {
    showStatus(`Gagal memuat data: ${explain(error)}`, true);
  }
}

async function deleteBook(book, button) {
  if (!confirm(`Hapus buku "${book.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
  button.disabled = true;
  try {
    await bookApi.remove(book.id);
    notify('Buku dihapus.');
    await loadBooks();
  } catch (error) {
    notify(`Gagal menghapus: ${explain(error)}`, true);
    button.disabled = false;
    if (error.status === 404) await loadBooks();
  }
}

bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();                                   // cegah reload halaman
  const button = bookForm.querySelector('button');
  button.disabled = true;                                   // cegah double-submit
  showFieldErrors(bookForm);                                // bersihkan error lama
  notify('Menyimpan...');
  try {
    await bookApi.create(Object.fromEntries(new FormData(bookForm)));
    bookForm.reset();
    notify('Buku disimpan.');
    // Backend paginate(10) urut lama ke baru, jadi buku baru ada di halaman terakhir.
    const { meta } = await bookApi.list();
    await loadBooks(meta.last_page);
  } catch (error) {
    if (error.status === 422) {
      showFieldErrors(bookForm, error.errors);
      notify('Periksa isian form.', true);
    } else {
      notify(`Gagal menyimpan: ${explain(error)}`, true);
    }
  } finally {
    button.disabled = false;
  }
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = loginForm.querySelector('button');
  button.disabled = true;
  try {
    await login(Object.fromEntries(new FormData(loginForm)));
    loginForm.reset();
    notify('Login berhasil.');
  } catch (error) {
    notify(`Login gagal: ${explain(error)}`, true);
  } finally {
    button.disabled = false;
  }
});

loadBooks();
