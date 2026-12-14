// app.js - calls the API with fetch and shows the status code and the body

const statusEl = document.getElementById('status');
const bodyEl = document.getElementById('body');

async function callRoute(method, url) {
  statusEl.textContent = `Sending ${method} ${url} ...`;
  statusEl.className = '';
  bodyEl.textContent = '';

  try {
    const response = await fetch(url, { method }); // relative URL -> same server
    const type = response.headers.get('Content-Type') || '';
    let text;

    if (type.includes('application/json')) {
      const data = await response.json();
      text = JSON.stringify(data, null, 2); // pretty print with indentation
    } else {
      text = await response.text();
    }

    statusEl.textContent = `${method} ${url} → ${response.status} ${response.statusText}`;
    statusEl.className = response.ok ? 'ok' : 'error';
    bodyEl.textContent = text;
  } catch (error) {
    // network error: the server is not running, etc.
    statusEl.textContent = `Request failed: ${error.message}`;
    statusEl.className = 'error';
  }
}

document.querySelectorAll('button[data-url]').forEach((button) => {
  button.addEventListener('click', () => {
    callRoute(button.dataset.method, button.dataset.url);
  });
});
