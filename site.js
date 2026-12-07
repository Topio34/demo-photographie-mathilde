'use strict';

// Renseigner ici le lien Facebook officiel complet ; laisser vide pour le masquer.
const FACEBOOK_URL = '';
for (const link of document.querySelectorAll('.facebook-link')) {
  try {
    const url = new URL(FACEBOOK_URL);
    if (url.protocol === 'https:' && /(^|\.)facebook\.com$/i.test(url.hostname)) {
      link.href = url.href;
      link.hidden = false;
    }
  } catch {}
}

const nav = document.querySelector('#navigation');
const toggle = document.querySelector('.menu-toggle');
const mobile = matchMedia('(max-width:900px)');
function menu(open) {
  nav.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}
function adaptMenu() {
  toggle.hidden = !mobile.matches;
  if (mobile.matches) menu(false);else {
    nav.hidden = false;
    toggle.setAttribute('aria-expanded', 'false');
  }
}
toggle.addEventListener('click', () => menu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
    menu(false);
    toggle.focus();
  }
});
mobile.addEventListener('change', adaptMenu);
adaptMenu();
const dialog = document.querySelector('.lightbox');
const galleryButtons = [...document.querySelectorAll('.gallery-open')];
let current = 0,
  opener = null;
function showPhoto() {
  const box = document.querySelector('#lightbox-photo');
  box.replaceChildren(galleryButtons[current].querySelector('template').content.firstElementChild.cloneNode(true));
  document.querySelector('.counter').textContent = `${current + 1} sur ${galleryButtons.length}`;
}
function move(delta) {
  current = (current + delta + galleryButtons.length) % galleryButtons.length;
  showPhoto();
}
if (typeof dialog.showModal === 'function') galleryButtons.forEach((button, index) => {
  button.disabled = false;
  button.addEventListener('click', () => {
    current = index;
    opener = button;
    showPhoto();
    dialog.showModal();
    document.querySelector('[data-lightbox="close"]').focus();
  });
});
document.querySelector('[data-lightbox="previous"]').addEventListener('click', () => move(-1));
document.querySelector('[data-lightbox="next"]').addEventListener('click', () => move(1));
document.querySelector('[data-lightbox="close"]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (opener) opener.focus();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    move(-1);
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    move(1);
  }
  if (event.key === 'Tab') {
    const controls = [...dialog.querySelectorAll('button')];
    const first = controls[0],
      last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
const form = document.querySelector('#contact-form');
if (form) {
  const summary = document.querySelector('#error-summary'),
    review = document.querySelector('#review'),
    recap = document.querySelector('#recap'),
    status = document.querySelector('#form-status');
  const fields = [...form.querySelectorAll('input,textarea,select')];
  const labels = {
    objet: 'Motif de votre demande',
    prestation: 'Prestation',
    nom: 'Nom',
    prenom: 'Prénom',
    email: 'Adresse email',
    telephone: 'Téléphone',
    message: 'Message'
  };
  const required = ['nom', 'prenom', 'email', 'objet', 'prestation', 'message'];
  function clearErrors() {
    summary.hidden = true;
    summary.replaceChildren();
    for (const field of fields) {
      field.removeAttribute('aria-invalid');
      document.getElementById(field.id + '-error').textContent = '';
    }
  }
  function invalidateReview() {
    review.hidden = true;
    status.textContent = '';
    recap.textContent = '';
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearErrors();
    invalidateReview();
    const errors = [];
    for (const name of required) {
      const field = form.elements.namedItem(name);
      let message = '';
      if (!field.value.trim()) message = `${labels[name]} : merci de compléter ce champ.`;else if (name === 'email' && field.validity.typeMismatch) message = 'Adresse email : saisissez une adresse valide, par exemple nom@exemple.fr.';
      if (message) {
        errors.push({
          field,
          message
        });
        field.setAttribute('aria-invalid', 'true');
        document.getElementById(name + '-error').textContent = message;
      }
    }
    if (errors.length) {
      const title = document.createElement('h3');
      title.textContent = 'Votre demande reste à compléter';
      const list = document.createElement('ul');
      for (const {
        field,
        message
      } of errors) {
        const item = document.createElement('li'),
          link = document.createElement('a');
        link.href = '#' + field.id;
        link.textContent = message;
        link.addEventListener('click', event => {
          event.preventDefault();
          field.focus();
        });
        item.append(link);
        list.append(item);
      }
      summary.append(title, list);
      summary.hidden = false;
      summary.focus();
      return;
    }
    const selected = id => {
      const select = form.elements.namedItem(id);
      return select.value ? select.selectedOptions[0].textContent : 'Non précisé';
    };
    recap.textContent = [`Motif : ${selected('objet')}`, `Prestation : ${selected('prestation')}`, ...fields.filter(field => field.tagName !== 'SELECT').map(field => `${labels[field.id]} : ${field.value.trim() || 'Non précisé'}`)].join('\n\n');
    review.hidden = false;
    status.textContent = 'Voici votre récapitulatif. Aucun message n’a été envoyé. Pour me contacter, utilisez mon adresse e-mail ou mon numéro de téléphone.';
  });
  form.addEventListener('input', () => {
    invalidateReview();
    clearErrors();
  });
  form.addEventListener('change', () => {
    invalidateReview();
    clearErrors();
  });
  form.addEventListener('reset', () => {
    clearErrors();
    invalidateReview();
  });
  const code = new URLSearchParams(location.search).get('prestation');
  const select = form.elements.namedItem('prestation');
  if ([...select.options].some(option => option.value === code) && code) {
    select.value = code;
    form.elements.namedItem('objet').value = 'reserver';
  }
  document.querySelector('#contact-fields').disabled = false;
}
const themeGroup = document.querySelector('.theme-switch');
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  for (const button of themeGroup.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
}
applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
themeGroup.hidden = false;
for (const button of themeGroup.querySelectorAll('button')) button.addEventListener('click', () => {
  const theme = button.dataset.theme;
  applyTheme(theme);
  try {
    localStorage.setItem('photographie-by-mathilde-theme', theme);
  } catch {}
});
