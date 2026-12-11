document.addEventListener('DOMContentLoaded', () => {
    // =====================================
    // MOBILE NAVIGATION
    // =====================================
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.site-nav');

    if (burger && nav) {
        const setMenuState = (isOpen) => {
            nav.classList.toggle('nav-open', isOpen);
            burger.classList.toggle('burger-active', isOpen);
            burger.setAttribute('aria-expanded', String(isOpen));
            burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
            document.body.classList.toggle('no-scroll', isOpen);
        };

        burger.addEventListener('click', () => {
            setMenuState(burger.getAttribute('aria-expanded') !== 'true');
        });

        nav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') setMenuState(false);
        });

        document.addEventListener('click', (event) => {
            if (burger.getAttribute('aria-expanded') === 'true' &&
                !nav.contains(event.target) && !burger.contains(event.target)) {
                setMenuState(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.matchMedia('(min-width: 768px)').matches) setMenuState(false);
        });
    }

    // =====================================
    // REVIEWS SLIDER
    // =====================================
    const track = document.querySelector('.reviews-track');
    const dotsContainer = document.querySelector('.reviews-dots');
    const sliderButtons = document.querySelectorAll('.reviews-controls .slider-btn');

    if (track && dotsContainer && sliderButtons.length) {
        const reviews = Array.from(track.querySelectorAll('.review'));

        if (reviews.length) {
            let currentIndex = 0;
            let scrollFrame = null;
            dotsContainer.replaceChildren();

            const dots = reviews.map((review, index) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.setAttribute('aria-label', `Показать отзыв ${index + 1}`);
                dot.addEventListener('click', () => goTo(index));
                dotsContainer.append(dot);
                return dot;
            });

            function setActiveDot(index) {
                currentIndex = index;
                dots.forEach((dot, dotIndex) => {
                    const active = dotIndex === index;
                    dot.classList.toggle('active', active);
                    dot.setAttribute('aria-current', active ? 'true' : 'false');
                });
            }

            function goTo(index) {
                currentIndex = (index + reviews.length) % reviews.length;
                const target = reviews[currentIndex];
                track.scrollTo({
                    left: target.offsetLeft - reviews[0].offsetLeft,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
                });
                setActiveDot(currentIndex);
            }

            sliderButtons.forEach((button) => {
                button.addEventListener('click', () => {
                    const direction = Number(button.dataset.dir);
                    if (direction === -1 || direction === 1) goTo(currentIndex + direction);
                });
            });

            track.addEventListener('scroll', () => {
                if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
                scrollFrame = requestAnimationFrame(() => {
                    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
                    let closestIndex = 0;
                    let closestDistance = Infinity;
                    reviews.forEach((review, index) => {
                        const rect = review.getBoundingClientRect();
                        const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);
                        if (distance < closestDistance) {
                            closestDistance = distance;
                            closestIndex = index;
                        }
                    });
                    setActiveDot(closestIndex);
                });
            }, { passive: true });

            goTo(0);
        }
    }

    // =====================================
    // HOURS MODAL
    // =====================================
    const hoursModal = document.querySelector('#hoursModal');
    const openHoursButton = document.querySelector('#openHours');
    if (hoursModal && openHoursButton) {
        const closeHoursButton = hoursModal.querySelector('.product-modal__close');
        const closeHours = () => {
            if (typeof hoursModal.close === 'function' && hoursModal.open) {
                hoursModal.close();
            } else {
                hoursModal.removeAttribute('open');
                hoursModal.classList.remove('modal-fallback-open');
            }
            document.body.classList.remove('modal-is-open');
            openHoursButton.focus();
        };
        openHoursButton.addEventListener('click', () => {
            if (typeof hoursModal.showModal === 'function') {
                hoursModal.showModal();
            } else {
                hoursModal.setAttribute('open', '');
                hoursModal.classList.add('modal-fallback-open');
            }
            document.body.classList.add('modal-is-open');
            if (closeHoursButton) closeHoursButton.focus();
        });
        if (closeHoursButton) closeHoursButton.addEventListener('click', closeHours);
        hoursModal.addEventListener('click', (event) => {
            if (event.target === hoursModal) closeHours();
        });
        hoursModal.addEventListener('close', () => {
            document.body.classList.remove('modal-is-open');
            openHoursButton.focus();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && hoursModal.classList.contains('modal-fallback-open')) closeHours();
        });
    }

    // =====================================
    // PRODUCT MODAL
    // =====================================
    const modal = document.querySelector('#productModal');

    if (modal) {
        const modalImage = modal.querySelector('#modalImage');
        const modalTitle = modal.querySelector('#modalTitle');
        const modalText = modal.querySelector('#modalText');
        const closeButton = modal.querySelector('.product-modal__close');
        let lastTrigger = null;

        const closeModal = () => {
            if (typeof modal.close === 'function' && modal.open) {
                modal.close();
            } else {
                modal.removeAttribute('open');
                modal.classList.remove('modal-fallback-open');
            }
            document.body.classList.remove('modal-is-open');
            if (lastTrigger) lastTrigger.focus();
        };

        document.querySelectorAll('.product-open').forEach((button) => {
            button.addEventListener('click', () => {
                if (!modalImage || !modalTitle || !modalText) return;
                lastTrigger = button;
                modalTitle.textContent = button.dataset.productTitle || 'Товар';
                modalText.textContent = button.dataset.productText || '';
                modalImage.src = button.dataset.productImg || '';
                modalImage.alt = button.dataset.productTitle || 'Товар';

                if (typeof modal.showModal === 'function') {
                    modal.showModal();
                } else {
                    modal.setAttribute('open', '');
                    modal.classList.add('modal-fallback-open');
                }
                document.body.classList.add('modal-is-open');
                if (closeButton) closeButton.focus();
            });
        });

        if (closeButton) closeButton.addEventListener('click', closeModal);

        modal.addEventListener('click', (event) => {
            if (event.target === modal) closeModal();
        });

        modal.addEventListener('close', () => {
            document.body.classList.remove('modal-is-open');
            if (lastTrigger) lastTrigger.focus();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && modal.classList.contains('modal-fallback-open')) closeModal();
        });
    }

    // =====================================
    // RESPONSIVE VIDEO SOURCE
    // =====================================
    const responsiveVideo = document.querySelector('video[data-responsive-source]');
    if (responsiveVideo) {
        const videoSource = responsiveVideo.querySelector('source');
        if (videoSource) {
            const desktopSource = videoSource.getAttribute('src');
            const mobileSource = videoSource.dataset.mobileSrc;
            const mobileQuery = window.matchMedia('(max-width: 767px)');
            const updateVideoSource = () => {
                const nextSource = mobileQuery.matches && mobileSource ? mobileSource : desktopSource;
                if (videoSource.getAttribute('src') !== nextSource) {
                    videoSource.setAttribute('src', nextSource);
                    responsiveVideo.load();
                }
            };
            updateVideoSource();
            if (typeof mobileQuery.addEventListener === 'function') {
                mobileQuery.addEventListener('change', updateVideoSource);
            } else if (typeof mobileQuery.addListener === 'function') {
                mobileQuery.addListener(updateVideoSource);
            }
        }
    }

    // =====================================
    // BOOKING FORM (FRONT-END DEMO)
    // =====================================
    const bookingForm = document.querySelector('#bookingForm');

    if (bookingForm) {
        const status = bookingForm.querySelector('#formStatus');
        bookingForm.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!bookingForm.checkValidity()) {
                bookingForm.reportValidity();
                if (status) status.textContent = 'Проверьте обязательные поля формы.';
                return;
            }
            if (status) {
                status.textContent = 'Форма заполнена корректно. Это демонстрационная версия: заявка не отправлена на сервер.';
            }
            bookingForm.reset();
        });
    }
});
