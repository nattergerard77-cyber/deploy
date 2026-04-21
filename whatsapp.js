/**
 * Twin's Hair — boutique-whatsapp.js (Optimisé)
 * Gère la sélection de boutique avant l'ouverture de WhatsApp.
 */

'use strict';

const WA_NUMBERS = {
    riviera: "2250777954472",
    yopougon: "2250777764240",
    ouagadougou: "22644246333"
};

/**
 * Fonction principale pour ouvrir WhatsApp avec sélection de boutique
 * @param {string} message - Le message à envoyer
 */
function openWhatsAppWithSelection(message) {
    // Exception pour commander.html : si mode "Passage en boutique" déjà choisi
    if (window.location.pathname.includes('commander.html')) {
        // Ces variables sont définies dans le script inliné de commander.html
        if (typeof curMode !== 'undefined' && curMode === 'Boutique' && typeof curBoutique !== 'undefined') {
            const key = curBoutique.toLowerCase();
            let number = WA_NUMBERS.riviera;
            if (WA_NUMBERS[key]) number = WA_NUMBERS[key];
            
            window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(message), '_blank');
            return;
        }
    }

    // Sinon, afficher la modale de choix
    showBoutiqueModal(message);
}

/**
 * Affiche la fenêtre modale de sélection de boutique
 */
function showBoutiqueModal(message) {
    let modal = document.getElementById('wa-boutique-modal');
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'wa-boutique-modal';
        modal.style.cssText = `
            position: fixed; inset: 0; background: rgba(0,0,0,0.9);
            display: flex; align-items: center; justify-content: center;
            z-index: 100000; backdrop-filter: blur(8px);
            opacity: 0; transition: opacity 0.3s ease; font-family: 'Montserrat', sans-serif;
        `;
        
        modal.innerHTML = `
            <div style="background: #0c0c0c; border: 1px solid #C9A84C; border-radius: 20px; padding: 30px; width: 90%; max-width: 420px; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.8); position: relative;">
                <button id="close-wa-modal-btn" style="position: absolute; top: 15px; right: 15px; background: none; border: none; color: #C9A84C; font-size: 20px; cursor: pointer;">✕</button>
                <div style="width: 50px; height: 50px; background: #25D366; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: #fff;">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.832-1.438A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm5.472 12.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                </div>
                <h3 style="font-family: 'Cormorant Garamond', serif; color: #C9A84C; font-size: 1.8rem; margin-bottom: 10px; font-weight: 600;">Contactez-nous</h3>
                <p style="color: rgba(237, 229, 208, 0.7); font-size: 0.9rem; margin-bottom: 25px;">Sélectionnez la boutique la plus proche de chez vous :</p>
                
                <div style="display: flex; flex-direction: column; gap: 12px;">
                    <button data-wa="riviera" style="background: rgba(201, 168, 76, 0.05); border: 1px solid rgba(201, 168, 76, 0.2); color: #fff; padding: 16px; border-radius: 12px; cursor: pointer; transition: 0.3s; font-family: 'Montserrat', sans-serif; font-weight: 600; text-align: left; display: flex; align-items: center; justify-content: space-between;">
                        <span>🇨🇮 Riviera (Abidjan)</span>
                        <span style="color: #C9A84C;">→</span>
                    </button>
                    <button data-wa="yopougon" style="background: rgba(201, 168, 76, 0.05); border: 1px solid rgba(201, 168, 76, 0.2); color: #fff; padding: 16px; border-radius: 12px; cursor: pointer; transition: 0.3s; font-family: 'Montserrat', sans-serif; font-weight: 600; text-align: left; display: flex; align-items: center; justify-content: space-between;">
                        <span>🇨🇮 Yopougon (Abidjan)</span>
                        <span style="color: #C9A84C;">→</span>
                    </button>
                    <button data-wa="ouagadougou" style="background: rgba(201, 168, 76, 0.05); border: 1px solid rgba(201, 168, 76, 0.2); color: #fff; padding: 16px; border-radius: 12px; cursor: pointer; transition: 0.3s; font-family: 'Montserrat', sans-serif; font-weight: 600; text-align: left; display: flex; align-items: center; justify-content: space-between;">
                        <span>🇧🇫 Ouagadougou (Burkina)</span>
                        <span style="color: #C9A84C;">→</span>
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Events
        modal.querySelectorAll('button[data-wa]').forEach(btn => {
            btn.onclick = () => {
                const key = btn.dataset.wa;
                const num = WA_NUMBERS[key];
                window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(modal.dataset.message), '_blank');
                closeWaModal();
            };
            btn.onmouseenter = () => { btn.style.borderColor = '#C9A84C'; btn.style.background = 'rgba(201, 168, 76, 0.1)'; };
            btn.onmouseleave = () => { btn.style.borderColor = 'rgba(201, 168, 76, 0.2)'; btn.style.background = 'rgba(201, 168, 76, 0.05)'; };
        });

        document.getElementById('close-wa-modal-btn').onclick = closeWaModal;
        modal.onclick = (e) => { if (e.target === modal) closeWaModal(); };
    }

    function closeWaModal() {
        const m = document.getElementById('wa-boutique-modal');
        if (m) {
            m.style.opacity = '0';
            setTimeout(() => { m.style.display = 'none'; }, 300);
        }
    }

    modal.dataset.message = message || "Bonjour Twin's Hair !";
    modal.style.display = 'flex';
    requestAnimationFrame(() => { modal.style.opacity = '1'; });
}

/**
 * Intercepte tous les clics sur les liens WhatsApp pour afficher la modale
 */
document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && (link.href.includes('wa.me/2250777954472') || link.href.includes('wa.me/2250777764240') || link.href.includes('wa.me/22644246333'))) {
        // Extraire le message si présent
        let message = '';
        try {
            const url = new URL(link.href);
            message = url.searchParams.get('text') || '';
        } catch(err) {}
        
        e.preventDefault();
        openWhatsAppWithSelection(message);
    }
});

/**
 * Fonction openWhatsApp originale (patchée) pour compatibilité avec le reste du site
 */
window.openWhatsApp = openWhatsAppWithSelection;
