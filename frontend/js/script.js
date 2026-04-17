import { getVisitas, getVisita, createVisita, updateVisita, deleteVisita } from './api/visitasAPI.js';
import { mostrarAlertaSeguro } from './ui/alertas.js';
import { abrirModalPorId, fecharModalPorId } from './ui/modais.js';

class ThemeManager {
    constructor() {
        this.theme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.theme);
        this.setupToggle();
        this.setupKeyboardShortcut();
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.updateIcon(theme);
        localStorage.setItem('theme', theme);
        this.theme = theme;
    }

    updateIcon(theme) {
        const icon = document.getElementById('themeIcon');
        if (icon) {
            if (theme === 'dark') {
                icon.className = 'bi bi-sun-fill';
                document.getElementById('themeToggle')?.setAttribute('aria-label', 'Alternar para tema claro');
            } else {
                icon.className = 'bi bi-moon-stars-fill';
                document.getElementById('themeToggle')?.setAttribute('aria-label', 'Alternar para tema escuro');
            }
        }
    }

    toggle() {
        const newTheme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
        this.announceThemeChange(newTheme);
    }

    setupToggle() {
        const toggle = document.getElementById('themeToggle');
        if (toggle) {
            toggle.addEventListener('click', () => this.toggle());
        }
    }

    setupKeyboardShortcut() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                this.toggle();
            }
        });
    }

    announceThemeChange(theme) {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = `Tema alterado para ${theme === 'dark' ? 'escuro' : 'claro'}`;
        document.body.appendChild(announcement);
        setTimeout(() => announcement.remove(), 1000);
    }
}

new ThemeManager();

if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    document.addEventListener('DOMContentLoaded', () => {
        carregarDashboard();
        setupKeyboardNavigation();
    });
}

async function carregarDashboard() {
    const anoSelecionado = document.getElementById('filtroAno')?.value || new Date().getFullYear();

    try {
        const visitas = await getVisitas();
        const stats = calcularEstatisticas(visitas, parseInt(anoSelecionado, 10));

        animateValue('totalVisitas', 0, stats.total, 1000);
        animateValue('visitasCampus1', 0, stats.campus1, 1000);
        animateValue('visitasCampus2', 0, stats.campus2, 1000);
        animateValue('visitasIndividuais', 0, stats.individuais, 1000);
        animateValue('visitasEscolas', 0, stats.escolas, 1000);
        animateValue('visitasMes', 0, stats.esteMes, 1000);

        criarGrafico(stats.porMes);
        carregarUltimasVisitas(visitas);
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        mostrarAlerta('erro', 'Nao foi possivel carregar os dados do dashboard.');
    }
}

function calcularEstatisticas(visitas, ano) {
    const visitasAno = visitas.filter((visita) => new Date(visita.data).getFullYear() === ano);

    const stats = {
        total: visitasAno.length,
        campus1: visitasAno.filter((visita) => visita.campus === '1').length,
        campus2: visitasAno.filter((visita) => visita.campus === '2').length,
        individuais: visitasAno.filter((visita) => visita.tipo_visita === 'individual').length,
        escolas: visitasAno.filter((visita) => visita.tipo_visita === 'escola').length,
        porMes: {},
        esteMes: 0
    };

    for (let i = 0; i < 12; i += 1) {
        stats.porMes[i] = 0;
    }

    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();

    visitasAno.forEach((visita) => {
        const data = new Date(visita.data);
        const mes = data.getMonth();
        stats.porMes[mes] += 1;

        if (mes === mesAtual && ano === anoAtual) {
            stats.esteMes += 1;
        }
    });

    return stats;
}

function animateValue(id, start, end, duration) {
    const element = document.getElementById(id);
    if (!element) return;

    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

function criarGrafico(dadosPorMes) {
    const ctx = document.getElementById('chartVisitas');
    if (!ctx) return;

    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const dados = Object.values(dadosPorMes);

    if (window.chartVisitas instanceof Chart) {
        window.chartVisitas.destroy();
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#e0e0e0' : '#212121';
    const gridColor = isDark ? '#424242' : '#e0e0e0';

    window.chartVisitas = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: meses,
            datasets: [{
                label: 'Visitas',
                data: dados,
                backgroundColor: 'rgba(66, 165, 245, 0.8)',
                borderColor: 'rgba(66, 165, 245, 1)',
                borderWidth: 2,
                borderRadius: 8,
                hoverBackgroundColor: 'rgba(66, 165, 245, 1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: isDark ? '#1e1e1e' : '#ffffff',
                    titleColor: textColor,
                    bodyColor: textColor,
                    borderColor: gridColor,
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label(context) {
                            return `Visitas: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        color: textColor
                    },
                    grid: {
                        color: gridColor
                    }
                },
                x: {
                    ticks: {
                        color: textColor
                    },
                    grid: {
                        color: gridColor
                    }
                }
            }
        }
    });
}

function carregarUltimasVisitas(visitas) {
    const tbody = document.getElementById('tabelaUltimasVisitas');
    if (!tbody) return;

    const ultimasVisitas = visitas
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .slice(0, 5);

    if (ultimasVisitas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Nenhuma visita agendada</td></tr>';
        return;
    }

    tbody.replaceChildren(...ultimasVisitas.map(criarLinhaTabelaResumo));
}

function aplicarFiltros() {
    carregarDashboard();
    announceToScreenReader('Filtros aplicados com sucesso');
}

async function baixarDashboard() {
    try {
        const anoSelecionado = document.getElementById('filtroAno')?.value || new Date().getFullYear();
        const visitas = await getVisitas();
        const stats = calcularEstatisticas(visitas, parseInt(anoSelecionado, 10));
        const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

        let csv = '';
        csv += 'Metrica,Valor\n';
        csv += `Total de Visitas,${stats.total}\n`;
        csv += `Campus 1,${stats.campus1}\n`;
        csv += `Campus 2,${stats.campus2}\n`;
        csv += `Individuais,${stats.individuais}\n`;
        csv += `Escolas,${stats.escolas}\n`;
        csv += `Visitas Este Mes,${stats.esteMes}\n`;
        csv += '\nMes,Quantidade\n';
        for (let i = 0; i < 12; i += 1) {
            csv += `${meses[i]},${stats.porMes[i] || 0}\n`;
        }

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `dashboard_${anoSelecionado}.csv`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);

        mostrarAlerta('sucesso', 'Download do dashboard iniciado.');
    } catch (error) {
        console.error('Erro ao gerar download do dashboard:', error);
        mostrarAlerta('erro', 'Nao foi possivel gerar o download do dashboard.');
    }
}

window.baixarDashboard = baixarDashboard;

if (window.location.pathname.includes('agendamento.html')) {
    document.addEventListener('DOMContentLoaded', () => {
        const form = document.getElementById('formAgendamento');
        form.addEventListener('submit', salvarAgendamento);

        const urlParams = new URLSearchParams(window.location.search);
        const visitaId = urlParams.get('id');
        if (visitaId) {
            carregarVisitaParaEdicao(visitaId);
        }

        const inputData = document.getElementById('data');
        const hoje = new Date().toISOString().split('T')[0];
        inputData.setAttribute('min', hoje);

        setupKeyboardNavigation();
    });
}

async function salvarAgendamento(event) {
    event.preventDefault();

    const form = event.target;
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        announceToScreenReader('Por favor, preencha todos os campos obrigatorios');
        return;
    }

    const visitaId = document.getElementById('visitaId').value;
    const dadosVisita = {
        visitante: document.getElementById('visitante').value,
        tipo_visita: document.getElementById('tipoVisita').value,
        campus: document.getElementById('campus').value,
        instrutor: document.getElementById('instrutor').value,
        data: document.getElementById('data').value,
        horario: document.getElementById('horario').value,
        status: document.getElementById('status').value,
        observacoes: document.getElementById('observacoes').value
    };

    try {
        if (visitaId) {
            await updateVisita(visitaId, dadosVisita);
            mostrarAlerta('sucesso', 'Agendamento atualizado com sucesso.');
        } else {
            await createVisita(dadosVisita);
            mostrarAlerta('sucesso', 'Agendamento criado com sucesso.');
        }

        setTimeout(() => {
            window.location.href = 'visualizar.html';
        }, 1500);
    } catch (error) {
        console.error('Erro ao salvar agendamento:', error);
        mostrarAlerta('erro', `Erro ao salvar agendamento: ${error.message}`);
    }
}

async function carregarVisitaParaEdicao(id) {
    try {
        const visita = await getVisita(id);
        document.getElementById('visitaId').value = visita.id;
        document.getElementById('visitante').value = visita.visitante;
        document.getElementById('tipoVisita').value = visita.tipo_visita || 'individual';
        document.getElementById('campus').value = visita.campus;
        document.getElementById('instrutor').value = visita.instrutor;
        document.getElementById('data').value = new Date(visita.data).toISOString().split('T')[0];
        document.getElementById('horario').value = visita.horario;
        document.getElementById('status').value = visita.status;
        document.getElementById('observacoes').value = visita.observacoes || '';
        document.querySelector('h1').textContent = 'Editar Visita';
        announceToScreenReader('Modo de edicao ativado');
    } catch (error) {
        console.error('Erro ao carregar visita para edicao:', error);
        mostrarAlerta('erro', 'Nao foi possivel carregar os dados da visita.');
    }
}

function limparFormulario() {
    document.getElementById('formAgendamento').reset();
    document.getElementById('visitaId').value = '';
    document.getElementById('formAgendamento').classList.remove('was-validated');
    announceToScreenReader('Formulario limpo');
}

function mostrarAlerta(tipo, mensagem) {
    const alertContainer = document.querySelector('.container');
    mostrarAlertaSeguro(alertContainer, tipo, mensagem);
}

if (window.location.pathname.includes('visualizar.html')) {
    document.addEventListener('DOMContentLoaded', () => {
        carregarAgendamentos();
        setupKeyboardNavigation();
        setupSearchDebounce();
    });
}

let visitaParaExcluir = null;
let todasAsVisitas = [];

async function carregarAgendamentos() {
    const tbody = document.getElementById('tabelaAgendamentos');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">Carregando...</td></tr>';

    try {
        const visitas = await getVisitas();
        todasAsVisitas = visitas.sort((a, b) => new Date(b.data) - new Date(a.data));
        renderizarTabela(todasAsVisitas);
    } catch (error) {
        console.error('Erro ao carregar agendamentos:', error);
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 8;
        cell.className = 'text-center text-danger';
        cell.textContent = `Erro ao carregar agendamentos: ${error.message}`;
        row.appendChild(cell);
        tbody.replaceChildren(row);
    }
}

function renderizarTabela(visitas) {
    const tbody = document.getElementById('tabelaAgendamentos');
    if (!tbody) return;

    document.getElementById('totalAgendamentos').textContent =
        `${visitas.length} ${visitas.length === 1 ? 'agendamento' : 'agendamentos'}`;

    if (visitas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">Nenhum agendamento encontrado</td></tr>';
        return;
    }

    tbody.replaceChildren(...visitas.map(criarLinhaTabelaCompleta));
}

function filtrarAgendamentos() {
    const filtros = {
        busca: document.getElementById('busca').value.toLowerCase(),
        campus: document.getElementById('filtroCampusVis').value,
        status: document.getElementById('filtroStatusVis').value,
        tipoVisita: document.getElementById('filtroTipoVisita').value
    };

    const visitasFiltradas = todasAsVisitas.filter((visita) => {
        const buscaMatch = !filtros.busca
            || visita.visitante.toLowerCase().includes(filtros.busca)
            || visita.instrutor.toLowerCase().includes(filtros.busca);

        const campusMatch = !filtros.campus || visita.campus === filtros.campus;
        const statusMatch = !filtros.status || visita.status === filtros.status;
        const tipoMatch = !filtros.tipoVisita || visita.tipo_visita === filtros.tipoVisita;

        return buscaMatch && campusMatch && statusMatch && tipoMatch;
    });

    renderizarTabela(visitasFiltradas);
    announceToScreenReader(`${visitasFiltradas.length} agendamentos encontrados`);
}

function setupSearchDebounce() {
    const searchInput = document.getElementById('busca');
    if (!searchInput) return;

    let debounceTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(filtrarAgendamentos, 300);
    });
}

async function visualizarDetalhes(id) {
    try {
        const visita = await getVisita(id);
        const conteudo = document.getElementById('conteudoDetalhes');
        conteudo.replaceChildren(criarConteudoDetalhes(visita));
        abrirModalPorId('modalDetalhes');
    } catch (error) {
        console.error('Erro ao buscar detalhes da visita:', error);
        mostrarAlerta('erro', 'Nao foi possivel carregar os detalhes da visita.');
    }
}

function editarVisita(id) {
    window.location.href = `agendamento.html?id=${id}`;
}

async function abrirModalExcluir(id) {
    try {
        const visita = await getVisita(id);
        visitaParaExcluir = id;
        document.getElementById('infoExclusao').textContent =
            `Visitante: ${visita.visitante} - Data: ${formatarData(visita.data)}`;
        abrirModalPorId('modalExcluir');
    } catch (error) {
        console.error('Erro ao obter dados para exclusao:', error);
        mostrarAlerta('erro', 'Nao foi possivel obter os dados para exclusao.');
    }
}

async function confirmarExclusao() {
    if (!visitaParaExcluir) {
        return;
    }

    try {
        await deleteVisita(visitaParaExcluir);
        visitaParaExcluir = null;
        fecharModalPorId('modalExcluir');
        carregarAgendamentos();
        announceToScreenReader('Agendamento excluido com sucesso');
        mostrarAlerta('sucesso', 'Agendamento excluido com sucesso.');
    } catch (error) {
        console.error('Erro ao excluir agendamento:', error);
        mostrarAlerta('erro', `Nao foi possivel excluir o agendamento: ${error.message}`);
    }
}

function formatarData(data) {
    if (!data) return 'N/A';
    const date = new Date(data);
    const timezoneOffset = date.getTimezoneOffset();
    date.setMinutes(date.getMinutes() + timezoneOffset);
    return date.toLocaleDateString('pt-BR');
}

function criarBadgeStatus(status) {
    const badge = document.createElement('span');
    badge.className = 'badge';

    if (status === 'agendado') {
        badge.classList.add('bg-primary');
        badge.textContent = 'Agendado';
        return badge;
    }

    if (status === 'concluido') {
        badge.classList.add('bg-success');
        badge.textContent = 'Concluido';
        return badge;
    }

    if (status === 'cancelado') {
        badge.classList.add('bg-danger');
        badge.textContent = 'Cancelado';
        return badge;
    }

    badge.classList.add('bg-secondary');
    badge.textContent = 'Desconhecido';
    return badge;
}

function criarBadgeTipoVisita(tipo) {
    const badge = document.createElement('span');
    badge.className = 'badge';

    if (tipo === 'individual') {
        badge.classList.add('bg-info');
        badge.appendChild(criarIcone('bi bi-person'));
        badge.appendChild(document.createTextNode(' Individual'));
        return badge;
    }

    if (tipo === 'escola') {
        badge.classList.add('bg-warning');
        badge.appendChild(criarIcone('bi bi-building'));
        badge.appendChild(document.createTextNode(' Escola'));
        return badge;
    }

    badge.classList.add('bg-secondary');
    badge.textContent = 'Nao especificado';
    return badge;
}

function criarIcone(className) {
    const icon = document.createElement('i');
    icon.className = className;
    icon.setAttribute('aria-hidden', 'true');
    return icon;
}

function criarCelulaTexto(valor) {
    const td = document.createElement('td');
    td.textContent = valor;
    return td;
}

function criarCelulaBadge(badge) {
    const td = document.createElement('td');
    td.appendChild(badge);
    return td;
}

function criarBotaoAcao({ className, title, ariaLabel, iconClass, onClick }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.title = title;
    button.setAttribute('aria-label', ariaLabel);
    button.addEventListener('click', onClick);
    button.appendChild(criarIcone(iconClass));
    return button;
}

function criarLinhaTabelaResumo(visita) {
    const tr = document.createElement('tr');
    tr.append(
        criarCelulaTexto(formatarData(visita.data)),
        criarCelulaTexto(visita.horario),
        criarCelulaTexto(visita.visitante),
        criarCelulaBadge(criarBadgeTipoVisita(visita.tipo_visita)),
        criarCelulaTexto(`Campus ${visita.campus}`),
        criarCelulaTexto(visita.instrutor),
        criarCelulaBadge(criarBadgeStatus(visita.status))
    );
    return tr;
}

function criarLinhaTabelaCompleta(visita) {
    const tr = criarLinhaTabelaResumo(visita);
    const actionCell = document.createElement('td');
    actionCell.className = 'text-center';

    const group = document.createElement('div');
    group.className = 'btn-group btn-group-sm';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Acoes do agendamento');

    group.append(
        criarBotaoAcao({
            className: 'btn btn-info',
            title: 'Ver detalhes',
            ariaLabel: `Ver detalhes do agendamento de ${visita.visitante}`,
            iconClass: 'bi bi-eye',
            onClick: () => visualizarDetalhes(visita.id)
        }),
        criarBotaoAcao({
            className: 'btn btn-warning',
            title: 'Editar',
            ariaLabel: `Editar agendamento de ${visita.visitante}`,
            iconClass: 'bi bi-pencil',
            onClick: () => editarVisita(visita.id)
        }),
        criarBotaoAcao({
            className: 'btn btn-danger',
            title: 'Excluir',
            ariaLabel: `Excluir agendamento de ${visita.visitante}`,
            iconClass: 'bi bi-trash',
            onClick: () => abrirModalExcluir(visita.id)
        })
    );

    actionCell.appendChild(group);
    tr.appendChild(actionCell);
    return tr;
}

function criarColunaDetalhe(rotulo, valor, colClass = 'col-md-6 mb-3') {
    const col = document.createElement('div');
    col.className = colClass;

    const strong = document.createElement('strong');
    strong.textContent = `${rotulo}:`;
    col.appendChild(strong);
    col.appendChild(document.createElement('br'));

    if (valor instanceof Node) {
        col.appendChild(valor);
    } else {
        col.appendChild(document.createTextNode(valor));
    }

    return col;
}

function criarConteudoDetalhes(visita) {
    const row = document.createElement('div');
    row.className = 'row';
    row.append(
        criarColunaDetalhe('Visitante', visita.visitante),
        criarColunaDetalhe('Tipo', criarBadgeTipoVisita(visita.tipo_visita)),
        criarColunaDetalhe('Campus', `Campus ${visita.campus}`),
        criarColunaDetalhe('Instrutor', visita.instrutor),
        criarColunaDetalhe('Status', criarBadgeStatus(visita.status)),
        criarColunaDetalhe('Data', formatarData(visita.data)),
        criarColunaDetalhe('Horario', visita.horario)
    );

    if (visita.observacoes) {
        row.appendChild(criarColunaDetalhe('Observacoes', visita.observacoes, 'col-md-12 mb-3'));
    }

    return row;
}

function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);
    setTimeout(() => announcement.remove(), 1000);
}

function setupKeyboardNavigation() {
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            const modals = document.querySelectorAll('.modal.show');
            modals.forEach((modal) => {
                const modalInstance = bootstrap.Modal.getInstance(modal);
                if (modalInstance) modalInstance.hide();
            });
        }
    });
}

window.aplicarFiltros = aplicarFiltros;
window.limparFormulario = limparFormulario;
window.filtrarAgendamentos = filtrarAgendamentos;
window.visualizarDetalhes = visualizarDetalhes;
window.editarVisita = editarVisita;
window.abrirModalExcluir = abrirModalExcluir;
window.confirmarExclusao = confirmarExclusao;

document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(async () => {
        if (window.chartVisitas && (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/'))) {
            try {
                const anoSelecionado = document.getElementById('filtroAno')?.value || new Date().getFullYear();
                const visitas = await getVisitas();
                const stats = calcularEstatisticas(visitas, parseInt(anoSelecionado, 10));
                criarGrafico(stats.porMes);
            } catch (error) {
                console.error('Erro ao recarregar grafico:', error);
            }
        }
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
});
