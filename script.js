/**
 * UPASANA DATTA - DATA ANALYTICS PORTFOLIO JS
 * Core interactions, animations, and behaviors.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Enable progressive enhancement CSS styling
    document.documentElement.classList.add('js-enabled');

    initThemeToggle();
    initMobileNav();
    initNavbarScroll();
    initStatCounters();
    initActiveNavOnScroll();
    initSectionRevealObserver();
});

/**
 * Adds a blurred dark background to the navbar when the page is scrolled.
 */
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    const handleScroll = () => {
        if (window.scrollY > 20) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    // Run once on load in case page is refreshed while scrolled
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
}

/**
 * Animates the stat counters smoothly from 0 to their target number when they become visible.
 */
function initStatCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length === 0) return;

    const animateCounter = (element) => {
        const target = parseInt(element.getAttribute('data-target'), 10);
        const duration = 1500; // Total animation time in ms
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Cubic ease-out curve for premium transition feel
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const currentVal = Math.floor(easeOutCubic * target);
            
            element.textContent = currentVal;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = target; // Ensure it ends exactly at target
            }
        };

        requestAnimationFrame(update);
    };

    // Setup IntersectionObserver to trigger animation when section is in view
    const observerOptions = {
        root: null,
        threshold: 0.15,
        rootMargin: '0px'
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const numbers = entry.target.querySelectorAll('.stat-number');
                numbers.forEach(num => animateCounter(num));
                observer.unobserve(entry.target); // Animate only once
            }
        });
    }, observerOptions);

    const statsContainer = document.querySelector('.stats-container');
    if (statsContainer) {
        statsObserver.observe(statsContainer);
    }
}

/**
 * Dynamically highlights the active section in the navbar during scrolling.
 */
function initActiveNavOnScroll() {
    const sections = document.querySelectorAll('#about, #education, #skills, #experience, #projects, #certifications, #contact');
    const navLinks = document.querySelectorAll('.nav-links a');
    if (sections.length === 0 || navLinks.length === 0) return;

    const highlightActiveSection = () => {
        // Adjust offset based on sticky navbar height
        const scrollPosition = window.scrollY + 150; 

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', highlightActiveSection, { passive: true });
}

/**
 * Handles toggling between light and dark themes and saving the choice in local storage.
 */
function initThemeToggle() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    // Check localStorage, default to dark mode (no light-mode class on :root)
    const storedTheme = localStorage.getItem('portfolio-theme');
    
    if (storedTheme === 'light') {
        document.documentElement.classList.add('light-mode');
    } else {
        document.documentElement.classList.remove('light-mode');
    }

    themeToggleBtn.addEventListener('click', () => {
        const isCurrentlyLight = document.documentElement.classList.contains('light-mode');
        
        if (isCurrentlyLight) {
            document.documentElement.classList.remove('light-mode');
            localStorage.setItem('portfolio-theme', 'dark');
        } else {
            document.documentElement.classList.add('light-mode');
            localStorage.setItem('portfolio-theme', 'light');
        }
    });
}

/**
 * Sets up an Intersection Observer to detect when sections and footer enter the viewport
 * and applies the active-section class to trigger the smooth reveal animations.
 */
function initSectionRevealObserver() {
    const sections = document.querySelectorAll('section, footer');
    if (sections.length === 0) return;

    const observerOptions = {
        root: null,
        // Trigger reveal when 15% of the section is visible in the viewport
        threshold: 0.15
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active-section');
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });
}

/**
 * Handles opening and closing the mobile navigation drawer.
 */
function initMobileNav() {
    const navToggle = document.querySelector('.mobile-nav-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (!navToggle || !navLinksContainer) return;

    // Toggle menu visibility
    navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        navToggle.classList.toggle('open');
        navLinksContainer.classList.toggle('open');
    });

    // Close menu when clicking outside of it
    document.addEventListener('click', (e) => {
        if (!navLinksContainer.contains(e.target) && !navToggle.contains(e.target)) {
            navToggle.classList.remove('open');
            navLinksContainer.classList.remove('open');
        }
    });

    // Close menu when clicking any link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('open');
            navLinksContainer.classList.remove('open');
        });
    });
}

async function handleContactForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const btn = form.querySelector('.contact-form-btn');
    const success = document.getElementById('contactSuccess');
    
    btn.textContent = 'Sending...';
    btn.disabled = true;

    const data = {
        name: form.querySelector('input[type="text"]').value,
        email: form.querySelector('input[type="email"]').value,
        subject: form.querySelectorAll('input[type="text"]')[1].value,
        message: form.querySelector('textarea').value
    };

    try {
        const response = await fetch('https://formspree.io/f/mbdvkpev', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            success.style.display = 'block';
            form.reset();
            setTimeout(() => { success.style.display = 'none'; }, 4000);
        } else {
            alert('Something went wrong. Please try again.');
        }
    } catch (err) {
        alert('Network error. Please try again.');
    } finally {
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send Message`;
        btn.disabled = false;
    }
}