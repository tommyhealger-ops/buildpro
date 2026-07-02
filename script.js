(() => {

    const header = document.getElementById("header");
    const nav = document.querySelector("nav");
    const menuBtn = document.getElementById("menu-btn");
    const hero = document.querySelector(".hero");
    const counters = document.querySelectorAll("[data-count]");
    const reveals = document.querySelectorAll(".reveal");
    const toTopBtn = document.getElementById("to-top");

    // Header scroll
    window.addEventListener("scroll", () => {
        if (header) {
            header.classList.toggle("scrolled", window.scrollY > 80);
        }
        if (toTopBtn) {
            toTopBtn.classList.toggle("visible", window.scrollY > 500);
        }
    });

    // Mobile menu
    if (menuBtn && nav) {
        menuBtn.addEventListener("click", () => {
            menuBtn.classList.toggle("active");
            nav.classList.toggle("open");
        });

        document.querySelectorAll("nav a").forEach(link => {
            link.addEventListener("click", () => {
                menuBtn.classList.remove("active");
                nav.classList.remove("open");
            });
        });
    }

    // Close menu on click outside
    document.addEventListener("click", (e) => {
        if (nav && menuBtn) {
            if (!nav.contains(e.target) && !menuBtn.contains(e.target)) {
                nav.classList.remove("open");
                menuBtn.classList.remove("active");
            }
        }
    });

    // Close menu on ESC
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (nav) nav.classList.remove("open");
            if (menuBtn) menuBtn.classList.remove("active");
        }
    });

    // Reveal on scroll
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
            }
        });
    }, { threshold: 0.15 });

    reveals.forEach(el => revealObserver.observe(el));

    // Counters
    let countersStarted = false;

   function runCounters() {
    counters.forEach(counter => {
        const target = Number(counter.dataset.count);
        let current = 0;
        const duration = 2000;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            current = Math.floor(eased * target);
            counter.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                counter.textContent = target + '+';  // ← ПЛЮС ТОЛЬКО ЗДЕСЬ
            }
        }
        requestAnimationFrame(update);
    });
}

    const aboutSection = document.querySelector(".about");
    if (aboutSection) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    runCounters();
                }
            });
        }, { threshold: 0.4 });
        counterObserver.observe(aboutSection);
    }

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener("click", (e) => {
            const id = anchor.getAttribute("href");
            if (id === "#") return;
            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                window.scrollTo({ top: targetPosition, behavior: "smooth" });
            }
        });
    });

    // To Top button
    if (toTopBtn) {
        toTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // GSAP
    if (typeof gsap !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        gsap.from(".hero-text h1", {
            duration: 1,
            y: 50,
            opacity: 0,
            ease: "power3.out"
        });
        gsap.from(".hero-text h4", {
            duration: 0.8,
            y: 30,
            opacity: 0,
            delay: 0.2,
            ease: "power3.out"
        });
        gsap.from(".hero-text p", {
            duration: 0.8,
            y: 30,
            opacity: 0,
            delay: 0.4,
            ease: "power3.out"
        });
        gsap.from(".hero-buttons", {
            duration: 0.8,
            y: 30,
            opacity: 0,
            delay: 0.6,
            ease: "power3.out"
        });

        document.querySelectorAll(".service-card").forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: "top 85%",
                    toggleActions: "play none none none"
                },
                duration: 0.6,
                y: 40,
                opacity: 0,
                delay: i * 0.15,
                ease: "power3.out"
            });
        });
    }

       // ==================== КАЛЬКУЛЯТОР — ПРОДВИНУТАЯ ВЕРСИЯ ====================
    
    const calcType = document.getElementById("calc-type");
    const calcArea = document.getElementById("calc-area");
    const calcAreaLabel = document.getElementById("calc-area-label");
    const calcTime = document.getElementById("calc-time");
    const calcTimeLabel = document.getElementById("calc-time-label");
    const calcResult = document.getElementById("calc-result");
    const calcTotal = document.getElementById("calc-total");
    const calcBtn = document.getElementById("calc-btn");
    const materialBtns = document.querySelectorAll(".material-btn");
    const detailMaterials = document.getElementById("detail-materials");
    const detailWork = document.getElementById("detail-work");
    const detailDelivery = document.getElementById("detail-delivery");
    const discountBlock = document.getElementById("result-discount");
    const discountValue = document.getElementById("discount-value");

    let selectedMaterial = "standard";

    // ===== ВЫБОР МАТЕРИАЛА =====
    materialBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            materialBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedMaterial = btn.dataset.value;
            calculatePrice();
        });
    });

    // ===== ИНПУТЫ =====
    if (calcArea && calcAreaLabel) {
        calcArea.addEventListener("input", () => {
            calcAreaLabel.textContent = calcArea.value;
            calculatePrice();
        });
    }

    if (calcTime && calcTimeLabel) {
        calcTime.addEventListener("input", () => {
            calcTimeLabel.textContent = calcTime.value;
            calculatePrice();
        });
    }

    // ===== КНОПКА =====
    if (calcBtn) {
        calcBtn.addEventListener("click", () => {
            calculatePrice();
            // Анимация результата
            const container = document.querySelector(".result-price-container");
            container.classList.remove("pop");
            setTimeout(() => container.classList.add("pop"), 10);
        });
    }

    // ===== ОСНОВНАЯ ФУНКЦИЯ =====
    function calculatePrice() {
        const type = calcType ? calcType.value : "house";
        const area = calcArea ? parseInt(calcArea.value) : 150;
        const material = selectedMaterial;
        const time = calcTime ? parseInt(calcTime.value) : 6;

        // Базовые цены за м²
        const prices = {
            house: { economy: 35000, standard: 55000, premium: 85000 },
            commercial: { economy: 25000, standard: 45000, premium: 70000 },
            renovation: { economy: 15000, standard: 30000, premium: 60000 }
        };

        // Коэффициент срочности (чем меньше срок, тем дороже)
        const timeMultiplier = Math.max(1, 12 / time);

        const basePrice = prices[type]?.[material] || 55000;
        const total = Math.round(basePrice * area * timeMultiplier * 0.9);

        // Разбивка по статьям
        const materialsCost = Math.round(total * 0.45);
        const workCost = Math.round(total * 0.40);
        const deliveryCost = Math.round(total * 0.15);

        // Скидка за объём (если больше 200 м²)
        let discount = 0;
        if (area > 200) {
            discount = Math.round(total * 0.05);
        }
        if (area > 500) {
            discount = Math.round(total * 0.10);
        }

        const finalTotal = total - discount;

        // Обновляем UI
        if (calcResult) {
            calcResult.textContent = total.toLocaleString("ru-RU");
        }

        if (calcTotal) {
            calcTotal.textContent = finalTotal.toLocaleString("ru-RU") + " ₽";
        }

        if (detailMaterials) {
            detailMaterials.textContent = materialsCost.toLocaleString("ru-RU") + " ₽";
        }

        if (detailWork) {
            detailWork.textContent = workCost.toLocaleString("ru-RU") + " ₽";
        }

        if (detailDelivery) {
            detailDelivery.textContent = deliveryCost.toLocaleString("ru-RU") + " ₽";
        }

        // Скидка
        if (discountBlock && discountValue) {
            if (discount > 0) {
                discountBlock.style.display = "block";
                discountValue.textContent = "-" + discount.toLocaleString("ru-RU") + " ₽";
            } else {
                discountBlock.style.display = "none";
            }
        }
    }

    // Авторасчет при загрузке
    setTimeout(calculatePrice, 300);
   // ============================================
// 🎠 БЕСКОНЕЧНЫЙ СЛАЙДЕР ОТЗЫВОВ
// ============================================

const track = document.getElementById('reviews-track');

if (track) {
    const cards = track.querySelectorAll('.review-card');
    const cardsPerView = window.innerWidth > 992 ? 3 : window.innerWidth > 768 ? 2 : 1;

    if (cards.length > cardsPerView) {
        for (let i = 0; i < cardsPerView; i++) {
            const clone = cards[i].cloneNode(true);
            track.appendChild(clone);
        }
    }

    const slider = document.querySelector('.reviews-slider');
    if (slider) {
        slider.addEventListener('mouseenter', () => {
            track.style.animationPlayState = 'paused';
        });
        slider.addEventListener('mouseleave', () => {
            track.style.animationPlayState = 'running';
        });
    }

    const totalCards = track.querySelectorAll('.review-card').length;
    const duration = Math.max(20, totalCards * 3);
    track.style.animationDuration = duration + 's';
}

console.log('🎠 Бесконечный слайдер отзывов загружен!');

    // ===== СЧЕТЧИК ОТЗЫВОВ =====
    const reviewsSection = document.querySelector('.reviews');
    if (reviewsSection) {
        const infoBlock = document.createElement('div');
        infoBlock.className = 'reviews-info';
        infoBlock.innerHTML = `
            <span class="big-number">⭐⭐⭐⭐⭐</span>
            <span class="label">Более <strong style="color:#f4b400;">500</strong> довольных клиентов</span>
            <span class="label" style="display:block; margin-top:5px;">Средний рейтинг 4.9 из 5</span>
        `;
        
        const container = reviewsSection.querySelector('.container');
        if (container) {
            container.appendChild(infoBlock);
        }
    }

    // Lightbox
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const closeBtn = document.querySelector(".lightbox-close");

    document.querySelectorAll(".project-item img").forEach(img => {
        img.addEventListener("click", () => {
            const src = img.src;
            if (src && lightbox && lightboxImg) {
                lightboxImg.src = src;
                lightbox.classList.add("active");
                document.body.style.overflow = "hidden";
            }
        });
    });

    if (closeBtn && lightbox) {
        closeBtn.addEventListener("click", () => {
            lightbox.classList.remove("active");
            document.body.style.overflow = "auto";
        });
    }

    if (lightbox) {
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) {
                lightbox.classList.remove("active");
                document.body.style.overflow = "auto";
            }
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox?.classList.contains("active")) {
            lightbox.classList.remove("active");
            document.body.style.overflow = "auto";
        }
    });

    // Contact Form
    const form = document.getElementById("contact-form");

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = document.getElementById("form-name");
            const phone = document.getElementById("form-phone");
            const email = document.getElementById("form-email");
            const message = document.getElementById("form-message");

            let isValid = true;

            if (name && !name.value.trim()) {
                name.classList.add("error");
                isValid = false;
            } else if (name) {
                name.classList.remove("error");
            }

            if (phone && !phone.value.trim()) {
                phone.classList.add("error");
                isValid = false;
            } else if (phone) {
                phone.classList.remove("error");
            }

            if (isValid) {
                alert("Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.");
                form.reset();
            } else {
                alert("Пожалуйста, заполните все обязательные поля.");
            }
        });
    }

    // Phone mask (простая)
    const phoneInput = document.getElementById("form-phone");
    if (phoneInput) {
        phoneInput.addEventListener("input", (e) => {
            let value = e.target.value.replace(/\D/g, "");
            if (value.length > 11) value = value.slice(0, 11);
            if (value.length > 0) {
                value = "+7 (" + value.slice(1, 4) + ") " + value.slice(4, 7) + "-" + value.slice(7, 9) + "-" + value.slice(9, 11);
            }
            e.target.value = value;
        });
    }

    console.log("🏗️ BUILDPRO — сайт загружен!");
})();
    // ==================== ДОПОЛНИТЕЛЬНЫЕ ЭФФЕКТЫ ====================

    // Параллакс для фона (усиленный)
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            heroSection.style.backgroundPositionY = scrolled * 0.5 + 'px';
        });
    }

    // Счетчик "живых" проектов в футере
    const footerCounter = document.createElement('div');
    footerCounter.className = 'footer-counter';
    footerCounter.style.cssText = `
        text-align: center;
        margin-top: 30px;
        padding-top: 30px;
        border-top: 1px solid rgba(255,255,255,0.05);
        color: #888;
        font-size: 14px;
    `;
    footerCounter.innerHTML = `
        <span style="color: var(--accent); font-weight: 800; font-size: 24px;" id="live-counter">0</span>
        <span> объектов построено нами</span>
    `;

    const footerContainer = document.querySelector('footer .container');
    if (footerContainer && !document.querySelector('.footer-counter')) {
        footerContainer.appendChild(footerCounter);
    }

    // Анимация счетчика объектов
    const liveCounter = document.getElementById('live-counter');
    if (liveCounter) {
        let countStarted = false;
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countStarted) {
                    countStarted = true;
                    let count = 0;
                    const target = 542;
                    const duration = 3000;
                    const startTime = performance.now();

                    function updateCounter(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const eased = 1 - Math.pow(1 - progress, 3);
                        count = Math.floor(eased * target);
                        liveCounter.textContent = count;

                        if (progress < 1) {
                            requestAnimationFrame(updateCounter);
                        } else {
                            liveCounter.textContent = target + '+';
                        }
                    }
                    requestAnimationFrame(updateCounter);
                }
            });
        }, { threshold: 0.3 });

        counterObserver.observe(liveCounter);
    }

    // Добавляем декоративные элементы на страницу
    function addDecorations() {
        const sections = document.querySelectorAll('section');
        sections.forEach((section, index) => {
            if (index % 2 === 0) {
                const dots = document.createElement('div');
                dots.className = 'deco-dots';
                dots.style.cssText = `
                    position: absolute;
                    ${index % 4 === 0 ? 'top: 10%; left: 5%;' : 'bottom: 10%; right: 5%;'}
                    width: ${100 + index * 20}px;
                    height: ${100 + index * 20}px;
                    background-image: radial-gradient(circle, rgba(244,180,0,0.05) 1px, transparent 1px);
                    background-size: ${15 + index * 2}px ${15 + index * 2}px;
                    pointer-events: none;
                    z-index: 0;
                `;
                section.style.position = 'relative';
                section.insertBefore(dots, section.firstChild);
            }
        });
    }
    addDecorations();

    // Анимация появления при скролле (усиленная)
    const animatedElements = document.querySelectorAll('.service-card, .project-item, .review-card');
    const appearObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('fade-in');
                }, index * 100);
                appearObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        appearObserver.observe(el);
    });

    console.log('🎨 BUILDPRO — премиум-стиль загружен!');
        // ==================== ДИНАМИЧЕСКИЙ ТЕКСТ ====================
    
    // Меняем текст в статистике с эффектом печати
    function typeWriter(element, text, speed = 50) {
        let i = 0;
        element.textContent = '';
        
        function type() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            }
        }
        type();
    }

    // Применяем к подзаголовку "О компании"
    const aboutSub = document.querySelector('.about-sub');
    if (aboutSub) {
        const originalText = aboutSub.textContent;
        aboutSub.textContent = '';
        
        const typeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    typeWriter(aboutSub, originalText, 30);
                    typeObserver.unobserve(aboutSub);
                }
            });
        }, { threshold: 0.5 });
        
        typeObserver.observe(aboutSub);
    }

    // Добавляем эффект "наведения" для цифр в статистике
    document.querySelectorAll('.stat-item h3').forEach(el => {
        el.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
            this.style.transition = 'transform 0.3s';
        });
        el.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });

    console.log('💎 3D-текст и градиенты загружены!');
      // ==================== СЧЕТЧИКИ В "О КОМПАНИИ" ====================
    
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');
    let statsStarted = false;

    function runStats() {
        statNumbers.forEach(counter => {
            const target = Number(counter.dataset.count);
            let current = 0;
            const duration = 2000;
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                current = Math.floor(eased * target);
                counter.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target + '+';
                }
            }
            requestAnimationFrame(update);
        });
    }

    const aboutBlock = document.querySelector('.about');
    if (aboutBlock) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !statsStarted) {
                    statsStarted = true;
                    runStats();
                }
            });
        }, { threshold: 0.3 });
        statsObserver.observe(aboutBlock);
    }
    // ============================================
// 📸 LIGHTBOX — ОТКРЫТИЕ КАРТИНОК
// ============================================

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const closeBtn = document.querySelector('.lightbox-close');

// ОТКРЫТИЕ ПО КЛИКУ НА ПРОЕКТ
document.querySelectorAll('.project-item').forEach(item => {
    item.addEventListener('click', function() {
        // Ищем картинку внутри
        const img = this.querySelector('img');
        if (img) {
            const src = img.getAttribute('src') || img.dataset.image;
            if (src && lightbox && lightboxImg) {
                lightboxImg.src = src;
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        } else {
            // Если картинки нет — показываем заглушку
            if (lightbox && lightboxImg) {
                lightboxImg.src = 'https://via.placeholder.com/1200x800/1a1a2e/f4b400?text=BUILDPRO+Project';
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }
    });
});

// ЗАКРЫТИЕ
if (closeBtn) {
    closeBtn.addEventListener('click', function() {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
}

if (lightbox) {
    lightbox.addEventListener('click', function(e) {
        if (e.target === this) {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
}

// ЗАКРЫТИЕ ПО ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && lightbox?.classList.contains('active')) {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

console.log('📸 Lightbox загружен!');
// ============================================
// 🔄 ФИЛЬТР — ПЕРЕЗАПУСК
// ============================================

const filterButtons = document.querySelectorAll('.filter-btn');
const projectItems = document.querySelectorAll('.project-item');

filterButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        // Убираем активный класс у всех кнопок
        filterButtons.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        const filter = this.dataset.filter;

        projectItems.forEach(item => {
            const category = item.dataset.category;

            if (filter === 'all' || category === filter) {
                item.classList.remove('hidden');
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 50);
            } else {
                item.classList.add('hidden');
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    if (item.classList.contains('hidden')) {
                        item.style.display = 'none';
                    }
                }, 300);
            }
        });
    });
});
