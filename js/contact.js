import { translations } from './translations.js';

export function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const t = translations[document.documentElement.lang] || translations.tr;
        const submitBtn = form.querySelector('.btn-submit');
        const errorBox = form.querySelector('.form-error');
        const originalBtnText = submitBtn.textContent;

        errorBox.hidden = true;
        submitBtn.disabled = true;
        submitBtn.textContent = '...';

        const formData = new FormData(form);

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                form.innerHTML = `
                    <div class="form-success-card" role="status">
                        <span class="success-icon">✓</span>
                        <h3>${t.form_success_title}</h3>
                        <p>${t.form_success_text}</p>
                    </div>
                `;
            } else {
                throw new Error('Network error');
            }
        } catch (error) {
            errorBox.textContent = t.form_error;
            errorBox.hidden = false;
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });
}
