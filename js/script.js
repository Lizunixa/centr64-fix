        // ДЕМО: не отправляем заявку на несуществующий обработчик, выводим аккуратное уведомление под формой.
        const demoBookingForm = document.getElementById('demoBookingForm');
        const formDemoNote = document.getElementById('formDemoNote');
        if (demoBookingForm) {
            demoBookingForm.addEventListener('submit', (event) => {
                event.preventDefault();
                if (formDemoNote) {
                    formDemoNote.textContent = 'Заявка проверена! Это демонстрационная форма макета — подключение реальной отправки будет настроено после согласования с клубом.';
                    formDemoNote.style.color = '#ffd400';
                }
            });
        }

        // 1. Эффект шапки при скролле
        window.addEventListener('scroll', () => {
            const header = document.getElementById('header');
            if (!header) return;
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }, { passive: true });

        // 2. Анимации появления при скролле
        const revealElements = document.querySelectorAll('.reveal');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                entry.target.classList.toggle('active', entry.isIntersecting);
            });
        }, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });

        revealElements.forEach(el => revealObserver.observe(el));

        // 3. Карусель отзывов (с точным учётом адаптивного gap)
        const slider = document.getElementById('slider');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        let currentIndex = 0;

        function updateSlider() {
            if (!slider) return;
            const firstCard = slider.querySelector('.review-card');
            if (!firstCard) return;
            const cardWidth = firstCard.getBoundingClientRect().width;
            const computedGap = parseFloat(window.getComputedStyle(slider).gap) || 30;
            const visibleCards = window.innerWidth <= 768 ? 1 : (window.innerWidth <= 992 ? 2 : 3);
            const maxIndex = Math.max(0, slider.children.length - visibleCards);
            currentIndex = Math.min(currentIndex, maxIndex);
            slider.style.transform = `translateX(-${currentIndex * (cardWidth + computedGap)}px)`;
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const visibleCards = window.innerWidth <= 768 ? 1 : (window.innerWidth <= 992 ? 2 : 3);
                const maxIndex = Math.max(0, slider.children.length - visibleCards);
                if (currentIndex < maxIndex) {
                    currentIndex++;
                    updateSlider();
                }
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentIndex > 0) {
                    currentIndex--;
                    updateSlider();
                }
            });
        }

        window.addEventListener('resize', () => {
            currentIndex = 0;
            updateSlider();
        }, { passive: true });

        // 4. Плавный скролл для якорей (безопасно для href="#")
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#') {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                }
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // 5. Intro
        (() => {
            const overlay = document.getElementById('introOverlay');
            const skipButton = document.getElementById('introSkip');
            if (!overlay) return;

            let closed = false;
            let timer;

            const closeIntro = () => {
                if (closed) return;
                closed = true;
                window.clearTimeout(timer);
                overlay.classList.add('done');
                document.body.classList.remove('intro-active');
                window.setTimeout(() => overlay.remove(), 850);
            };

            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                closeIntro();
                return;
            }

            timer = window.setTimeout(closeIntro, 5200);
            skipButton?.addEventListener('click', closeIntro);
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape') closeIntro();
            });
        })();

        // 7. Лёгкая глубина фона и индикатор прокрутки
        (function() {
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reduced) return;
            let frame = null;
            window.addEventListener('pointermove', (event) => {
                if (event.pointerType === 'touch') return;
                if (frame) cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => {
                    const x = (event.clientX / window.innerWidth - .5) * 12;
                    const y = (event.clientY / window.innerHeight - .5) * 8;
                    document.documentElement.style.setProperty('--pointer-x', `${x}px`);
                    document.documentElement.style.setProperty('--pointer-y', `${y}px`);
                });
            }, { passive: true });
            const updateScroll = () => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                const progress = max > 0 ? window.scrollY / max : 0;
                document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(3));
            };
            window.addEventListener('scroll', updateScroll, { passive: true });
            updateScroll();
        })();

        // 8. Автоподгонка заголовка на главной, чтобы слова никогда не обрезались и не переносились
        (function() {
            const heroTitle = document.querySelector('.hero h1');
            const heroContent = document.querySelector('.hero-content');
            if (!heroTitle || !heroContent) return;

            const fitHeroTitle = () => {
                heroTitle.style.fontSize = '';
                const maxWidth = heroContent.clientWidth;
                if (!maxWidth) return;
                const currentWidth = heroTitle.scrollWidth;
                if (currentWidth > maxWidth) {
                    const currentSize = parseFloat(window.getComputedStyle(heroTitle).fontSize);
                    const fittedSize = Math.floor((currentSize * (maxWidth / currentWidth)) * 0.98 * 10) / 10;
                    heroTitle.style.fontSize = `${Math.max(16, fittedSize)}px`;
                }
            };

            fitHeroTitle();
            window.addEventListener('resize', fitHeroTitle, { passive: true });
            window.addEventListener('orientationchange', fitHeroTitle);
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(fitHeroTitle);
            }
        })();
    
