const API_BASE = 'https://portfolio-api-kg2u.onrender.com/api';
const API_CONTATO = `${API_BASE}/contato`;
const EMAIL_CONTATO = 'contatorubimze@gmail.com';
const TIMEOUT_MS = 90000; // O servidor gratuito pode levar cerca de 1 minuto para iniciar
const ESPERAS_REENVIO_MS = [3000, 6000];
const VALIDADE_ACORDADO_MS = 10 * 60 * 1000; // A hospedagem suspende a API após 15 min ociosa
const AVISO_ESPERA_MS = 6000;
const DURACAO_SUCESSO_MS = 8000;

// A resposta não importa: a chamada só faz a hospedagem ligar o servidor antes do envio
let ultimaChamadaServidor = -Infinity;
function acordarServidor() {
    if (performance.now() - ultimaChamadaServidor < VALIDADE_ACORDADO_MS) return;
    ultimaChamadaServidor = performance.now();
    fetch(`${API_BASE}/status`, { mode: 'no-cors', cache: 'no-store' }).catch(() => {
        ultimaChamadaServidor = -Infinity;
    });
}

function esperar(ms, signal) {
    return new Promise((resolve, reject) => {
        const id = setTimeout(resolve, ms);
        signal.addEventListener('abort', () => {
            clearTimeout(id);
            reject(signal.reason);
        }, { once: true });
    });
}

// Enquanto a API inicia, a hospedagem recusa a verificação de CORS que antecede o envio.
// O fetch falha sem que a mensagem tenha saído, então vale tentar de novo.
async function enviarComReenvio(opcoes) {
    for (const espera of ESPERAS_REENVIO_MS) {
        try {
            return await fetch(API_CONTATO, opcoes);
        } catch (error) {
            if (opcoes.signal.aborted || !navigator.onLine) throw error;
            await esperar(espera, opcoes.signal);
        }
    }
    return fetch(API_CONTATO, opcoes);
}

async function explicarErro(response) {
    if (response.status === 400) {
        const { campos = {} } = await response.json().catch(() => ({}));
        const [campo] = ['nome', 'email', 'celular', 'mensagem'].filter(nome => campos[nome]);
        if (campo) return { texto: campos[campo], campo };
    }
    if (response.status === 413) {
        return { texto: 'A mensagem ficou grande demais. Reduza o texto e envie de novo.', campo: 'mensagem' };
    }
    if (response.status === 429) {
        return { texto: `O limite de mensagens por hora foi atingido. Tente mais tarde ou escreva para ${EMAIL_CONTATO}.` };
    }
    return { texto: `A mensagem não foi enviada. Tente de novo ou escreva para ${EMAIL_CONTATO}.` };
}

const AVISOS_VAZIO = {
    nome: 'Preencha seu nome.',
    email: 'Preencha seu e-mail.',
    mensagem: 'Escreva sua mensagem.'
};

// "required" aceita campos só com espaços; aqui eles contam como vazios
function avisoDoCampo(campo) {
    if (campo.required && !campo.value.trim() && !campo.validity.badInput) return AVISOS_VAZIO[campo.name];
    if (!campo.validity.valid) return 'Digite um e-mail válido, como nome@exemplo.com.';
    return '';
}

function marcarCampo(campo, aviso) {
    const erro = document.getElementById(`${campo.id}-erro`);
    if (aviso) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
    erro.textContent = aviso;
    erro.hidden = !aviso;
}

const formContato = document.getElementById('form-contato');
const msgRetorno = document.getElementById('msg-retorno');

if (formContato && msgRetorno) {
    const btnEnviar = formContato.querySelector('button[type="submit"]');
    const textoOriginal = btnEnviar.textContent;
    const campos = [...formContato.querySelectorAll('input, textarea')];
    let limparMsgTimeout = null;

    // Os avisos da página substituem o balão do navegador, que mostra um campo por vez
    formContato.noValidate = true;
    formContato.addEventListener('input', ({ target }) => {
        if (target.hasAttribute('aria-invalid')) marcarCampo(target, avisoDoCampo(target));
    });

    const mostrarMensagem = (texto = '', tipo = '') => {
        clearTimeout(limparMsgTimeout);
        msgRetorno.className = tipo ? `msg-retorno msg-${tipo}` : 'msg-retorno';
        msgRetorno.textContent = texto;
    };

    // Acorda quando o visitante se aproxima do formulário e, se ele demorar, quando começa a preencher
    formContato.addEventListener('focusin', acordarServidor);
    if ('IntersectionObserver' in window) {
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return;
            acordarServidor();
            observador.disconnect();
        }, { rootMargin: '600px 0px' });
        observador.observe(formContato);
    }

    formContato.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (btnEnviar.disabled) return;

        const dados = new FormData(formContato);
        const payload = {};
        ['nome', 'email', 'celular', 'mensagem'].forEach(campo => {
            payload[campo] = String(dados.get(campo) || '').trim();
        });

        campos.forEach(campo => marcarCampo(campo, avisoDoCampo(campo)));
        const campoPendente = campos.find(campo => campo.hasAttribute('aria-invalid'));
        if (campoPendente) {
            mostrarMensagem();
            campoPendente.focus();
            return;
        }

        btnEnviar.disabled = true;
        btnEnviar.textContent = 'Enviando…';
        mostrarMensagem();

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
        const avisoId = setTimeout(() => {
            mostrarMensagem('O servidor está iniciando. O envio pode levar cerca de 1 minuto.', 'info');
        }, AVISO_ESPERA_MS);

        try {
            const response = await enviarComReenvio({
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            clearTimeout(avisoId);

            if (!response.ok) {
                const { texto, campo } = await explicarErro(response);
                if (campo) {
                    const campoRecusado = document.getElementById(campo);
                    mostrarMensagem();
                    marcarCampo(campoRecusado, texto);
                    campoRecusado.focus();
                } else {
                    mostrarMensagem(texto, 'erro');
                }
                return;
            }

            formContato.reset();
            mostrarMensagem('Mensagem enviada. Retorno em breve!', 'sucesso');
            limparMsgTimeout = setTimeout(mostrarMensagem, DURACAO_SUCESSO_MS);
        } catch (error) {
            clearTimeout(avisoId);
            mostrarMensagem(
                controller.signal.aborted
                    ? `O servidor demorou para responder. Envie de novo ou escreva para ${EMAIL_CONTATO}.`
                    : `Não foi possível conectar. Verifique sua internet ou escreva para ${EMAIL_CONTATO}.`,
                'erro'
            );
        } finally {
            clearTimeout(timeoutId);
            btnEnviar.disabled = false;
            btnEnviar.textContent = textoOriginal;
        }
    });
}
