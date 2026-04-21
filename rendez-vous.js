/**
 * Twin's Hair — rendez-vous.js
 * Gestion du formulaire de rendez-vous avec pré-sélection.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initRdvPreselection();
});

/**
 * Initialise la pré-sélection pour le formulaire de rendez-vous.
 */
function initRdvPreselection() {
    const select = document.getElementById('rdv-product');
    if (!select) return;

    // On attend un peu que loadRdvProducts (dans whatsapp.js) ait fini d'injecter les options
    // Sinon on peut écouter un événement personnalisé ou vérifier en boucle
    const checkInterval = setInterval(() => {
        if (select.options.length > 1) {
            clearInterval(checkInterval);
            checkSessionRdvPreselection(select);
        }
    }, 100);
}

/**
 * Lit le sessionStorage et pré-remplit le formulaire RDV.
 */
function checkSessionRdvPreselection(select) {
    const sessionData = sessionStorage.getItem('selectedProduct');
    if (!sessionData) return;

    try {
        const product = JSON.parse(sessionData);
        if (product && product.id) {
            select.value = product.id;
            showRdvSelectionBanner(product);
        }
    } catch (e) {
        console.error('Erreur lecture session RDV :', e);
    }
}

/**
 * Affiche le bandeau doré de confirmation.
 */
function showRdvSelectionBanner(product) {
    const formContainer = document.querySelector('.form-container');
    if (!formContainer) return;

    const banner = document.createElement('div');
    banner.className = 'selection-banner-gold';
    banner.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-11v6h2v-6h-2zm0-4v2h2V7h-2z"/>
        </svg>
        <span>Rendez-vous pour : <strong>${product.name}</strong> — ${window.formatPrice ? formatPrice(product.price) : product.price} FCFA</span>
    `;

    formContainer.prepend(banner);
}
