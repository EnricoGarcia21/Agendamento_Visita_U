import { getVisitas, getVisita, createVisita, updateVisita, deleteVisita } from './api/visitasAPI.js';

// ============================================
// Dark Mode Manager
// ============================================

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

const themeManager = new ThemeManager();


// ============================================
// Funções para a página de Dashboard (index.html)
// ============================================
if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    document.addEventListener('DOMContentLoaded', function() {
        carregarDashboard();
        setupKeyboardNavigation();
    });
}

async function carregarDashboard() {
    const anoSelecionado = document.getElementById('filtroAno')?.value || new Date().getFullYear();
    
    try {
        const visitas = await getVisitas();
        const stats = calcularEstatisticas(visitas, parseInt(anoSelecionado));

        animateValue('totalVisitas', 0, stats.total, 1000);
        animateValue('visitasCampus1', 0, stats.campus1, 1000);
        animateValue('visitasCampus2', 0, stats.campus2, 1000);
        animateValue('visitasIndividuais', 0, stats.individuais, 1000);
        animateValue('visitasEscolas', 0, stats.escolas, 1000);
        animateValue('visitasMes', 0, stats.esteMes, 1000);

        criarGrafico(stats.porMes);
        carregarUltimasVisitas(visitas);

    } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
        mostrarAlerta('erro', 'Não foi possível carregar os dados do dashboard.');
    }
}

function calcularEstatisticas(visitas, ano) {
    const visitasAno = visitas.filter(v => {
        const anoVisita = new Date(v.data).getFullYear();
        return anoVisita === ano;
    });

    const stats = {
        total: visitasAno.length,
        campus1: visitasAno.filter(v => v.campus === '1').length,
        campus2: visitasAno.filter(v => v.campus === '2').length,
        individuais: visitasAno.filter(v => v.tipo_visita === 'individual').length,
        escolas: visitasAno.filter(v => v.tipo_visita === 'escola').length,
        porMes: {},
        esteMes: 0
    };

    for (let i = 0; i < 12; i++) {
        stats.porMes[i] = 0;
    }

    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();

    visitasAno.forEach(visita => {
        const data = new Date(visita.data);
        const mes = data.getMonth();
        stats.porMes[mes]++;

        if (mes === mesAtual && ano === anoAtual) {
            stats.esteMes++;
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
                        label: function(context) {
                            return 'Visitas: ' + context.parsed.y;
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

    tbody.innerHTML = ultimasVisitas.map(visita => `
        <tr>
            <td>${formatarData(visita.data)}</td>
            <td>${visita.horario}</td>
            <td>${visita.visitante}</td>
            <td>${getTipoVisitaBadge(visita.tipo_visita)}</td>
            <td>Campus ${visita.campus}</td>
            <td>${visita.instrutor}</td>
            <td>${getBadgeStatus(visita.status)}</td>
        </tr>
    `).join('');
}

function aplicarFiltros() {
    carregarDashboard();
    announceToScreenReader('Filtros aplicados com sucesso');
}

// Baixar dashboard como CSV com métricas e distribuição por mês
async function baixarDashboard() {
    try {
        const anoSelecionado = document.getElementById('filtroAno')?.value || new Date().getFullYear();
        const visitas = await getVisitas();
        const stats = calcularEstatisticas(visitas, parseInt(anoSelecionado));

        const meses = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

        let csv = '';
        csv += `Métrica,Valor\n`;
        csv += `Total de Visitas,${stats.total}\n`;
        csv += `Campus 1,${stats.campus1}\n`;
        csv += `Campus 2,${stats.campus2}\n`;
        csv += `Individuais,${stats.individuais}\n`;
        csv += `Escolas,${stats.escolas}\n`;
        csv += `Visitas Este Mês,${stats.esteMes}\n`;
        csv += `\nMês,Quantidade\n`;
        for (let i = 0; i < 12; i++) {
            csv += `${meses[i]},${stats.porMes[i] || 0}\n`;
        }

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard_${anoSelecionado}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        mostrarAlerta('sucesso', 'Download do dashboard iniciado.');
    } catch (error) {
        console.error('Erro ao gerar download do dashboard:', error);
        mostrarAlerta('erro', 'Não foi possível gerar o download do dashboard.');
    }
}

window.baixarDashboard = baixarDashboard;

// ============================================
// Funções para a página de Agendamento (agendamento.html)
// ============================================
if (window.location.pathname.includes('agendamento.html')) {
    document.addEventListener('DOMContentLoaded', function() {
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

async function salvarAgendamento(e) {
    e.preventDefault();

    const form = e.target;
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        announceToScreenReader('Por favor, preencha todos os campos obrigatórios');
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
            mostrarAlerta('sucesso', 'Agendamento atualizado com sucesso!');
        } else {
            await createVisita(dadosVisita);
            mostrarAlerta('sucesso', 'Agendamento criado com sucesso!');
        }

        setTimeout(() => {
            window.location.href = 'visualizar.html';
        }, 1500);
    } catch (error) {
        console.error("Erro ao salvar agendamento:", error);
        mostrarAlerta('erro', `Erro ao salvar agendamento: ${error.message}`);
    }
}

async function carregarVisitaParaEdicao(id) {
    try {
        const visita = await getVisita(id);
        if (!visita) {
            mostrarAlerta('erro', 'Visita não encontrada.');
            return;
        }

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
        announceToScreenReader('Modo de edição ativado');

    } catch (error) {
        console.error("Erro ao carregar visita para edição:", error);
        mostrarAlerta('erro', 'Não foi possível carregar os dados da visita.');
    }
}

function limparFormulario() {
    document.getElementById('formAgendamento').reset();
    document.getElementById('visitaId').value = '';
    document.getElementById('formAgendamento').classList.remove('was-validated');
    announceToScreenReader('Formulário limpo');
}

function mostrarAlerta(tipo, mensagem) {
    // This is a simplified alert. For a real app, use a more robust toast/notification system.
    const alertContainer = document.querySelector('.container');
    if (!alertContainer) return;

    const alertEl = document.createElement('div');
    alertEl.className = `alert alert-${tipo === 'sucesso' ? 'success' : 'danger'} alert-dismissible fade show`;
    alertEl.setAttribute('role', 'alert');
    alertEl.innerHTML = `
        ${mensagem}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    alertContainer.prepend(alertEl);

    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertEl);
        bsAlert.close();
    }, 5000);
}


// ============================================
// Funções para a página de Visualização (visualizar.html)
// ============================================
if (window.location.pathname.includes('visualizar.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        carregarAgendamentos();
        setupKeyboardNavigation();
        setupSearchDebounce();
    });
}

let visitaParaExcluir = null;
let todasAsVisitas = []; // Cache for filtering

async function carregarAgendamentos() {
    const tbody = document.getElementById('tabelaAgendamentos');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">Carregando...</td></tr>';

    try {
        const visitas = await getVisitas();
        todasAsVisitas = visitas.sort((a, b) => new Date(b.data) - new Date(a.data));
        renderizarTabela(todasAsVisitas);
    } catch (error) {
        console.error("Erro ao carregar agendamentos:", error);
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Erro ao carregar agendamentos: ${error.message}</td></tr>`;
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

    tbody.innerHTML = visitas.map(visita => `
        <tr>
            <td>${formatarData(visita.data)}</td>
            <td>${visita.horario}</td>
            <td>${visita.visitante}</td>
            <td>${getTipoVisitaBadge(visita.tipo_visita)}</td>
            <td>Campus ${visita.campus}</td>
            <td>${visita.instrutor}</td>
            <td>${getBadgeStatus(visita.status)}</td>
            <td class="text-center">
                <div class="btn-group btn-group-sm" role="group" aria-label="Ações do agendamento">
                    <button class="btn btn-info" onclick="visualizarDetalhes(${visita.id})" 
                        title="Ver detalhes" aria-label="Ver detalhes do agendamento de ${visita.visitante}">
                        <i class="bi bi-eye" aria-hidden="true"></i>
                    </button>
                    <button class="btn btn-warning" onclick="editarVisita(${visita.id})" 
                        title="Editar" aria-label="Editar agendamento de ${visita.visitante}">
                        <i class="bi bi-pencil" aria-hidden="true"></i>
                    </button>
                    <button class="btn btn-danger" onclick="abrirModalExcluir(${visita.id})" 
                        title="Excluir" aria-label="Excluir agendamento de ${visita.visitante}">
                        <i class="bi bi-trash" aria-hidden="true"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}


function filtrarAgendamentos() {
    const filtros = {
        busca: document.getElementById('busca').value.toLowerCase(),
        campus: document.getElementById('filtroCampusVis').value,
        status: document.getElementById('filtroStatusVis').value,
        tipoVisita: document.getElementById('filtroTipoVisita').value
    };

    const visitasFiltradas = todasAsVisitas.filter(visita => {
        const buscaMatch = !filtros.busca ||
            visita.visitante.toLowerCase().includes(filtros.busca) ||
            visita.instrutor.toLowerCase().includes(filtros.busca);
        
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
        if (!visita) return;

        const conteudo = document.getElementById('conteudoDetalhes');
        conteudo.innerHTML = `
            <div class="row">
                <div class="col-md-6 mb-3"><strong>Visitante:</strong><br>${visita.visitante}</div>
                <div class="col-md-6 mb-3"><strong>Tipo:</strong><br>${getTipoVisitaBadge(visita.tipo_visita)}</div>
                <div class="col-md-6 mb-3"><strong>Campus:</strong><br>Campus ${visita.campus}</div>
                <div class="col-md-6 mb-3"><strong>Instrutor:</strong><br>${visita.instrutor}</div>
                <div class="col-md-6 mb-3"><strong>Status:</strong><br>${getBadgeStatus(visita.status)}</div>
                <div class="col-md-6 mb-3"><strong>Data:</strong><br>${formatarData(visita.data)}</div>
                <div class="col-md-6 mb-3"><strong>Horário:</strong><br>${visita.horario}</div>
                ${visita.observacoes ? `<div class="col-md-12 mb-3"><strong>Observações:</strong><br>${visita.observacoes}</div>` : ''}
            </div>
        `;

        const modal = new bootstrap.Modal(document.getElementById('modalDetalhes'));
        modal.show();

    } catch (error) {
        console.error("Erro ao buscar detalhes da visita:", error);
        mostrarAlerta('erro', 'Não foi possível carregar os detalhes da visita.');
    }
}

function editarVisita(id) {
    window.location.href = `agendamento.html?id=${id}`;
}

async function abrirModalExcluir(id) {
    try {
        const visita = await getVisita(id);
        if (!visita) return;

        visitaParaExcluir = id;
        document.getElementById('infoExclusao').textContent = 
            `Visitante: ${visita.visitante} - Data: ${formatarData(visita.data)}`;

        const modal = new bootstrap.Modal(document.getElementById('modalExcluir'));
        modal.show();
    } catch (error) {
        console.error("Erro ao obter dados para exclusão:", error);
        mostrarAlerta('erro', 'Não foi possível obter os dados para exclusão.');
    }
}

async function confirmarExclusao() {
    if (visitaParaExcluir) {
        try {
            await deleteVisita(visitaParaExcluir);
            visitaParaExcluir = null;

            const modal = bootstrap.Modal.getInstance(document.getElementById('modalExcluir'));
            modal.hide();

            carregarAgendamentos(); // Recarrega a lista da API
            announceToScreenReader("Agendamento excluído com sucesso");
            mostrarAlerta('sucesso', 'Agendamento excluído com sucesso!');

        } catch (error) {
            console.error("Erro ao excluir agendamento:", error);
            mostrarAlerta('erro', `Não foi possível excluir o agendamento: ${error.message}`);
        }
    }
}

// ============================================
// Funções auxiliares
// ============================================
function formatarData(data) {
    if (!data) return 'N/A';
    const d = new Date(data);
    // Adiciona o timezone para corrigir problemas de data off-by-one
    const timezoneOffset = d.getTimezoneOffset();
    d.setMinutes(d.getMinutes() + timezoneOffset);
    return d.toLocaleDateString('pt-BR');
}

function getBadgeStatus(status) {
    const badges = {
        'agendado': '<span class="badge bg-primary">Agendado</span>',
        'concluido': '<span class="badge bg-success">Concluído</span>',
        'cancelado': '<span class="badge bg-danger">Cancelado</span>'
    };
    return badges[status] || '<span class="badge bg-secondary">Desconhecido</span>';
}

function getTipoVisitaBadge(tipo) {
    const badges = {
        'individual': '<span class="badge bg-info"><i class="bi bi-person"></i> Individual</span>',
        'escola': '<span class="badge bg-warning"><i class="bi bi-building"></i> Escola</span>'
    };
    return badges[tipo] || '<span class="badge bg-secondary">Não especificado</span>';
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
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal.show');
            modals.forEach(modal => {
                const modalInstance = bootstrap.Modal.getInstance(modal);
                if (modalInstance) modalInstance.hide();
            });
        }
    });
}

// Expor funções globalmente para uso nos HTML
window.aplicarFiltros = aplicarFiltros;
window.limparFormulario = limparFormulario;
window.filtrarAgendamentos = filtrarAgendamentos;
window.visualizarDetalhes = visualizarDetalhes;
window.editarVisita = editarVisita;
window.abrirModalExcluir = abrirModalExcluir; // Renomeado para evitar conflito
window.confirmarExclusao = confirmarExclusao;

// Atualizar gráfico quando o tema mudar
document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(async () => {
        if (window.chartVisitas && (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/'))) {
            try {
                const anoSelecionado = document.getElementById('filtroAno')?.value || new Date().getFullYear();
                const visitas = await getVisitas();
                const stats = calcularEstatisticas(visitas, parseInt(anoSelecionado));
                criarGrafico(stats.porMes);
            } catch (error) {
                console.error("Erro ao recarregar gráfico:", error);
            }
        }
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
});
