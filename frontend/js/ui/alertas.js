export function mostrarAlertaSeguro(container, tipo, mensagem) {
    if (!container) return;

    const alertEl = document.createElement('div');
    alertEl.className = `alert alert-${tipo === 'sucesso' ? 'success' : 'danger'} alert-dismissible fade show`;
    alertEl.setAttribute('role', 'alert');
    alertEl.appendChild(document.createTextNode(mensagem));

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'btn-close';
    closeButton.setAttribute('data-bs-dismiss', 'alert');
    closeButton.setAttribute('aria-label', 'Close');
    alertEl.appendChild(closeButton);

    container.prepend(alertEl);

    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertEl);
        bsAlert.close();
    }, 5000);
}
