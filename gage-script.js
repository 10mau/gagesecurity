// ===============================
// GAGE SECURITY - Script (multi-pages ready)
// ===============================

// ===== Elements =====
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const header = document.getElementById('header');
const navLinks = document.querySelectorAll('.nav-link');
const contactForm = document.getElementById('contact-form');
const backToTop = document.getElementById('back-to-top');

// ===== Helpers =====
function closeMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
    document.body.style.overflow = '';
}

function setHeaderScrolled() {
    if (!header) return;
    if (window.pageYOffset >= 50) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
}

// Active nav for MULTI-PAGES (based on current file name)
function setActiveNavByPage() {
    const path = window.location.pathname.split('/').pop();
    const currentPage = path && path.length ? path : 'index.html';

    // uniquement pour les pages qui ont des liens "fichiers" (pas #)
    const hasFileLinks = !!document.querySelector('.nav-link[href$=".html"]');
    if (!hasFileLinks) return;

    navLinks.forEach(link => link.classList.remove('active'));
    navLinks.forEach(link => {
        const href = (link.getAttribute('href') || '').trim();
        if (href === currentPage) link.classList.add('active');
    });
}

// Active nav for SINGLE PAGE (hash sections) - only if there are # links
const sections = document.querySelectorAll('section[id]');
function scrollActiveSinglePage() {
    const hasHashNav = !!document.querySelector('.nav-link[href^="#"]');
    if (!hasHashNav || !sections.length) return;

    const scrollY = window.pageYOffset;

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => link.classList.remove('active'));
            if (navLink) navLink.classList.add('active');
        }
    });
}

// ===== Navigation Toggle =====
if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
}

// Close menu on nav link click (mobile)
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (navMenu && navMenu.classList.contains('active')) closeMobileMenu();
    });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!navMenu || !navToggle) return;
    if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('active')) {
        closeMobileMenu();
    }
});

// ===== Smooth Scroll ONLY for in-page anchors (#...) =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetSelector = this.getAttribute('href');
        if (!targetSelector || targetSelector === '#') return;

        const target = document.querySelector(targetSelector);
        if (!target) return;

        e.preventDefault();

        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = target.offsetTop - headerHeight;

        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    });
});

// ===== Scroll Indicator =====
const scrollIndicator = document.querySelector('.scroll-indicator');
if (scrollIndicator) {
    scrollIndicator.addEventListener('click', () => {
        const servicesSection = document.getElementById('services');
        if (servicesSection) servicesSection.scrollIntoView({ behavior: 'smooth' });
    });
}

// ===== Scroll Reveal Animation =====
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -100px 0px' };
const revealElements = document.querySelectorAll('.service-card, .guarantee-card, .value-card, .rse-card');

if (revealElements.length) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    revealElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.6s ease';
        revealObserver.observe(element);
    });
}

// ===== Security: Sanitize input for mailto =====
function sanitizeForMailto(input) {
    if (!input) return '';
    return input
        .replace(/[\r\n\t]/g, ' ')
        .replace(/[<>]/g, '')
        .replace(/mailto:/gi, '')
        .replace(/bcc:/gi, '')
        .replace(/cc:/gi, '')
        .replace(/to:/gi, '')
        .replace(/subject:/gi, '')
        .replace(/body:/gi, '')
        .replace(/[\x00-\x1F\x7F]/g, '')
        .trim();
}

// ===== Notification System =====
function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.background = type === 'success' ? '#28a745' : '#e63946';

    const icon = type === 'success' ? '✓' : '!';
    notification.innerHTML = `
        <span class="notification-icon">${icon}</span>
        <span class="notification-text">${message}</span>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ===== Form Input Validation =====
function validateInput(input) {
    const value = (input.value || '').trim();

    input.classList.remove('error');
    const existingError = input.parentElement.querySelector('.error-message');
    if (existingError) existingError.remove();

    let errorMessage = '';

    if (input.hasAttribute('required') && !value) {
        errorMessage = 'Ce champ est requis';
    } else if (input.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) errorMessage = 'Veuillez entrer une adresse email valide';
    } else if (input.type === 'tel' && value) {
        const phoneRegex = /^[\d\s\+\-\(\)]+$/;
        if (!phoneRegex.test(value)) errorMessage = 'Veuillez entrer un numéro de téléphone valide';
    }

    if (errorMessage) {
        input.classList.add('error');
        const error = document.createElement('span');
        error.className = 'error-message';
        error.textContent = errorMessage;
        input.parentElement.appendChild(error);
        return false;
    }

    return true;
}

// Attach validation listeners if form exists
const formInputs = document.querySelectorAll('.contact-form input, .contact-form select, .contact-form textarea');
formInputs.forEach(input => {
    input.addEventListener('blur', function() { validateInput(this); });
    input.addEventListener('input', function() {
        if (this.classList.contains('error')) validateInput(this);
    });
});

// ===== Form Submission with mailto =====
let isSubmitting = false;

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        if (isSubmitting) return;

        const name = sanitizeForMailto(document.getElementById('name')?.value);
        const email = sanitizeForMailto(document.getElementById('email')?.value);
        const phone = sanitizeForMailto(document.getElementById('phone')?.value);
        const subject = sanitizeForMailto(document.getElementById('subject')?.value);
        const message = sanitizeForMailto(document.getElementById('message')?.value);

        if (!name || !email || !phone || !message) {
            showNotification('Veuillez remplir tous les champs obligatoires.', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Veuillez entrer une adresse email valide.', 'error');
            return;
        }

        const phoneRegex = /^[\d\s\+\-\(\)]+$/;
        if (!phoneRegex.test(phone)) {
            showNotification('Veuillez entrer un numéro de téléphone valide.', 'error');
            return;
        }

        if (name.length > 100 || email.length > 100 || phone.length > 30 || message.length > 2000) {
            showNotification('Un ou plusieurs champs dépassent la longueur maximale autorisée.', 'error');
            return;
        }

        isSubmitting = true;
        setTimeout(() => { isSubmitting = false; }, 2000);

        const emailSubject = subject ? `Contact GAGE SECURITY - ${subject}` : 'Contact GAGE SECURITY - Nouvelle demande';

        const emailBody = `Nouvelle demande de contact depuis le site web GAGE SECURITY

INFORMATIONS DU CONTACT :

Nom : ${name}
Email : ${email}
Téléphone : ${phone}${subject ? `\nObjet : ${subject}` : ''}

MESSAGE :

${message}

---
Ce message a été envoyé depuis le formulaire de contact du site web.
Pour répondre, utilisez l'adresse email fournie ci-dessus.`;

        const recipientEmail = 'contact@gage-security.fr';
        const mailtoLink = `mailto:${recipientEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

        if (mailtoLink.includes('bcc=') || mailtoLink.includes('cc=') || (mailtoLink.match(/mailto:/gi) || []).length > 1) {
            showNotification('Erreur de sécurité détectée. Veuillez réessayer.', 'error');
            console.error('Security warning: Suspicious mailto pattern detected');
            return;
        }

        try {
            window.location.href = mailtoLink;
            showNotification('Votre client de messagerie va s\'ouvrir. Cliquez sur "Envoyer" pour nous transmettre votre message.', 'success');
            setTimeout(() => contactForm.reset(), 1000);
        } catch (error) {
            showNotification('Erreur lors de l\'ouverture du client de messagerie.', 'error');
            console.error('Mailto error:', error);
        }
    });
}

// ===== Back to Top Button =====
if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== FIX Parallax: only move hero background image (NOT .hero) =====
function parallaxEffect() {
    const heroBgImg = document.querySelector('.hero-bg-img');
    if (!heroBgImg) return;

    let tickingParallax = false;

    window.addEventListener('scroll', () => {
        if (tickingParallax) return;

        window.requestAnimationFrame(() => {
            const scrolled = window.pageYOffset;
            const parallaxSpeed = 0.25;

            const max = window.innerHeight * 1.5;
            const limited = Math.min(scrolled, max);

            heroBgImg.style.transform = `translateY(${limited * parallaxSpeed}px) scale(1.05)`;

            tickingParallax = false;
        });

        tickingParallax = true;
    }, { passive: true });
}

// ===== Lazy Loading for placeholders =====
function lazyLoadImages() {
    const images = document.querySelectorAll('.service-img-placeholder, .about-img-placeholder, .rse-card-image');
    if (!images.length) return;

    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                imageObserver.unobserve(entry.target);
            }
        });
    });

    images.forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.5s ease';
        imageObserver.observe(img);
    });
}

// ===== Keyboard Navigation =====
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
        closeMobileMenu();
    }
});

// ===== Track outbound links =====
document.querySelectorAll('a[href^="tel:"], a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', function() {
        const type = this.href.startsWith('tel:') ? 'Téléphone' : 'Email';
        console.log(`Contact via ${type}:`, this.href);
    });
});

// ===== Dynamic year in footer =====
(function dynamicFooterYear() {
    const currentYear = new Date().getFullYear();
    const yearElements = document.querySelectorAll('.footer-bottom p');
    yearElements.forEach(el => {
        el.textContent = el.textContent.replace('2024', String(currentYear));
    });
})();

// ===== Print =====
window.addEventListener('beforeprint', function() {
    closeMobileMenu();
});

// ===== Single optimized scroll listener =====
let scrollTicking = false;

function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;

    window.requestAnimationFrame(() => {
        setHeaderScrolled();
        scrollActiveSinglePage();

        if (backToTop) {
            if (window.pageYOffset > 500) backToTop.classList.add('show');
            else backToTop.classList.remove('show');
        }

        scrollTicking = false;
    });
}

window.addEventListener('scroll', onScroll, { passive: true });

// ===== Init =====
document.addEventListener('DOMContentLoaded', function() {
    setActiveNavByPage();
    setHeaderScrolled();
    scrollActiveSinglePage();
    parallaxEffect();
    lazyLoadImages();

    console.log('%c GAGE SECURITY ', 'background: #1a1a2e; color: #d4af37; font-size: 20px; padding: 10px; font-weight: bold;');
    console.log('%c Votre sécurité, notre engagement ', 'background: #d4af37; color: #1a1a2e; font-size: 14px; padding: 5px;');
});

console.log('%c Bienvenue sur le site de GAGE SECURITY! ', 'background: linear-gradient(135deg, #1a1a2e, #0f3460); color: #d4af37; font-size: 16px; padding: 8px; font-weight: bold; border-radius: 4px;');
console.log('%c Pour toute question technique, contactez-nous à contact@gage-security.fr ', 'color: #666; font-size: 12px;');
