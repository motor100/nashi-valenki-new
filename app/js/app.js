import IMask from 'imask';
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';

const body = document.querySelector('body');

// 1. Установка активного пункта меню
const topMenuItem = document.querySelectorAll('.top-menu .menu-item');
if (typeof(topMenuItemActive) != "undefined" && topMenuItemActive !== null && topMenuItem.length) {
  topMenuItem[topMenuItemActive].classList.add('active');
}

// 2. Кнопка "Вверх"
const toTopImage = document.querySelector(".to-top-image");
if (toTopImage) {
  toTopImage.addEventListener('click', () => scroll(0, 0));
}

// 3. Слайдеры (Interior & Menu)
const InteriorSlider = new Swiper('.interior-slider', {
  modules: [Navigation],
  spaceBetween: 20,
  breakpoints: {
    320: { slidesPerView: 1, spaceBetween: 10 },
    576: { slidesPerView: 'auto', spaceBetween: 15 },
    992: { spaceBetween: 20 },
  },
  loop: true,
  navigation: {
    nextEl: '.interior-section-slider .swiper-button-next',
    prevEl: '.interior-section-slider .swiper-button-prev',
  },
});

const MenuSlider = new Swiper('.menu-slider', {
  modules: [Navigation],
  spaceBetween: 10,
  slidesPerView: 1,
  loop: true,
  navigation: {
    nextEl: '.menu-section-slider .swiper-button-next',
    prevEl: '.menu-section-slider .swiper-button-prev',
  },
});

// 4. Аккордеон специальных предложений
const specialOfferItems = document.querySelectorAll('.js-special-offer-item');
if (specialOfferItems.length) {
  specialOfferItems.forEach((item) => {
    const accordeonBtn = item.querySelector('.special-offer-accordeon-btn');
    const accordeon = item.querySelector('.special-offer-accordeon');
    if (accordeonBtn && accordeon) {
      accordeonBtn.addEventListener('click', () => {
        accordeonBtn.classList.add('hidden');
        accordeon.classList.add('active');
      });
    }
  });
}

// 5. Маска телефона
function inputPhoneMask() {
  const elementPhone = document.querySelectorAll('.js-input-phone-mask');
  const maskOptionsPhone = { mask: '+{7} (000) 000 00 00' };
  elementPhone.forEach((item) => IMask(item, maskOptionsPhone));
}
inputPhoneMask();

// 6. Мобильное бургер-меню
const burgerMenu = document.querySelectorAll('.burger-menu');
const menuClose = document.querySelector('.menu-close');
const mobileMenu = document.querySelector('.mobile-menu');

if (mobileMenu) {
  const openMobileMenu = () => {
    body.classList.add('overflow-hidden');
    mobileMenu.classList.add('active');
  };
  const closeMobileMenu = () => {
    body.classList.remove('overflow-hidden');
    mobileMenu.classList.remove('active');
  };

  burgerMenu.forEach((item) => item.addEventListener('click', openMobileMenu));
  if (menuClose) menuClose.addEventListener('click', closeMobileMenu);

  // Плавный переход по ссылкам мобильного меню
  const listParentClick = document.querySelectorAll('.mobile-menu .valenki-menu-item__link');
  listParentClick.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      closeMobileMenu();
      const hrefClick = link.href;
      setTimeout(() => {
        location.href = hrefClick;
      }, 500);
    });
  });
}

// 7. Текущий год в футере
const currentYear = document.getElementById('current-year');
if (currentYear) {
  currentYear.innerText = new Date().getFullYear();
}

// 8. Cookies (Уведомление)
function setCookie(name, value, days) {
  let expires = "";
  if (days) {
    let date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    expires = "; expires=" + date.toUTCString();
  }
  document.cookie = name + "=" + (value || "") + expires + "; path=/" + "; sameSite=Lax;";
}

function getCookie(name) {
  let matches = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"));
  return matches ? decodeURIComponent(matches[1]) : undefined;
}

function checkCookies() {
  const cookieNote = document.querySelector('#cookie_note');
  if (!cookieNote) return;

  const cookieBtnAccept = cookieNote.querySelector('#cookie_accept');
  const cookieBtnDontAccept = cookieNote.querySelector('#cookie_dont_accept');

  if (!getCookie('we-use-cookie')) {
    cookieNote.classList.add('active');
  }

  if (cookieBtnAccept) {
    cookieBtnAccept.addEventListener('click', () => {
      setCookie('we-use-cookie', 'true', 365);
      cookieNote.classList.remove('active');
    });
  }
  if (cookieBtnDontAccept) {
    cookieBtnDontAccept.addEventListener('click', () => {
      setCookie('we-use-cookie', 'false', 10);
      cookieNote.classList.remove('active');
    });
  }
}
checkCookies();

// 9. Модальные окна (Бронирование)
const modalWindows = document.querySelectorAll('.modal-window');
const callbackModalBtns = document.querySelectorAll('.js-callback-modal-btn');
const callbackModal = document.querySelector('#callback-modal');

function modalWindowOpen(win) {
  if (!win) return;
  body.classList.add('overflow-hidden');
  win.classList.add('active');
  
  // Исправлено: вместо childNodes[1] ищем внутреннюю обертку по классу
  const wrapper = win.querySelector('.modal-wrapper') || win.firstElementChild;
  if (wrapper) {
    setTimeout(() => wrapper.classList.add('active'), 200);
  }
}

function modalWindowClose(win) {
  if (!win) return;
  body.classList.remove('overflow-hidden');
  
  const wrapper = win.querySelector('.modal-wrapper') || win.firstElementChild;
  if (wrapper) wrapper.classList.remove('active');
  
  setTimeout(() => win.classList.remove('active'), 300);
}

// Привязка открытия модалок
callbackModalBtns.forEach((item) => {
  item.addEventListener('click', () => modalWindowOpen(callbackModal));
});

// Закрытие по клику на крестик или оверлей
modalWindows.forEach((win) => {
  const closeBtn = win.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => modalWindowClose(win));
  }
  
  win.addEventListener('click', (event) => {
    if (event.target === win || event.target.classList.contains('modal-wrapper')) {
      modalWindowClose(win);
    }
  });
});

// 10. Отправка формы Ajax
const callbackModalForm = document.querySelector('#callback-modal-form');
const callbackModalSubmitBtn = document.querySelector('#callback-modal-submit-btn');
const callbackForm = document.querySelector('#callback-form');
const callbackSubmitBtn = document.querySelector('#callback-submit-btn');

// Контроль активности кнопки бронирования по чекбоксам согласия
const checkRead = document.querySelector('#checkbox-read-callback-modal');
const checkAgree = document.querySelector('#checkbox-agree-callback-modal');
const submitBookingBtn = document.querySelector('#callback-modal-submit-btn');

if (checkRead && checkAgree && submitBookingBtn) {
  const toggleSubmitState = () => {
    // Кнопка разблокируется (disabled = false), только если ОБА чекбокса true
    submitBookingBtn.disabled = !(checkRead.checked && checkAgree.checked);
  };

  // Вешаем слушатели событий изменения состояния
  checkRead.addEventListener('change', toggleSubmitState);
  checkAgree.addEventListener('change', toggleSubmitState);

  // Вызываем функцию один раз при загрузке, чтобы кнопка изначально была заблокирована,
  // если чекбоксы по умолчанию не отмечены браузером
  toggleSubmitState();
}

function ajaxCallback(form) {
  if (!form) return false;
  const inputs = form.querySelectorAll('.input-field');
  let isValid = true;

  const inputName = form.querySelector('.js-required-name');
  if (inputName && (inputName.value.length < 3 || inputName.value.length > 20)) {
    inputName.classList.add('required');
    isValid = false;
  }
  
  const inputPhone = form.querySelector('.js-required-phone');
  if (inputPhone && inputPhone.value.length !== 18) {
    inputPhone.classList.add('required');
    isValid = false;
  }

  const inputCheckboxes = form.querySelectorAll('.js-required-checkbox');
  inputCheckboxes.forEach((item) => {
    if (!item.checked) isValid = false;
  });

  if (isValid) {
    inputs.forEach(input => input.classList.remove('required'));
    
    fetch('/phpmailer/mailer.php', {
      method: 'POST',
      cache: 'no-cache',
      body: new FormData(form)
    }).catch((error) => console.error(error));

    alert("Спасибо. Мы свяжемся с вами.");
    form.reset();
  }
  return false;
}

if (callbackModalSubmitBtn && callbackModalForm) {
  callbackModalSubmitBtn.addEventListener('click', () => ajaxCallback(callbackModalForm));
}
if (callbackSubmitBtn && callbackForm) {
  callbackSubmitBtn.addEventListener('click', () => ajaxCallback(callbackForm));
}

// 11. Закрепление Header при скролле
const header = document.querySelector('.header');
const bottomMenu = document.querySelector('.bottom-menu');

if (header || bottomMenu) {
  window.addEventListener('scroll', () => {
    let scrToTop = window.scrollY || document.documentElement.scrollTop;
    
    if (header) {
      header.classList.toggle('active', scrToTop > 800);
    }
    if (bottomMenu) {
      bottomMenu.classList.toggle('active', scrToTop > 500);
    }
  });
}

// 12. Скрытие Яндекс карты на мобильных (Оптимизировано)
const map = document.querySelector('.map');
let isMapRemoved = false;

function hideYandexMap() {
  if (!map || isMapRemoved) return;
  
  if (window.innerWidth < 768) {
    map.innerHTML = '';
    isMapRemoved = true; // Запрещаем повторный холостой innerHTML = ''
  }
}
hideYandexMap();
window.addEventListener('resize', hideYandexMap);