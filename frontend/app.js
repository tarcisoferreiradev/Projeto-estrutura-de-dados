/**
 * Logix Engine - Front-end Controller
 * Gerencia a comunicação com o motor C++ e o estado da interface.
 */

const DOM = {
    form: document.getElementById('routing-form'),
    inputOrigem: document.getElementById('origem'),
    inputDestino: document.getElementById('destino'),
    modal: document.getElementById('result-area'),
    btnClose: document.getElementById('close-modal'),
    labelResult: document.getElementById('route-result')
};

/**
 * Normaliza o texto: Capitaliza a primeira letra e minúsculas nas restantes.
 * Ex: 'recife' -> 'Recife'
 */
const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Gerencia o estado de exibição do modal.
 */
const closeModal = () => {
    DOM.modal.style.display = 'none';
};

const openModal = (distancia) => {
    DOM.labelResult.textContent = distancia;
    DOM.modal.style.display = 'flex';
};

// Listeners de Eventos
DOM.btnClose.addEventListener('click', closeModal);

// Fecha o modal ao clicar no overlay (fundo)
DOM.modal.addEventListener('click', (e) => {
    if (e.target === DOM.modal) closeModal();
});

// Atalho para fechar com tecla ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Lógica de submissão do formulário
DOM.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Normalização dos dados antes do envio
    const payload = {
        origem: capitalize(DOM.inputOrigem.value.trim()),
        destino: capitalize(DOM.inputDestino.value.trim())
    };

    try {
        const response = await fetch('http://localhost:3000/api/dijkstra', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        
        if (!response.ok) {
            openModal("Rota inexistente");
        } else {
            openModal(data.distancia);
        }
    } catch (err) {
        console.error("Erro na comunicação:", err);
        openModal("Erro de conexão");
    }
});