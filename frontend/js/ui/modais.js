export function abrirModalPorId(id) {
    const element = document.getElementById(id);
    if (!element) return null;

    const modal = new bootstrap.Modal(element);
    modal.show();
    return modal;
}

export function fecharModalPorId(id) {
    const element = document.getElementById(id);
    if (!element) return;

    const modal = bootstrap.Modal.getInstance(element);
    if (modal) {
        modal.hide();
    }
}
