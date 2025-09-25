// Global Variables
let currentLanguage = 'ar';
let currentTheme = 'dark';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    startTypingAnimation();
});

// Initialize app settings
function initializeApp() {
    // Load saved settings from cookies
    currentLanguage = getCookie('language') || 'ar';
    currentTheme = getCookie('theme') || 'dark';
    
    // Apply saved settings
    applyLanguage(currentLanguage);
    applyTheme(currentTheme);
    
    // Hide loading screen after initialization
    setTimeout(() => {
        hideLoadingScreen();
    }, 1500);
}

// Setup event listeners
function setupEventListeners() {
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Language toggle
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
        langToggle.addEventListener('click', toggleLanguage);
    }
    
    // Navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                showLoadingScreen();
                setTimeout(() => {
                    window.location.href = href;
                }, 500);
            }
        });
    });
}

// Show loading screen
function showLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.display = 'flex';
        loadingScreen.style.opacity = '1';
    }
}

// Hide loading screen
function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }
}

// Toggle theme
function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    setCookie('theme', currentTheme, 365);
}

// Apply theme
function applyTheme(theme) {
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    
    if (theme === 'light') {
        body.classList.add('light-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    } else {
        body.classList.remove('light-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }
}

// Toggle language
function toggleLanguage() {
    currentLanguage = currentLanguage === 'ar' ? 'en' : 'ar';
    applyLanguage(currentLanguage);
    setCookie('language', currentLanguage, 365);
}

// Apply language
function applyLanguage(lang) {
    const body = document.body;
    const langToggle = document.getElementById('lang-toggle');
    
    // Set direction
    body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    body.setAttribute('lang', lang === 'ar' ? 'ar' : 'en');
    
    // Update all elements with data attributes
    const elements = document.querySelectorAll('[data-ar][data-en]');
    elements.forEach(element => {
        const text = element.getAttribute(`data-${lang}`);
        if (text) {
            element.textContent = text;
        }
    });
    
    // Update language toggle button
    if (langToggle) {
        const buttonText = langToggle.querySelector('span');
        if (buttonText) {
            buttonText.textContent = lang === 'ar' ? 'EN' : 'AR';
        }
    }
    
    // Restart typing animation if on home page
    if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
        startTypingAnimation();
    }
}

// Start typing animation
function startTypingAnimation() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) return;
    
    const isArabic = currentLanguage === 'ar';
    const texts = isArabic 
        ? ['أبحث عن عقار مثالي', 'أبحث عن عقار مريح']
        : ['Looking for the perfect property', 'Looking for a comfortable property'];
    
    let currentTextIndex = 0;
    let currentCharIndex = 0;
    let isDeleting = false;
    
    function typeText() {
        const currentText = texts[currentTextIndex];
        
        if (isDeleting) {
            typingElement.textContent = currentText.substring(0, currentCharIndex - 1);
            currentCharIndex--;
        } else {
            typingElement.textContent = currentText.substring(0, currentCharIndex + 1);
            currentCharIndex++;
        }
        
        let typeSpeed = isDeleting ? 50 : 100;
        
        if (!isDeleting && currentCharIndex === currentText.length) {
            typeSpeed = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && currentCharIndex === 0) {
            isDeleting = false;
            currentTextIndex = (currentTextIndex + 1) % texts.length;
            typeSpeed = 500; // Pause before next text
        }
        
        setTimeout(typeText, typeSpeed);
    }
    
    // Clear any existing animation
    typingElement.textContent = '';
    typeText();
}

// Cookie functions
function setCookie(name, value, days) {
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

// Units page functionality
function initializeUnitsPage() {
    if (window.location.pathname.includes('units.html')) {
        setupUnitFilters();
        setupUnitCards();
    }
}

// Setup unit filters
function setupUnitFilters() {
    const filterSelects = document.querySelectorAll('.filter-select, .filter-input');
    filterSelects.forEach(select => {
        select.addEventListener('change', filterUnits);
    });
}

// Filter units based on selected criteria
function filterUnits() {
    const units = document.querySelectorAll('.unit-card');
    const filters = {
        finishing: document.getElementById('finishing-filter')?.value || '',
        location: document.getElementById('location-filter')?.value || '',
        features: document.getElementById('features-filter')?.value || '',
        minPrice: parseInt(document.getElementById('min-price')?.value) || 0,
        maxPrice: parseInt(document.getElementById('max-price')?.value) || Infinity
    };
    
    let visibleCount = 0;
    
    units.forEach(unit => {
        const unitData = unit.dataset;
        let show = true;
        
        // Check finishing type
        if (filters.finishing && unitData.finishing !== filters.finishing) {
            show = false;
        }
        
        // Check location
        if (filters.location && unitData.location !== filters.location) {
            show = false;
        }
        
        // Check features
        if (filters.features && !unitData.features.includes(filters.features)) {
            show = false;
        }
        
        // Check price range
        const unitPrice = parseInt(unitData.price) || 0;
        if (unitPrice < filters.minPrice || unitPrice > filters.maxPrice) {
            show = false;
        }
        
        if (show) {
            visibleCount++;
        }
        
        unit.style.display = show ? 'block' : 'none';
    });
    
    // Show message if no units match filters
    const unitsSection = document.querySelector('.units-section');
    let noResultsMessage = document.getElementById('no-results-message');
    
    if (visibleCount === 0) {
        if (!noResultsMessage) {
            noResultsMessage = document.createElement('div');
            noResultsMessage.id = 'no-results-message';
            noResultsMessage.className = 'no-results-message';
            noResultsMessage.innerHTML = `
                <div class="no-results-content">
                    <i class="fas fa-search"></i>
                    <h3 data-ar="لا توجد وحدات مطابقة للفلتر" data-en="No units match the filter">لا توجد وحدات مطابقة للفلتر</h3>
                    <p data-ar="جرب تغيير معايير البحث" data-en="Try changing the search criteria">جرب تغيير معايير البحث</p>
                </div>
            `;
            unitsSection.appendChild(noResultsMessage);
        }
        noResultsMessage.style.display = 'block';
    } else {
        if (noResultsMessage) {
            noResultsMessage.style.display = 'none';
        }
    }
}

// Setup unit cards
function setupUnitCards() {
    const unitCards = document.querySelectorAll('.unit-card');
    unitCards.forEach(card => {
        card.addEventListener('click', function() {
            const unitId = this.dataset.unitId;
            if (unitId) {
                showLoadingScreen();
                setTimeout(() => {
                    window.location.href = `unit-details.html?id=${unitId}`;
                }, 500);
            }
        });
    });
}

// Initialize units page when loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeUnitsPage);
} else {
    initializeUnitsPage();
}

// Smooth scrolling for anchor links
document.addEventListener('click', function(e) {
    if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
});

// Add loading screen for page transitions
window.addEventListener('beforeunload', function() {
    showLoadingScreen();
});

// Handle back/forward navigation
window.addEventListener('pageshow', function(event) {
    if (event.persisted) {
        hideLoadingScreen();
    }
});
