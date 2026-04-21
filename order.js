/**
 * Twin's Hair — order.js
 * Gestion du formulaire de commande : chargement des produits,
 * pré-sélection via URL/sessionStorage, 3 modes de réception,
 * récapitulatif dynamique, envoi WhatsApp.
 * ES6+ — aucune dépendance externe.
 */

'use strict';

/* ============================================================
   ÉTAT
   ============================================================ */
let orderProducts = [];
let currentReceptionMode = '';

/* ============================================================
   CHARGEMENT DES PRODUITS
   ============================================================ */
async function loadOrderProducts() {
    const select = document.getElementById('order-product');
    if (!select) return;

    try {
        const response = await fetch('data/products.json');
        if (!response.ok) throw new Error(`Erreur HTTP : ${response.status}`);

        orderProducts = await response.json();

        orderProducts.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            const sizeInfo = product.size ? ` — Taille ${product.size}` : '';
            option.textContent = `${product.name}${sizeInfo} — ${formatPrice(product.price)} FCFA`;
            option.dataset.price = product.price;
            option.dataset.name = product.name;
            option.dataset.size = product.size || '';
            select.appendChild(option);
        });

        checkUrlProductPreselection(select);
        checkSessionProductPreselection(select);

    } catch (error) {
        console.warn('Impossible de charger les produits :', error.message);
    }
}

/* ============================================================
   PRÉ-SÉLECTION
   ============================================================ */
function checkUrlProductPreselection(select) {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product');
    if (productId) {
        select.value = productId;
        updateOrderSummary();
    }
}

function checkSessionProductPreselection(select) {
    const sessionData = sessionStorage.getItem('selectedProduct');
    if (!sessionData) return;

    try {
        const product = JSON.parse(sessionData);
        if (product && product.id) {
            select.value = product.id;
            const sizeSelect = document.getElementById('order-size');
            if (sizeSelect && product.size) sizeSelect.value = product.size;
            showSelectionBanner(product);
            updateOrderSummary();
        }
    } catch (e) {
        console.error('Erreur lecture session :', e);
    }
}

function showSelectionBanner(product) {
    const formContainer = document.querySelector('.form-container');
    if (!formContainer) return;

    const oldBanner = document.querySelector('.selection-banner-gold');
    if (oldBanner) oldBanner.remove();

    const banner = document.createElement('div');
    banner.className = 'selection-banner-gold';
    banner.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-11v6h2v-6h-2zm0-4v2h2V7h-2z"/>
        </svg>
        <span>Vous commandez : <strong>${product.name}</strong> — ${window.formatPrice ? formatPrice(product.price) : product.price} FCFA</span>
    `;
    formContainer.prepend(banner);
}

/* ============================================================
   3 MODES DE RÉCEPTION — BOUTONS
   ============================================================ */
function initReceptionButtons() {
    const btns = document.querySelectorAll('.reception-btn');
    const modeInput = document.getElementById('reception-mode');
    
    if (!btns.length) return;

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            currentReceptionMode = mode;
            if (modeInput) modeInput.value = mode;

            // Update active button
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Show/hide fields
            document.querySelectorAll('.reception-fields').forEach(f => f.classList.remove('active'));
            const fields = document.getElementById(`fields-${mode}`);
            if (fields) fields.classList.add('active');

            updateOrderSummary();
        });
    });

    // Boutique option selection
    document.querySelectorAll('.boutique-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.boutique-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            const hiddenInput = document.getElementById('selected-boutique');
            if (hiddenInput) hiddenInput.value = opt.dataset.boutique;
            updateOrderSummary();
        });
    });
}

/* ============================================================
   RÉCAPITULATIF
   ============================================================ */
function updateOrderSummary() {
    const select = document.getElementById('order-product');
    const sizeSelect = document.getElementById('order-size');
    const summaryDiv = document.getElementById('order-summary');
    const summaryProduct = document.getElementById('summary-product');
    const summarySize = document.getElementById('summary-size');
    const summaryReception = document.getElementById('summary-reception');
    const summaryTotal = document.getElementById('summary-total');

    if (!select || !summaryDiv) return;

    const selectedOption = select.options[select.selectedIndex];
    if (!selectedOption || !selectedOption.value) {
        summaryDiv.style.display = 'none';
        return;
    }

    const productName = selectedOption.dataset.name || selectedOption.textContent;
    const productPrice = parseInt(selectedOption.dataset.price, 10) || 0;
    const productSize = selectedOption.dataset.size || '';
    const customSize = sizeSelect ? sizeSelect.value : '';
    const displaySize = customSize ? `${customSize} pouces` : (productSize ? `${productSize} pouces (par défaut)` : 'Non spécifiée');

    // Mode de réception
    const modeLabels = {
        'boutique': 'Passage en boutique',
        'locale': 'Livraison locale',
        'international': 'Expédition internationale'
    };
    const receptionMode = modeLabels[currentReceptionMode] || 'Non choisi';

    summaryDiv.style.display = 'block';
    if (summaryProduct) summaryProduct.textContent = productName;
    if (summarySize) summarySize.textContent = displaySize;
    if (summaryReception) summaryReception.textContent = receptionMode;
    if (summaryTotal) summaryTotal.textContent = `${formatPrice(productPrice)} FCFA`;
}

function initOrderSummaryEvents() {
    const productSelect = document.getElementById('order-product');
    const sizeSelect = document.getElementById('order-size');
    if (productSelect) productSelect.addEventListener('change', updateOrderSummary);
    if (sizeSelect) sizeSelect.addEventListener('change', updateOrderSummary);
}

/* ============================================================
   VALIDATION & SOUMISSION
   ============================================================ */
function initOrderForm() {
    const form = document.getElementById('order-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const honeypot = document.getElementById('order-honeypot');
        if (honeypot && honeypot.value !== '') return;

        // Validate basic fields
        const fields = [
            { groupId: 'group-name', inputId: 'order-name' },
            { groupId: 'group-phone', inputId: 'order-phone' },
            { groupId: 'group-product', inputId: 'order-product' }
        ];

        let isValid = true;

        // Must have a reception mode
        if (!currentReceptionMode) {
            const receptionGroup = document.getElementById('group-reception');
            if (receptionGroup) receptionGroup.classList.add('error');
            isValid = false;
        }

        // Validate mode-specific fields
        if (currentReceptionMode === 'boutique') {
            const selectedBoutique = document.getElementById('selected-boutique');
            if (!selectedBoutique || !selectedBoutique.value) {
                const group = document.getElementById('group-boutique-choice');
                if (group) group.classList.add('error');
                isValid = false;
            }
        } else if (currentReceptionMode === 'locale') {
            fields.push({ groupId: 'group-address', inputId: 'order-address' });
        } else if (currentReceptionMode === 'international') {
            fields.push({ groupId: 'group-pays', inputId: 'order-pays' });
            fields.push({ groupId: 'group-int-address', inputId: 'order-int-address' });
        }

        fields.forEach(field => {
            const group = document.getElementById(field.groupId);
            const input = document.getElementById(field.inputId);
            if (!input || !input.value.trim()) {
                if (group) group.classList.add('error');
                isValid = false;
            } else {
                if (group) group.classList.remove('error');
            }
        });

        if (!isValid) return;

        // Collect data
        const productSelect = document.getElementById('order-product');
        const selectedOption = productSelect.options[productSelect.selectedIndex];
        const productName = selectedOption.dataset.name || selectedOption.textContent;
        const productPrice = parseInt(selectedOption.dataset.price, 10) || 0;
        const sizeSelect = document.getElementById('order-size');
        const customSize = sizeSelect ? sizeSelect.value : '';
        const productSize = selectedOption.dataset.size || '';

        const phoneClean = typeof sanitizePhone === 'function' ? sanitizePhone(document.getElementById('order-phone').value) : document.getElementById('order-phone').value.trim();
        if (!phoneClean) {
            const group = document.getElementById('group-phone');
            if (group) group.classList.add('error');
            return;
        }

        const si = typeof sanitizeInput === 'function' ? sanitizeInput : (v) => v.trim();

        const name = si(document.getElementById('order-name').value);
        const phone = phoneClean;
        const product = si(productName);
        const price = `${formatPrice(productPrice)} FCFA`;
        const size = si(customSize ? `${customSize} pouces` : (productSize ? `${productSize} pouces` : ''));
        const msgExtra = si(document.getElementById('order-message').value);

        let message = '';

        if (currentReceptionMode === 'boutique') {
            const boutique = document.getElementById('selected-boutique').value;
            message = `Bonjour Twin's Hair ! 👋\nJe souhaite commander :\n👑 Perruque : ${product}\n📏 Taille : ${size}\n💰 Prix : ${price}\n👤 Nom : ${name}\n📱 WhatsApp : ${phone}\n🏪 Retrait boutique : ${boutique}`;
        } else if (currentReceptionMode === 'locale') {
            const ville = document.getElementById('order-ville') ? document.getElementById('order-ville').value : '';
            const address = document.getElementById('order-address') ? si(document.getElementById('order-address').value) : '';
            message = `Bonjour Twin's Hair ! 👋\nJe souhaite commander :\n👑 Perruque : ${product}\n📏 Taille : ${size}\n💰 Prix : ${price}\n👤 Nom : ${name}\n📱 WhatsApp : ${phone}\n🚗 Livraison à domicile\n📍 Ville : ${ville}\n🏠 Adresse : ${address}`;
        } else if (currentReceptionMode === 'international') {
            const pays = document.getElementById('order-pays') ? si(document.getElementById('order-pays').value) : '';
            const intAddress = document.getElementById('order-int-address') ? si(document.getElementById('order-int-address').value) : '';
            const expedition = document.getElementById('order-expedition') ? document.getElementById('order-expedition').value : '';
            message = `Bonjour Twin's Hair ! 👋\nJe souhaite commander :\n👑 Perruque : ${product}\n📏 Taille : ${size}\n💰 Prix : ${price}\n👤 Nom : ${name}\n📱 WhatsApp : ${phone}\n✈️ Expédition internationale\n🌍 Pays : ${pays}\n📍 Adresse : ${intAddress}\n📦 Mode : ${expedition}\nℹ️ J'attends confirmation du prix de livraison`;
        }

        if (msgExtra) message += `\n💬 Note : ${msgExtra}`;

        // Send via WhatsApp
        if (typeof openWhatsApp === 'function') {
            openWhatsApp(message);
        } else {
            const whatsappUrl = `https://wa.me/2250777954472?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        }

        // Cooldown
        const submitBtn = form.querySelector('button[type="submit"]');
        if (typeof cooldownSubmitButton === 'function') cooldownSubmitButton(submitBtn);

        const successEl = document.getElementById('order-success');
        if (successEl) successEl.classList.add('show');

        form.reset();
        currentReceptionMode = '';
        document.querySelectorAll('.reception-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.reception-fields').forEach(f => f.classList.remove('active'));
        document.querySelectorAll('.boutique-option').forEach(o => o.classList.remove('selected'));
        const summaryDiv = document.getElementById('order-summary');
        if (summaryDiv) summaryDiv.style.display = 'none';
    });

    // Clear errors on input
    form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(input => {
        input.addEventListener('input', () => {
            const group = input.closest('.form-group');
            if (group) group.classList.remove('error');
        });
    });
}

/* ============================================================
   WIZARD NAVIGATION & VALIDATION
   ============================================================ */
function initWizard() {
    const nextBtns = document.querySelectorAll('.wizard-next');
    const prevBtns = document.querySelectorAll('.wizard-prev');
    const steps = document.querySelectorAll('.wizard-step');
    const progressSteps = document.querySelectorAll('.progress-step');
    const progressBar = document.getElementById('progress-bar');

    if (!steps.length) return;

    function validateStep(stepIndex) {
        let isValid = true;

        if (stepIndex === 1) {
            const fields = [
                { groupId: 'group-name', inputId: 'order-name' },
                { groupId: 'group-phone', inputId: 'order-phone' }
            ];
            fields.forEach(field => {
                const group = document.getElementById(field.groupId);
                const input = document.getElementById(field.inputId);
                if (input && input.id === 'order-phone') {
                    const phoneClean = window.sanitizePhone ? sanitizePhone(input.value) : input.value.trim();
                    if (!phoneClean) { if (group) group.classList.add('error'); isValid = false; }
                    else { if (group) group.classList.remove('error'); }
                } else if (!input || !input.value.trim()) {
                    if (group) group.classList.add('error'); isValid = false;
                } else { if (group) group.classList.remove('error'); }
            });
        }
        else if (stepIndex === 2) {
            const productInput = document.getElementById('order-product');
            const group = document.getElementById('group-product');
            if (!productInput || !productInput.value.trim()) {
                if (group) group.classList.add('error'); isValid = false;
            } else { if (group) group.classList.remove('error'); }
        }
        else if (stepIndex === 3) {
            if (!currentReceptionMode) {
                const receptionGroup = document.getElementById('group-reception');
                if (receptionGroup) receptionGroup.classList.add('error');
                isValid = false;
            }
        }

        return isValid;
    }

    function updateProgress(targetStep) {
        const width = ((targetStep - 1) / 3) * 100;
        if (progressBar) progressBar.style.width = width + '%';

        progressSteps.forEach((indicator) => {
            const stepNum = parseInt(indicator.dataset.step, 10);
            if (stepNum < targetStep) { indicator.classList.add('completed'); indicator.classList.remove('active'); }
            else if (stepNum === targetStep) { indicator.classList.add('active'); indicator.classList.remove('completed'); }
            else { indicator.classList.remove('active', 'completed'); }
        });
    }

    function goToStep(targetStepIndex) {
        steps.forEach(step => { step.style.display = 'none'; step.classList.remove('active'); });
        const targetEl = document.getElementById(`step-${targetStepIndex}`);
        if (targetEl) { targetEl.style.display = 'block'; setTimeout(() => targetEl.classList.add('active'), 50); }
        updateProgress(targetStepIndex);
        if (targetStepIndex === 4 && typeof updateOrderSummary === 'function') updateOrderSummary();
        const offsetEl = document.querySelector('.wizard-progress');
        if (offsetEl) window.scrollTo({ top: offsetEl.offsetTop - 100, behavior: 'smooth' });
    }

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const currentStep = parseInt(btn.closest('.wizard-step').id.replace('step-', ''), 10);
            const nextStep = parseInt(btn.dataset.next, 10);
            if (validateStep(currentStep)) goToStep(nextStep);
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const prevStep = parseInt(btn.dataset.prev, 10);
            goToStep(prevStep);
        });
    });
}

/* ============================================================
   INITIALISATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
    loadOrderProducts();
    initReceptionButtons();
    initOrderSummaryEvents();
    initOrderForm();
    initWizard();
});
