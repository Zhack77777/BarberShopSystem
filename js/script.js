document.addEventListener('DOMContentLoaded', function() {
    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');
    
    function openMobileNav() {
        if (!navLinks) return;
        navLinks.classList.remove('hidden');
        navLinks.classList.add('flex');
        const icon = menuToggle ? menuToggle.querySelector('i') : null;
        if (icon) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        }
    }

    function closeMobileNav() {
        if (!navLinks) return;
        navLinks.classList.add('hidden');
        navLinks.classList.remove('flex');
        const icon = menuToggle ? menuToggle.querySelector('i') : null;
        if (icon) {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    }

    function toggleMobileNav() {
        if (!navLinks) return;
        if (navLinks.classList.contains('hidden')) {
            openMobileNav();
        } else {
            closeMobileNav();
        }
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileNav);
    }
    
    // Close mobile menu when clicking on a nav link
    if (navLinksItems.length > 0) {
        navLinksItems.forEach(link => {
            link.addEventListener('click', function() {
                closeMobileNav();
                
                // Update active link
                navLinksItems.forEach(item => item.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }
    
    // Set active navigation link based on current page
    function setActiveNavLink() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        navLinksItems.forEach(link => {
            const linkHref = link.getAttribute('href');
            if ((currentPage === '' && linkHref === 'index.html') || 
                (linkHref !== 'index.html' && currentPage.includes(linkHref))) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    
    // Ensure nav state matches viewport
    function handleResize() {
        if (!navLinks) return;
        if (window.innerWidth >= 1024) {
            navLinks.classList.add('flex');
            navLinks.classList.remove('hidden');
        } else {
            closeMobileNav();
        }
    }

    // Call the function on page load
    setActiveNavLink();
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Form submission -> Firestore
    const contactForms = document.querySelectorAll('.contact-form');
    const firebaseServices = window.firebaseServices || {};

    async function submitContactForm(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const submitButton = form.querySelector('button[type="submit"]');
        const originalButtonText = submitButton ? submitButton.textContent : '';

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
        }

        const formData = new FormData(form);
        const payload = {
            name: formData.get('name')?.trim() || '',
            email: formData.get('email')?.trim() || '',
            phone: formData.get('phone')?.trim() || '',
            service: formData.get('service')?.trim() || '',
            paymentMethod: formData.get('paymentMethod')?.trim() || '',
            message: formData.get('message')?.trim() || '',
            source: form.dataset.formSource || 'unknown'
        };

        try {
            if (!firebaseServices.rtdb || !firebaseServices.push) {
                throw new Error('Firebase Realtime Database is not initialized');
            }

            await firebaseServices.push(
                firebaseServices.ref(firebaseServices.rtdb, 'messages'),
                {
                    ...payload,
                    submittedAt: firebaseServices.serverTimestamp()
                }
            );

            alert('Thank you for your message! We will get back to you soon.');
            form.reset();
        } catch (error) {
            console.error('Unable to send message', error);
            alert('Oops! Something went wrong while sending your message. Please try again later.');
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }
    }

    if (contactForms.length > 0) {
        contactForms.forEach(form => form.addEventListener('submit', submitContactForm));
    }
    
    // Testimonial Slider
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    let currentTestimonial = 0;
    
    function showTestimonial(index) {
        // Hide all testimonials
        testimonials.forEach(testimonial => {
            testimonial.classList.remove('active');
        });
        
        // Remove active class from all dots
        dots.forEach(dot => {
            dot.classList.remove('active');
        });
        
        // Show current testimonial and activate corresponding dot
        testimonials[index].classList.add('active');
        if (dots[index]) {
            dots[index].classList.add('active');
        }
        
        currentTestimonial = index;
    }
    
    // Auto-rotate testimonials
    function nextSlide() {
        currentTestimonial = (currentTestimonial + 1) % testimonials.length;
        showTestimonial(currentTestimonial);
    }
    
    // Event listeners for dots
    if (dots.length > 0) {
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showTestimonial(index);
            });
        });
    }
    
    // Event listeners for navigation buttons
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentTestimonial = (currentTestimonial - 1 + testimonials.length) % testimonials.length;
            showTestimonial(currentTestimonial);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSlide);
    }
    
    // Auto-rotate testimonials if on testimonials page
    if (testimonials.length > 0) {
        showTestimonial(0);
        const testimonialInterval = setInterval(nextSlide, 5000);
        
        // Pause auto-rotation when hovering over testimonials
        const testimonialContainer = document.querySelector('.testimonial-slider');
        if (testimonialContainer) {
            testimonialContainer.addEventListener('mouseenter', () => {
                clearInterval(testimonialInterval);
            });
            
            testimonialContainer.addEventListener('mouseleave', () => {
                clearInterval(testimonialInterval);
                testimonialInterval = setInterval(nextSlide, 5000);
            });
        }
    }
    
    // Sample services data - replace with your actual services
    const baseServicesData = [
        {
            id: 1,
            name: 'Army Cut',
            category: 'haircut',
            price: 100,
            duration: 45,
            description: 'Classic military-style haircut with clean, sharp lines and professional finish.',
            image: 'Images/Haircut%20types/army%20cut.png'
        },
        {
            id: 2,
            name: 'Baby Haircut',
            category: 'haircut',
            price: 100,
            duration: 30,
            description: 'Gentle and comfortable haircut service designed specifically for our youngest clients.',
            image: 'Images/Haircut%20types/baby%20haircut%201.png'
        },
        {
            id: 3,
            name: 'Burst Fade',
            category: 'haircut',
            price: 100,
            duration: 50,
            description: 'Modern fade style with a burst pattern that creates a unique, eye-catching look.',
            image: 'Images/Haircut%20types/burst%20fade.png'
        },
        {
            id: 4,
            name: 'Buzz Cut',
            category: 'haircut',
            price: 100,
            duration: 30,
            description: 'Low-maintenance, uniform length cut that\'s perfect for a clean, classic look.',
            image: 'Images/Haircut%20types/buzz%20cut.png'
        },
        {
            id: 5,
            name: 'Flat Top',
            category: 'haircut',
            price: 100,
            duration: 45,
            description: 'Iconic flat top style with perfectly level top and tapered sides for a bold statement.',
            image: 'Images/Haircut%20types/flat%20top.png'
        },
        {
            id: 6,
            name: 'French Crop',
            category: 'haircut',
            price: 100,
            duration: 40,
            description: 'Trendy French crop with textured top and faded sides for a modern, stylish appearance.',
            image: 'Images/Haircut%20types/french%20crop.png'
        },
        {
            id: 7,
            name: 'High Fade',
            category: 'haircut',
            price: 100,
            duration: 45,
            description: 'High fade haircut that starts high on the sides for a dramatic, clean transition.',
            image: 'Images/Haircut%20types/high%20fade.png'
        },
        {
            id: 8,
            name: 'High Taper',
            category: 'haircut',
            price: 100,
            duration: 40,
            description: 'High taper fade that gradually decreases in length from top to bottom for a smooth look.',
            image: 'Images/Haircut%20types/high%20taper.png'
        },
        {
            id: 9,
            name: 'Low Fade',
            category: 'haircut',
            price: 100,
            duration: 45,
            description: 'Low fade that starts near the bottom for a subtle, professional appearance.',
            image: 'Images/Haircut%20types/low%20fade.png'
        },
        {
            id: 10,
            name: 'Low Taper',
            category: 'haircut',
            price: 100,
            duration: 40,
            description: 'Low taper fade with a gradual transition that maintains more length on the sides.',
            image: 'Images/Haircut%20types/low%20taper.png'
        },
        {
            id: 11,
            name: 'Mid Fade',
            category: 'haircut',
            price: 100,
            duration: 45,
            description: 'Versatile mid fade that starts in the middle, offering the perfect balance of style.',
            image: 'Images/Haircut%20types/mid%20fade.png'
        },
        {
            id: 12,
            name: 'Mohawk',
            category: 'haircut',
            price: 100,
            duration: 50,
            description: 'Bold mohawk style with a strip of longer hair down the center and shaved sides.',
            image: 'Images/Haircut%20types/mohawk.png'
        },
        {
            id: 13,
            name: 'Mullet',
            category: 'haircut',
            price: 100,
            duration: 50,
            description: 'Retro mullet style with short front and sides, and longer hair in the back.',
            image: 'Images/Haircut%20types/mullet.png'
        },
        {
            id: 14,
            name: 'Trim',
            category: 'haircut',
            price: 100,
            duration: 25,
            description: 'Quick trim to maintain your current style and keep your hair looking fresh.',
            image: 'Images/Haircut%20types/trim.png'
        },
        {
            id: 15,
            name: 'Two Block',
            category: 'haircut',
            price: 100,
            duration: 45,
            description: 'Popular Korean-inspired two block cut with disconnected top and sides for a modern look.',
            image: 'Images/Haircut%20types/two%20block.png'
        },
        {
            id: 16,
            name: 'Beard Trim',
            category: 'beard',
            price: 100,
            duration: 30,
            description: 'Detailed line work, fades, and nourishing oils for a groomed beard.',
            image: 'Images/Haircut%20types/beard%20trim.png'
        },
        {
            id: 17,
            name: 'Color & Tone',
            category: 'color',
            price: 150,
            duration: 60,
            description: 'Vibrant hues or subtle toning using professional-grade color systems.',
            image: 'Images/Haircut%20types/color%20and%20tone.png'
        },
        {
            id: 18,
            name: 'Home Service',
            category: 'home',
            price: 500,
            duration: 90,
            description: 'VIP mobile setup brings our barbershop ritual straight to your door.',
            image: 'Images/Haircut%20types/home%20service.png'
        }
    ];

    const servicesData = baseServicesData;

    // DOM Elements
    const servicesGrid = document.getElementById('servicesGrid');
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const noResults = document.getElementById('noResults');

    // Initialize the page
    if (window.location.pathname.includes('services.html')) {
        loadServicesFromFirebase();
        setupEventListeners();
        
        // Listen for services updates from admin panel
        window.addEventListener('servicesUpdated', function(event) {
            console.log('Services updated, refreshing display...');
            displayServices(event.detail);
        });
    }

    // Load services from Firebase or use defaults
    function loadServicesFromFirebase() {
        const firebaseServices = window.firebaseServices || {};
        
        // Try to load from Firebase first
        if (firebaseServices.rtdb && firebaseServices.get) {
            firebaseServices.get(firebaseServices.ref(firebaseServices.rtdb, 'services'))
                .then((snapshot) => {
                    const servicesData = snapshot.val();
                    if (servicesData) {
                        const loadedServices = Object.values(servicesData);
                        displayServices(loadedServices);
                    } else {
                        // If no services in Firebase, use default services
                        displayServices(servicesData);
                    }
                })
                .catch((error) => {
                    console.warn('Error loading services from Firebase:', error);
                    // Use default services if Firebase fails
                    displayServices(servicesData);
                });
        } else {
            // Use default services if Firebase not available
            displayServices(servicesData);
        }
    }

    // Display services in the grid
    function displayServices(services) {
        if (!servicesGrid) return;
        
        if (services.length === 0) {
            noResults.style.display = 'block';
            servicesGrid.innerHTML = '';
            return;
        }
        
        noResults.style.display = 'none';
        
        servicesGrid.innerHTML = services.map(service => {
            // Determine icon for specific services
            let iconHtml = '';
            if (service.name === 'Beard Trim') {
                iconHtml = '<i class="fas fa-cut" style="font-size: 3rem; color: #C084FC;"></i>';
            } else if (service.name === 'Color & Tone') {
                iconHtml = '<i class="fas fa-palette" style="font-size: 3rem; color: #22D3EE;"></i>';
            } else if (service.name === 'Home Service') {
                iconHtml = '<i class="fas fa-home" style="font-size: 3rem; color: #C084FC;"></i>';
            } else {
                // Use image for other services
                iconHtml = `<img src="${service.image}" alt="${service.name}">`;
            }
            
            return `
            <div class="service-card" data-category="${service.category}" data-price="${service.price}">
                <div class="service-img">
                    ${iconHtml}
                </div>
                <h3>${service.name}</h3>
                <p>${service.description}</p>
                <div class="service-meta">
                    <span class="price">₱${service.price}</span>
                </div>
            </div>
        `;
        }).join('');
    }

    // Set up event listeners for search and filters
    function setupEventListeners() {
        if (searchButton) {
            searchButton.addEventListener('click', filterServices);
        }
        
        if (searchInput) {
            searchInput.addEventListener('keyup', function(e) {
                if (e.key === 'Enter') {
                    filterServices();
                }
            });
        }
        
    }

    // Filter services based on search and filters
    function filterServices() {
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        
        // Get current services from Firebase or use defaults
        const firebaseServices = window.firebaseServices || {};
        
        if (firebaseServices.rtdb && firebaseServices.get) {
            firebaseServices.get(firebaseServices.ref(firebaseServices.rtdb, 'services'))
                .then((snapshot) => {
                    const servicesData = snapshot.val();
                    const currentServices = servicesData ? Object.values(servicesData) : servicesData;
                    const filteredServices = currentServices.filter(service => {
                        // Filter by search term
                        const matchesSearch = service.name.toLowerCase().includes(searchTerm) || 
                                            service.description.toLowerCase().includes(searchTerm);
                        return matchesSearch;
                    });
                    displayServices(filteredServices);
                })
                .catch(() => {
                    // Use default services if Firebase fails
                    const filteredServices = servicesData.filter(service => {
                        const matchesSearch = service.name.toLowerCase().includes(searchTerm) || 
                                            service.description.toLowerCase().includes(searchTerm);
                        return matchesSearch;
                    });
                    displayServices(filteredServices);
                });
        } else {
            // Use default services if Firebase not available
            const filteredServices = servicesData.filter(service => {
                const matchesSearch = service.name.toLowerCase().includes(searchTerm) || 
                                    service.description.toLowerCase().includes(searchTerm);
                return matchesSearch;
            });
            displayServices(filteredServices);
        }
    }

    // Add animation on scroll
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.service-card, .about-content, .testimonial, .contact-info, .contact-form, .promo-card, .info-box');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    // Set initial state for animation
    window.addEventListener('load', function() {
        const elements = document.querySelectorAll('.service-card, .about-content, .testimonial, .contact-info, .contact-form, .promo-card, .info-box');
        elements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        });
        
        // Trigger animation on load
        setTimeout(animateOnScroll, 300);
    });
    
    window.addEventListener('scroll', animateOnScroll);
    
    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Only prevent default for same-page anchors
            if (href !== '#' && href.startsWith('#')) {
                e.preventDefault();
                
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80, // Adjust for fixed header
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
});

// Admin Login Functions
function openAdminLogin(event) {
    event.preventDefault();
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
    }
}

function closeAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = 'auto';
        // Clear form
        const form = document.getElementById('adminLoginForm');
        const errorDiv = document.getElementById('adminLoginError');
        if (form) form.reset();
        if (errorDiv) errorDiv.classList.add('hidden');
        
        // Reset password visibility
        const passwordInput = document.getElementById('adminPassword');
        const passwordIcon = document.getElementById('passwordToggleIcon');
        if (passwordInput && passwordIcon) {
            passwordInput.type = 'password';
            passwordIcon.classList.remove('fa-eye-slash');
            passwordIcon.classList.add('fa-eye');
        }
    }
}

function togglePassword() {
    const passwordInput = document.getElementById('adminPassword');
    const passwordIcon = document.getElementById('passwordToggleIcon');
    
    if (passwordInput && passwordIcon) {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            passwordIcon.classList.remove('fa-eye');
            passwordIcon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            passwordIcon.classList.remove('fa-eye-slash');
            passwordIcon.classList.add('fa-eye');
        }
    }
}

// Admin Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const adminLoginForm = document.getElementById('adminLoginForm');
    const firebaseServices = window.firebaseServices || {};
    
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const username = document.getElementById('adminUsername').value.trim();
            const password = document.getElementById('adminPassword').value.trim();
            const errorDiv = document.getElementById('adminLoginError');
            const submitButton = event.target.querySelector('button[type="submit"]');
            
            // Show loading state
            submitButton.disabled = true;
            submitButton.textContent = 'Signing in...';
            if (errorDiv) errorDiv.classList.add('hidden');
            
            try {
                // Check credentials
                if (username === 'admin' && password === 'Admin777') {
                    // Try to save to Firebase (but don't fail if permissions are denied)
                    try {
                        if (firebaseServices.rtdb && firebaseServices.push) {
                            await firebaseServices.push(
                                firebaseServices.ref(firebaseServices.rtdb, 'adminLogins'),
                                {
                                    username: username,
                                    loginTime: firebaseServices.serverTimestamp(),
                                    success: true
                                }
                            );
                        }
                    } catch (firebaseError) {
                        console.warn('Firebase logging failed (permissions may need to be updated):', firebaseError);
                        // Continue with login even if Firebase logging fails
                    }
                    
                    // Set login session and redirect
                    sessionStorage.setItem('adminLoggedIn', 'true');
                    window.location.href = 'admin.html';
                } else {
                    // Show error
                    if (errorDiv) errorDiv.classList.remove('hidden');
                    
                    // Try to save failed attempt to Firebase (but don't fail if permissions are denied)
                    try {
                        if (firebaseServices.rtdb && firebaseServices.push) {
                            await firebaseServices.push(
                                firebaseServices.ref(firebaseServices.rtdb, 'adminLogins'),
                                {
                                    username: username,
                                    loginTime: firebaseServices.serverTimestamp(),
                                    success: false
                                }
                            );
                        }
                    } catch (firebaseError) {
                        console.warn('Firebase logging failed (permissions may need to be updated):', firebaseError);
                        // Continue with error display even if Firebase logging fails
                    }
                }
            } catch (error) {
                console.error('Login error:', error);
                if (errorDiv) errorDiv.classList.remove('hidden');
            } finally {
                // Reset button state
                submitButton.disabled = false;
                submitButton.textContent = 'Sign In';
            }
        });
    }
    
    // Close modal when clicking outside
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                closeAdminLogin();
            }
        });
    }
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeAdminLogin();
        }
    });
});
