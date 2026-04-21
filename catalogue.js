/**
 * TWIN'S HAIR — CATALOGUE JAVASCRIPT (ULTRA-LUXURY EDITION)
 * Logic for:
 * - Dynamic product loading & filtering
 * - Cinematic animations (Title, Particles, Cascade)
 * - Luxury Carousel functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    initCatalogue();
});

let allProducts = [];
let currentFilter = 'Tous';
let currentModalProduct = null;
let currentModalImageIndex = 0;

/**
 * Main Initialization
 */
async function initCatalogue() {
    const saved = localStorage.getItem('twinshair_produits');
    if (saved) {
      const adminProducts = JSON.parse(saved);
      allProducts = adminProducts.map(p => {
        // Détermination des images
        let photos = ['images/logo_twins_hair.png'];
        if (Array.isArray(p.images) && p.images.length > 0) {
            photos = p.images;
        } else if (typeof p.image === 'string' && p.image) {
            photos = [p.image];
        }

        return {
          id: p.id || Date.now(),
          name: p.nom || p.name,
          category: p.categorie || p.category,
          price: parseInt(p.prix || p.price),
          size: p.taille || p.size || '--',
          description: p.description || '',
          folder: '', 
          images: photos,
          stock: parseInt(p.quantite || p.qty) || 0,
          badge: (p.quantite || p.qty) == 0 ? 'Rupture' : ((p.quantite || p.qty) <= 5 ? 'Stock bas' : 'Disponible')
        };
      });
      
      initParticles();
      initTitleAnimation();
      setupEventListeners();
      renderProducts();
      updateProductCount();
      checkSelectedProductId();
      return;
    }

    try {
        const response = await fetch('data/products.json');
        if (!response.ok) throw new Error('Failed to load products');
        allProducts = await response.json();

        // 🎬 Animations Initiales
        initParticles();
        initTitleAnimation();
        
        // 🛠 Setup UI
        setupEventListeners();
        renderProducts();
        updateProductCount();

        // 🔗 Check if a product should be opened from homepage
        checkSelectedProductId();

    } catch (error) {
        console.error('Catalogue Error:', error);
        document.getElementById('product-grid').innerHTML = 
            `<div class="no-products">Une erreur est survenue lors du chargement des perruques.</div>`;
    }
}

/**
 * 🔗 Auto-open product modal from homepage link
 */
function checkSelectedProductId() {
    const productId = sessionStorage.getItem('selectedProductId');
    if (!productId) return;
    
    sessionStorage.removeItem('selectedProductId');
    
    const product = allProducts.find(p => String(p.id) === String(productId));
    if (product && typeof openProductModal === 'function') {
        setTimeout(() => openProductModal(product), 500);
    }
}

/**
 * ✨ Golden Particles Engine
 */
function initParticles() {
    const container = document.getElementById('particles-js');
    if (!container) return;

    const count = 50;
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 3 + 1;
        const x = Math.random() * 100;
        const delay = Math.random() * 20;
        const duration = Math.random() * 10 + 15;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${x}%`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        container.appendChild(particle);
    }
}

/**
 * 🎬 Letter-by-letter Title Animation
 */
function initTitleAnimation() {
    const title = document.getElementById('animated-title');
    if (!title) return;

    const text = title.textContent;
    title.textContent = '';
    title.style.opacity = '1';

    [...text].forEach((char, i) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char; 
        span.className = 'animated-letter';
        span.style.animationDelay = `${i * 0.05}s`;
        title.appendChild(span);
        
        // Final pulse effect after all animations complete
        if (i === text.length - 1) {
            setTimeout(() => {
                title.classList.add('pulse');
            }, (i * 0.05 + 0.6) * 1000); // 0.6s corresponds to the entry duration
        }
    });
}

/**
 * 🛠 Event Listeners
 */
function setupEventListeners() {
    // Categories
    const filterButtons = document.querySelectorAll('.filter-btn-luxury');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentFilter = btn.getAttribute('data-category');
            renderProducts();
            updateProductCount();
        });
    });

    // Delegated Carousel & Product interactions
    const grid = document.getElementById('product-grid');
    grid.addEventListener('click', (e) => {
        const target = e.target;
        
        // Clic sur une photo de produit (ou conteneur) -> Ouvrir le modal
        const productCard = target.closest('.product-card');
        if (productCard && !target.classList.contains('btn-commander-luxe')) {
            const productName = productCard.querySelector('.product-name').textContent;
            const product = allProducts.find(p => p.name === productName);
            if (product) openProductModal(product);
            return;
        }

        if (target.classList.contains('carousel-prev') || target.classList.contains('carousel-next')) {
            handleCarouselNav(target);
        } else if (target.classList.contains('carousel-dot')) {
            handleCarouselDot(target);
        }
    });

    // Modal Events
    document.getElementById('modal-close').addEventListener('click', closeProductModal);
    document.querySelector('.modal-overlay').addEventListener('click', closeProductModal);
    
    document.getElementById('gallery-prev').addEventListener('click', () => navigateModalGallery(-1));
    document.getElementById('gallery-next').addEventListener('click', () => navigateModalGallery(1));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeProductModal();
    });
}

/**
 * 📦 Render Products in Grid
 */
function renderProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';

    const filtered = currentFilter === 'Tous' 
        ? allProducts 
        : allProducts.filter(p => p.category.toLowerCase() === currentFilter.toLowerCase() || 
                                 p.category.toLowerCase().replace(/-/g, ' ') === currentFilter.toLowerCase());

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="no-products">Aucune création trouvée dans cette catégorie.</div>';
        return;
    }

    filtered.forEach((product, index) => {
        const card = createProductCard(product, index);
        grid.appendChild(card);
        
        // Trigger cascade animation
        setTimeout(() => card.classList.add('active'), 50);
    });
}

/**
 * 💎 Create HTML for a Luxury Product Card
 */
function createProductCard(product, index) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.transitionDelay = `${(index % 8) * 0.1}s`;

    const folder = encodeURIComponent(product.folder);
    const images = product.images || [];
    
    let imageHTML = '';
    if (images.length > 0) {
        imageHTML = images.map((img, i) => {
            return `
                <img src="${img}" 
                     alt="${product.name}" 
                     class="carousel-slide ${i === 0 ? 'active' : ''}" 
                     data-idx="${i}"
                     loading="lazy"
                     onerror="this.src='images/logo_twins_hair.png'; this.onerror=null;">
            `;
        }).join('');
    } else {
        imageHTML = `<div class="placeholder">Pas d'image disponible</div>`;
    }

    const dots = images.length > 1 ? `
        <div class="carousel-dots">
            ${images.map((_, i) => `<span class="carousel-dot ${i === 0 ? 'active' : ''}" data-index="${i}"></span>`).join('')}
        </div>
    ` : '';

    card.innerHTML = `
        <div class="product-image-container" data-current="0" data-total="${images.length}">
            <span class="luxury-badge">${getCategoryLabel(product.category)}</span>
            <div class="photo-overlay"></div>
            ${imageHTML}
            ${dots}
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            ${product.size ? `<p class="product-size">TAILLE ${product.size}</p>` : ''}
            <p class="product-price">${formatPrice(product.price)} FCFA</p>
            ${product.stock === 0 
                ? `<span class="btn-commander-luxe" style="background:rgba(255,255,255,0.1); color:rgba(255,255,255,0.3); border-color:rgba(255,255,255,0.1); cursor:not-allowed">Rupture</span>`
                : `<a href="commander.html?product=${product.id}" class="btn-commander-luxe" onclick="saveProductToSession(${product.id})">Commander</a>`
            }
        </div>
    `;

    return card;
}

/**
 * Get elegant labels for categories
 */
function getCategoryLabel(category) {
    const labels = {
        'curly': 'Curly',
        'bouncy': 'Bouncy',
        'sdd-vietnamienne': 'SDD Vietnamienne',
        'lisse': 'Lisse',
        'water-waves': 'Water Waves',
        'frange': 'Frange',
        'autres': 'Autres'
    };
    return labels[category.toLowerCase()] || category;
}

/**
 * 🎡 Carousel Logic
 */
function handleCarouselNav(btn) {
    const container = btn.closest('.product-image-container');
    const total = parseInt(container.getAttribute('data-total'));
    let current = parseInt(container.getAttribute('data-current'));
    
    if (btn.classList.contains('carousel-prev')) {
        current = (current - 1 + total) % total;
    } else {
        current = (current + 1) % total;
    }
    
    updateCarouselState(container, current);
}

function handleCarouselDot(dot) {
    const container = dot.closest('.product-image-container');
    const index = parseInt(dot.getAttribute('data-index'));
    updateCarouselState(container, index);
}

function updateCarouselState(container, index) {
    container.setAttribute('data-current', index);
    
    // Update Images
    const slides = container.querySelectorAll('.carousel-slide');
    slides.forEach((s, i) => {
        s.classList.toggle('active', i === index);
    });
    
    // Update Dots
    const dots = container.querySelectorAll('.carousel-dot');
    dots.forEach((d, i) => {
        d.classList.toggle('active', i === index);
    });
}

/**
 * 🛠 Helpers
 */
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function updateProductCount() {
    const badge = document.getElementById('product-count');
    const filteredCount = currentFilter === 'Tous' 
        ? allProducts.length 
        : allProducts.filter(p => p.category.toLowerCase() === currentFilter.toLowerCase() || 
                                 p.category.toLowerCase().replace(/-/g, ' ') === currentFilter.toLowerCase()).length;
    
    badge.textContent = `${filteredCount} CRÉATION${filteredCount > 1 ? 'S' : ''}`;
}

/**
 * 👑 LUXURY MODAL LOGIC
 */
function openProductModal(product) {
    currentModalProduct = product;
    currentModalImageIndex = 0;

    const modal = document.getElementById('product-modal');
    
    // Remplir les textes
    document.getElementById('modal-badge').textContent = getCategoryLabel(product.category);
    document.getElementById('modal-title').textContent = product.name;
    document.getElementById('modal-size').textContent = product.size || 'Standard';
    document.getElementById('modal-price').textContent = formatPrice(product.price);
    document.getElementById('modal-description').textContent = product.description;
    
    // Configurer le bouton commander
    const orderBtn = document.getElementById('modal-btn-order');
    orderBtn.href = `commander.html?product=${product.id}`;
    
    // Configurer le bouton RDV
    const rdvBtn = document.querySelector('.modal-actions .btn-outline-luxe');
    if (rdvBtn) rdvBtn.href = `rendez-vous.html?product=${product.id}`;
    
    // Sauvegarder la sélection dans sessionStorage au clic
    const saveSelection = (e) => {
        const selectedProduct = {
            id: product.id,
            name: product.name,
            size: product.size || '',
            price: product.price
        };
        sessionStorage.setItem('selectedProduct', JSON.stringify(selectedProduct));
    };

    orderBtn.addEventListener('click', saveSelection);
    if (rdvBtn) rdvBtn.addEventListener('click', saveSelection);

    // Générer les vignettes
    renderModalThumbnails();
    
    // Afficher la première image
    updateModalImage();

    // Initialiser le moteur de particules Canvas du modal (Injection Dynamique)
    initModalParticles(modal);

    // Ouvrir le modal
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('active'), 10);
    document.body.style.overflow = 'hidden'; // Bloquer le scroll
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    modal.classList.remove('active');
    setTimeout(() => {
        modal.style.display = 'none';
        stopModalParticles();
    }, 400);
    document.body.style.overflow = ''; // Rendre le scroll
}

/**
 * 👑 MOTEUR DE PARTICULES DYNAMIQUE POUR LE MODAL
 */
let modalAnimationId = null;

function initModalParticles(modal) {
    const modalContainer = modal.querySelector('.modal-container');
    if (!modalContainer) return;

    // Nettoyage si un canvas existe déjà
    const oldCanvas = modalContainer.querySelector('.modal-dynamic-particles');
    if (oldCanvas) oldCanvas.remove();
    if (modalAnimationId) cancelAnimationFrame(modalAnimationId);

    const canvas = document.createElement('canvas');
    canvas.className = 'modal-dynamic-particles';
    canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;';
    modalContainer.style.position = 'relative';
    modalContainer.insertBefore(canvas, modalContainer.firstChild);

    const ctx = canvas.getContext('2d');
    canvas.width = modalContainer.offsetWidth;
    canvas.height = modalContainer.offsetHeight;

    const particles = Array.from({length: 60}, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speedY: Math.random() * 0.5 + 0.2,
        opacity: Math.random() * 0.4 + 0.1
    }));

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(201,168,76,${p.opacity})`;
            ctx.fill();
            p.y -= p.speedY;
            if (p.y < 0) p.y = canvas.height;
        });
        modalAnimationId = requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // Gérer le resize pendant que le modal est ouvert
    window.addEventListener('resize', () => {
        if (modal.style.display === 'flex') {
            canvas.width = modalContainer.offsetWidth;
            canvas.height = modalContainer.offsetHeight;
        }
    }, { once: true }); 
}

function stopModalParticles() {
    if (modalAnimationId) {
        cancelAnimationFrame(modalAnimationId);
        modalAnimationId = null;
    }
}

function renderModalThumbnails() {
    const container = document.getElementById('modal-thumbnails');
    container.innerHTML = '';
    
    const folder = encodeURIComponent(currentModalProduct.folder);
    
    currentModalProduct.images.forEach((img, i) => {
        const thumb = document.createElement('div');
        thumb.className = `thumb ${i === 0 ? 'active' : ''}`;
        thumb.innerHTML = `<img src="images/products/${folder}/${encodeURIComponent(img)}" alt="Vignette ${i}">`;
        thumb.addEventListener('click', () => {
            currentModalImageIndex = i;
            updateModalImage();
        });
        container.appendChild(thumb);
    });
}

function navigateModalGallery(direction) {
    const total = currentModalProduct.images.length;
    currentModalImageIndex = (currentModalImageIndex + direction + total) % total;
    updateModalImage();
}

function updateModalImage() {
    const mainImg = document.getElementById('modal-main-img');
    const folder = encodeURIComponent(currentModalProduct.folder);
    const imgSrc = `images/products/${folder}/${encodeURIComponent(currentModalProduct.images[currentModalImageIndex])}`;
    
    mainImg.style.opacity = '0';
    setTimeout(() => {
        mainImg.src = imgSrc;
        mainImg.style.opacity = '1';
    }, 200);

    // Update active thumbnail
    const thumbs = document.querySelectorAll('.thumb');
    thumbs.forEach((t, i) => {
        t.classList.toggle('active', i === currentModalImageIndex);
    });
}

/**
 * 🛍️ Save product to sessionStorage from card grid "Commander" button
 */
function saveProductToSession(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    const selectedProduct = {
        id: product.id,
        name: product.name,
        size: product.size || '',
        price: product.price
    };
    sessionStorage.setItem('selectedProduct', JSON.stringify(selectedProduct));
}

