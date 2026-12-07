function initFormSubmit() {
  const form = document.getElementById('apology-form');
  const btnSubmit = document.getElementById('btn-submit');
  const spinner = document.getElementById('submit-spinner');
  const submitText = document.getElementById('submit-text');
  const errorEl = document.getElementById('form-error');

  if (!form || !btnSubmit) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl?.classList.add('hidden');

    const data = collectReadableData(form);

    const params = new URLSearchParams();
    params.append('form-name', 'apology-date');
    params.append('date', data.date);
    params.append('time', data.time);
    params.append('place', data.placeSummary);
    params.append('purchases', data.purchasesSummary);
    params.append('note', data.notes);

    btnSubmit.disabled = true;
    spinner?.classList.remove('hidden');
    if (submitText) submitText.textContent = 'Отправляю...';

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      renderReceipt(data);
      launchHeartBurst(btnSubmit);
      goToScreen('screen-4');
    } catch (err) {
      if (errorEl) {
        errorEl.textContent = `Не получилось отправить форму (${err.message}). Попробуй ещё раз 💔`;
        errorEl.classList.remove('hidden');
      }
      btnSubmit.disabled = false;
      spinner?.classList.add('hidden');
      if (submitText) submitText.textContent = 'Отправить моё решение';
    }
  });
}
