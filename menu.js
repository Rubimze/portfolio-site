// ==========================================
// SELEÇÃO DE ELEMENTOS DO DOM (Menu Mobile)
// ==========================================
const mrsMenu = document.getElementById('mrs-menu');
const menu = document.getElementById('menu-mobile');
const overlay = document.getElementById('overlay-menu');
const btnFechar = document.getElementById('mrs-fechar');
const linksMenu = menu.querySelectorAll('nav ul li a'); 

// 1. Abre o menu ao clicar no ícone de sanduíche
mrsMenu.addEventListener('click', () => {
    menu.classList.add('abrir-menu');
});

// 2. Fecha o menu ao clicar no "X"
btnFechar.addEventListener('click', () => {
    menu.classList.remove('abrir-menu');
});

// 3. Fecha o menu ao clicar na parte escura fora dele
overlay.addEventListener('click', () => {
    menu.classList.remove('abrir-menu');
});

// 4. Fecha o menu automaticamente quando um link é selecionado
linksMenu.forEach(link => {
    link.addEventListener('click', () => {
        menu.classList.remove('abrir-menu');
    });
});

// ==========================================
// LÓGICA DO MODO NOTURNO (Dark Mode)
// ==========================================
const btnTema = document.getElementById('mrs-tema');
const iconeTema = btnTema.querySelector('i');
const htmlTag = document.documentElement;

// Recupera a preferência do usuário salva no navegador
const temaSalvo = localStorage.getItem('tema');

// Se o modo escuro foi salvo anteriormente, aplica na inicialização
if (temaSalvo === 'dark') {
    htmlTag.setAttribute('data-theme', 'dark');
    iconeTema.classList.replace('bi-moon-fill', 'bi-sun-fill'); 
}

// Alternância entre os temas ao clicar no botão
btnTema.addEventListener('click', () => {
    const isDark = htmlTag.getAttribute('data-theme') === 'dark';
    const novoTema = isDark ? 'light' : 'dark';
    
    isDark ? htmlTag.removeAttribute('data-theme') : htmlTag.setAttribute('data-theme', 'dark');
    localStorage.setItem('tema', novoTema);
    iconeTema.classList.replace(isDark ? 'bi-sun-fill' : 'bi-moon-fill', isDark ? 'bi-moon-fill' : 'bi-sun-fill');
});

// ==========================================
// LÓGICA DO CABEÇALHO FIXO, NAVEGAÇÃO INSTANTÂNEA E ESTADO DINÂMICO DA LOGO
// ==========================================
const header = document.querySelector('header');
const headerLogo = document.getElementById('header-logo');
const headerCodeArg = document.getElementById('header-code-arg');
const prefereMovimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

// Mapeamento das seções para o argumento dinâmico de rubim.dev(...)
const secoesConfig = [
    { hash: '#topo', el: document.querySelector('.topo-do-site'), estado: 'inicio' },
    { hash: '#especialidades', el: document.getElementById('especialidades'), estado: 'skills' },
    { hash: '#experiencia', el: document.getElementById('experiencia'), estado: 'experiencia' },
    { hash: '#portfolio', el: document.getElementById('portfolio'), estado: 'projetos' },
    { hash: '#certificados', el: document.getElementById('certificados'), estado: 'certificados' },
    { hash: '#contato', el: document.getElementById('contato'), estado: 'contato' }
].filter(item => item.el !== null);

const mapaHashParaEstado = new Map(secoesConfig.map(item => [item.hash, item.estado]));

let secoesOffsets = [];
let estadoLogoAtual = 'inicio';
let typingInterval = null;
let highlightTimeout = null;
let navegacaoProgramaticaAtiva = false;
let scrollAnimId = null;

// Calcula offsets fora do evento de scroll para evitar forced reflows
function atualizarOffsetsSecoes() {
    secoesOffsets = secoesConfig.map(item => ({
        estado: item.estado,
        top: item.el.offsetTop
    }));
}

// Anima a troca do argumento estilo digitação em IDE + destaque luminoso
function animarTrocaEstadoLogo(novoEstado) {
    if (!headerCodeArg) return;

    if (typingInterval) {
        clearInterval(typingInterval);
        typingInterval = null;
    }
    if (highlightTimeout) {
        clearTimeout(highlightTimeout);
        highlightTimeout = null;
    }

    if (prefereMovimentoReduzido.matches) {
        headerCodeArg.textContent = novoEstado;
        headerCodeArg.classList.remove('is-updating');
        return;
    }

    headerCodeArg.classList.add('is-updating');
    let index = 1;
    headerCodeArg.textContent = novoEstado.slice(0, index);

    typingInterval = setInterval(() => {
        index++;
        headerCodeArg.textContent = novoEstado.slice(0, index);

        if (index >= novoEstado.length) {
            clearInterval(typingInterval);
            typingInterval = null;

            highlightTimeout = setTimeout(() => {
                headerCodeArg.classList.remove('is-updating');
                highlightTimeout = null;
            }, 550);
        }
    }, 28);
}

function definirEstadoLogo(novoEstado) {
    if (!novoEstado || novoEstado === estadoLogoAtual) return;
    estadoLogoAtual = novoEstado;
    if (headerLogo) {
        headerLogo.setAttribute('aria-label', `rubim.dev(${novoEstado}); - Voltar ao início`);
    }
    animarTrocaEstadoLogo(novoEstado);
}

function atualizarEstadoLogo(scrollAtual) {
    if (!headerCodeArg || secoesOffsets.length === 0 || navegacaoProgramaticaAtiva) return;

    let novoEstado = 'inicio';
    const fimDaPagina = (window.innerHeight + scrollAtual) >= (document.documentElement.scrollHeight - 40);

    if (fimDaPagina) {
        novoEstado = secoesOffsets[secoesOffsets.length - 1].estado;
    } else if (scrollAtual > 40) {
        const pontoLeitura = scrollAtual + Math.max(130, window.innerHeight * 0.35);
        for (let i = 0; i < secoesOffsets.length; i++) {
            if (secoesOffsets[i].top <= pontoLeitura) {
                novoEstado = secoesOffsets[i].estado;
            } else {
                break;
            }
        }
    }

    definirEstadoLogo(novoEstado);
}

// Cancelamento imediato caso o usuário assuma o controle manual durante o voo do scroll
function cancelarRolagemProgramatica() {
    if (scrollAnimId !== null) {
        cancelAnimationFrame(scrollAnimId);
        scrollAnimId = null;
    }
    navegacaoProgramaticaAtiva = false;
}

window.addEventListener('wheel', cancelarRolagemProgramatica, { passive: true });
window.addEventListener('touchstart', cancelarRolagemProgramatica, { passive: true });
window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        cancelarRolagemProgramatica();
    }
});

// Rolagem suave com curva Ease-Out Cubic (partida imediata no frame 1, zero congelamento)
function rolarSuavePara(targetY) {
    cancelarRolagemProgramatica();

    const startY = window.scrollY;
    const distancia = targetY - startY;

    if (Math.abs(distancia) < 2 || prefereMovimentoReduzido.matches) {
        window.scrollTo(0, targetY);
        atualizarEstadoLogo(targetY);
        return;
    }

    navegacaoProgramaticaAtiva = true;
    const duracao = Math.max(300, Math.min(580, Math.abs(distancia) * 0.32));
    const startTime = performance.now();

    function passoScroll(timestamp) {
        const decorrido = Math.max(0, timestamp - startTime);
        const progresso = Math.min(1, decorrido / duracao);
        // Ease-Out Cubic: velocidade máxima logo no clique e frenagem suave no destino
        const eased = 1 - Math.pow(1 - progresso, 3);

        window.scrollTo(0, startY + distancia * eased);

        if (progresso < 1) {
            scrollAnimId = requestAnimationFrame(passoScroll);
        } else {
            scrollAnimId = null;
            navegacaoProgramaticaAtiva = false;
            atualizarOffsetsSecoes();
        }
    }

    scrollAnimId = requestAnimationFrame(passoScroll);
}

// Intercepta links de navegação interna para resposta instantânea e sem conflito com carrosséis
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        if (e.defaultPrevented || link.classList.contains('portfolio-card')) return;

        const hash = link.getAttribute('href');
        if (!hash || hash === '#') return;

        const destino = hash === '#topo' ? document.body : document.querySelector(hash);
        if (!destino) return;

        e.preventDefault();

        const headerOffset = 100;
        const maxPageScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const rawTargetY = hash === '#topo'
            ? 0
            : window.scrollY + destino.getBoundingClientRect().top - headerOffset;
        const targetY = Math.max(0, Math.min(maxPageScroll, rawTargetY));

        // Atualiza imediatamente a logo para a seção clicada sem piscar seções intermediárias
        const estadoAlvo = mapaHashParaEstado.get(hash);
        if (estadoAlvo) {
            definirEstadoLogo(estadoAlvo);
        }

        if (history.pushState && window.location.hash !== hash) {
            history.pushState(null, '', hash);
        }

        rolarSuavePara(targetY);
    });
});

atualizarOffsetsSecoes();
window.addEventListener('load', () => {
    atualizarOffsetsSecoes();
    atualizarEstadoLogo(window.scrollY);

    // Pré-decodifica imagens lazy em segundo plano no tempo ocioso para evitar engasgos no primeiro scroll
    const preDecodificarImagens = () => {
        const imagensLazy = Array.from(document.querySelectorAll('img[loading="lazy"]'));
        imagensLazy.forEach((img, idx) => {
            setTimeout(() => {
                img.loading = 'eager';
                if (typeof img.decode === 'function') {
                    img.decode().catch(() => {});
                }
            }, idx * 120);
        });
    };

    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(preDecodificarImagens, { timeout: 2000 });
    } else {
        setTimeout(preDecodificarImagens, 1200);
    }
});

if ('ResizeObserver' in window) {
    new ResizeObserver(atualizarOffsetsSecoes).observe(document.body);
} else {
    window.addEventListener('resize', atualizarOffsetsSecoes);
}

// Escuta eventos de rolagem mantendo o cabeçalho sempre fixo e visível
let isScrolling = false;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            const scrollAtual = window.scrollY;

            if (scrollAtual > 50) {
                header.classList.add('header-com-sombra');
            } else {
                header.classList.remove('header-com-sombra');
            }

            atualizarEstadoLogo(scrollAtual);
            isScrolling = false;
        });
        isScrolling = true;
    }
}, { passive: true });

// ==========================================
// AUTO-SCROLL DOS CARROSSEIS (PORTFÓLIO E CERTIFICADOS)
// ==========================================
function initCarrossel(selectorContainer, selectorBarra) {
    const container = document.querySelector(selectorContainer);
    const scrollBar = document.getElementById(selectorBarra);
    const scrollContainer = scrollBar ? scrollBar.parentElement : null;

    if (!container) return;

    const maxScrollSpeed = 0.5;
    const resumeDelayMs = 600;
    const touchResumeDelayMs = 900;
    const accelDurationMs = 1500;

    let isScrollingRight = true;
    let isPaused = false;
    let isHoveringContainer = false;
    let isHoveringBar = false;
    let isDraggingContainer = false;
    let isDraggingBar = false;
    let currentScroll = 0;
    let maxScroll = 0;
    let resumeDelayTimeout = null;
    let accelStartTime = null;
    let lastFrameTime = null;

    let isVisibleInViewport = true;
    let isAutoScrollTick = false;
    let rafId = null;

    // Clamping estrito entre mínimo e máximo
    const clamp = (valor, min, max) => Math.max(min, Math.min(max, valor));

    // Curva Smoothstep (aceleração suave partindo do repouso até a velocidade máxima)
    const easeInOutSmooth = (t) => t * t * (3 - 2 * t);

    // Sincroniza a largura da barra sempre travada no intervalo [0%, 100%]
    function syncBarra(posicaoScroll = container.scrollLeft) {
        if (!scrollBar) return;
        if (maxScroll <= 0) {
            scrollBar.style.width = '0%';
            return;
        }
        const percentage = clamp((posicaoScroll / maxScroll) * 100, 0, 100);
        scrollBar.style.width = `${percentage}%`;
    }

    // Recalcula limites reais do trilho e ajusta visibilidade da barra
    function atualizarLimites() {
        maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
        currentScroll = clamp(container.scrollLeft, 0, maxScroll);

        if (scrollContainer) {
            scrollContainer.style.display = maxScroll <= 0 ? 'none' : 'block';
        }
        syncBarra(currentScroll);
    }

    // Congela imediatamente o movimento e zera a curva de aceleração
    const pausar = () => {
        if (resumeDelayTimeout) {
            clearTimeout(resumeDelayTimeout);
            resumeDelayTimeout = null;
        }
        isPaused = true;
        accelStartTime = null;
        lastFrameTime = null;
    };

    // Agenda a retomada com delay antes de iniciar a rampa de aceleração
    const agendarRetomada = (delay = resumeDelayMs) => {
        if (resumeDelayTimeout) {
            clearTimeout(resumeDelayTimeout);
            resumeDelayTimeout = null;
        }
        if (isDraggingBar || isDraggingContainer || isHoveringBar || isHoveringContainer) return;

        isPaused = true;
        accelStartTime = null;
        lastFrameTime = null;

        resumeDelayTimeout = setTimeout(() => {
            resumeDelayTimeout = null;
            if (isDraggingBar || isDraggingContainer || isHoveringBar || isHoveringContainer) return;
            atualizarLimites();
            accelStartTime = null;
            lastFrameTime = null;
            isPaused = false;
        }, delay);
    };

    container.addEventListener('mouseenter', () => {
        isHoveringContainer = true;
        pausar();
    });

    container.addEventListener('mouseleave', () => {
        isHoveringContainer = false;
        agendarRetomada(resumeDelayMs);
    });

    container.addEventListener('touchstart', pausar, { passive: true });
    container.addEventListener('touchend', () => {
        agendarRetomada(touchResumeDelayMs);
    }, { passive: true });

    // Acessibilidade (A11y): Pausa ao navegar com teclado (Tab)
    container.addEventListener('focusin', pausar);
    container.addEventListener('focusout', () => agendarRetomada(resumeDelayMs));

    // Drag-to-Scroll nos cards (Mouse)
    let startX = 0;
    let scrollLeftStart = 0;
    let dragged = false;

    container.addEventListener('mousedown', (e) => {
        pausar();
        atualizarLimites();
        isDraggingContainer = true;
        dragged = false;
        container.classList.add('is-dragging');
        startX = e.pageX - container.offsetLeft;
        scrollLeftStart = container.scrollLeft;
    });

    const encerrarDragContainer = () => {
        if (!isDraggingContainer) return;
        isDraggingContainer = false;
        container.classList.remove('is-dragging');
        currentScroll = clamp(container.scrollLeft, 0, maxScroll);
        if (!isHoveringContainer && !isHoveringBar) {
            agendarRetomada(resumeDelayMs);
        }
    };

    window.addEventListener('mouseup', encerrarDragContainer);

    container.addEventListener('mousemove', (e) => {
        if (!isDraggingContainer) return;
        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 1.5;
        if (Math.abs(walk) > 5) dragged = true;

        const targetScroll = clamp(scrollLeftStart - walk, 0, maxScroll);
        container.scrollLeft = targetScroll;
        currentScroll = targetScroll;

        if (targetScroll >= maxScroll - 1) isScrollingRight = false;
        else if (targetScroll <= 1) isScrollingRight = true;
    });

    // Prevenir clique acidental após arrasto e drag nativo da imagem
    container.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', (e) => {
            if (dragged) e.preventDefault();
        });
        link.addEventListener('dragstart', (e) => e.preventDefault());
    });

    // Permite o scroll manual (trackpad/touch) sincronizado e travado nos limites sem forced reflow por frame
    container.addEventListener('scroll', () => {
        if (isAutoScrollTick) {
            isAutoScrollTick = false;
            return;
        }

        const clampedScroll = clamp(container.scrollLeft, 0, maxScroll);

        if (isPaused || isDraggingContainer || isDraggingBar) {
            currentScroll = clampedScroll;
            if (clampedScroll >= maxScroll - 1) isScrollingRight = false;
            else if (clampedScroll <= 1) isScrollingRight = true;
            syncBarra(clampedScroll);

            // Se ainda houver inércia de touch/trackpad após soltar, aguarda parar antes de acelerar
            if (resumeDelayTimeout) {
                agendarRetomada(resumeDelayMs);
            }
        }
    }, { passive: true });

    // Barra de rolagem interativa (Pointer Events com trava rigorosa nos limites)
    if (scrollContainer) {
        const updateMouseX = (clientX) => {
            const rect = scrollContainer.getBoundingClientRect();
            if (rect.width <= 0) return 0;

            const clampedX = clamp(clientX - rect.left, 0, rect.width);
            // Contém o raio visual da lupa (13px com scaleX(1.3)) dentro das extremidades da barra
            const thumbMargin = Math.min(13, rect.width / 2);
            const visualThumbX = clamp(clampedX, thumbMargin, rect.width - thumbMargin);
            scrollContainer.style.setProperty('--mouse-x', `${visualThumbX}px`);

            return clampedX / rect.width;
        };

        const handleBarScroll = (clientX) => {
            maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
            const percentage = updateMouseX(clientX);
            const novoScroll = clamp(percentage * maxScroll, 0, maxScroll);

            container.scrollLeft = novoScroll;
            currentScroll = novoScroll;
            syncBarra(novoScroll);

            if (novoScroll >= maxScroll - 1) isScrollingRight = false;
            else if (novoScroll <= 1) isScrollingRight = true;
        };

        scrollContainer.addEventListener('mouseenter', () => {
            isHoveringBar = true;
            pausar();
        });

        scrollContainer.addEventListener('mouseleave', () => {
            isHoveringBar = false;
            if (!isDraggingBar) agendarRetomada(resumeDelayMs);
        });

        scrollContainer.addEventListener('pointermove', (e) => {
            if (isDraggingBar) {
                e.preventDefault();
                handleBarScroll(e.clientX);
            } else {
                updateMouseX(e.clientX);
            }
        });

        scrollContainer.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            e.preventDefault();
            isDraggingBar = true;
            pausar();
            scrollContainer.classList.add('is-scrubbing');

            if (scrollContainer.setPointerCapture) {
                try {
                    scrollContainer.setPointerCapture(e.pointerId);
                } catch (_) {
                    // Ignora caso o ponteiro já tenha sido liberado
                }
            }
            handleBarScroll(e.clientX);
        });

        const encerrarDragBarra = (e) => {
            if (!isDraggingBar) return;
            isDraggingBar = false;
            scrollContainer.classList.remove('is-scrubbing');

            if (e && e.pointerId !== undefined && scrollContainer.releasePointerCapture) {
                try {
                    if (scrollContainer.hasPointerCapture(e.pointerId)) {
                        scrollContainer.releasePointerCapture(e.pointerId);
                    }
                } catch (_) {
                    // Ignora caso a captura já tenha encerrado
                }
            }

            if (!isHoveringBar && !isHoveringContainer) agendarRetomada(resumeDelayMs);
        };

        scrollContainer.addEventListener('pointerup', encerrarDragBarra);
        scrollContainer.addEventListener('pointercancel', encerrarDragBarra);
        scrollContainer.addEventListener('lostpointercapture', encerrarDragBarra);
        window.addEventListener('blur', encerrarDragBarra);
    }

    // Mantém maxScroll sempre atualizado em mudanças de layout, fontes ou imagens
    atualizarLimites();
    window.addEventListener('load', atualizarLimites);

    if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(atualizarLimites);
        ro.observe(container);
        Array.from(container.children).forEach(card => ro.observe(card));
    } else {
        window.addEventListener('resize', atualizarLimites);
    }

    function autoScroll(timestamp) {
        if (!isVisibleInViewport) {
            rafId = null;
            return;
        }

        if (!navegacaoProgramaticaAtiva && maxScroll > 0 && !isPaused && !isDraggingContainer && !isDraggingBar) {
            if (accelStartTime === null) {
                accelStartTime = timestamp;
                lastFrameTime = timestamp;
            }

            const deltaMs = clamp(timestamp - (lastFrameTime || timestamp), 0, 50);
            lastFrameTime = timestamp;
            const dtFactor = deltaMs > 0 ? (deltaMs / 16.667) : 1;

            // Rampa de aceleração progressiva até atingir maxScrollSpeed
            const accelProgress = clamp((timestamp - accelStartTime) / accelDurationMs, 0, 1);
            const currentSpeed = maxScrollSpeed * easeInOutSmooth(accelProgress);
            const step = currentSpeed * dtFactor;

            if (isScrollingRight) {
                currentScroll += step;
                if (currentScroll >= maxScroll) {
                    currentScroll = maxScroll;
                    isScrollingRight = false;
                    accelStartTime = timestamp;
                }
            } else {
                currentScroll -= step;
                if (currentScroll <= 0) {
                    currentScroll = 0;
                    isScrollingRight = true;
                    accelStartTime = timestamp;
                }
            }

            isAutoScrollTick = true;
            container.scrollLeft = currentScroll;
            syncBarra(currentScroll);
        } else {
            lastFrameTime = timestamp;
        }

        rafId = requestAnimationFrame(autoScroll);
    }

    function iniciarLoopSeVisivel() {
        if (rafId === null && isVisibleInViewport) {
            accelStartTime = null;
            lastFrameTime = null;
            rafId = requestAnimationFrame(autoScroll);
        }
    }

    // Pausa completamente o loop de rAF quando o carrossel está fora da tela (zero custo de CPU/DOM)
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isVisibleInViewport = entry.isIntersecting;
                if (isVisibleInViewport) {
                    atualizarLimites();
                    iniciarLoopSeVisivel();
                } else if (rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            });
        }, { rootMargin: '150px 0px' });
        io.observe(container);
    }

    iniciarLoopSeVisivel();
}

// Inicializa os carrosseis
initCarrossel('.certificados .flex', 'scroll-bar');
initCarrossel('.portfolio .flex', 'scroll-bar-portfolio');
