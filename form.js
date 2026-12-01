(() => {
  'use strict';

  const form = document.querySelector('#application-form');
  const submit = document.querySelector('#application-submit');
  const status = document.querySelector('#form-status');
  const success = document.querySelector('#form-success');
  if (!form || !submit || !status || !success) return;

  const preview = form.hasAttribute('data-preview') || location.protocol === 'file:';
  const defaultLabel = submit.textContent;
  let pending = false;

  const showStatus = message => {
    status.textContent = message;
    status.focus();
  };

  const setPending = value => {
    pending = value;
    submit.disabled = value;
    form.setAttribute('aria-busy', String(value));
    submit.textContent = value ? '送信中…' : defaultLabel;
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || form.hidden || !form.reportValidity()) return;
    if (preview) {
      showStatus('入力内容を確認できました。このプレビューからは送信されません。');
      return;
    }

    const measurement = window.primary45Measurement;
    const test = measurement?.isInternalTest() === true;
    const fields = new FormData(form);
    fields.set('measurement_test', String(test));
    status.textContent = '';
    setPending(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: fields,
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });

      if (!response.ok || (await response.json())?.ok !== true) {
        throw new Error('Formspree rejected the request');
      }
    } catch {
      setPending(false);
      showStatus('送信結果を確認できませんでした。入力内容は保持しています。教室からの連絡を確認するか、公式LINEまたはお電話でご相談ください。時間をおいて再度お試しいただけます。');
      return;
    } finally {
      window.clearTimeout(timeout);
    }

    form.removeAttribute('aria-busy');
    form.hidden = true;
    success.hidden = false;
    success.focus();
    measurement?.trackAcceptance(test);
  });

  if (preview) document.querySelector('#preview-note').hidden = false;
  submit.disabled = false;
})();
