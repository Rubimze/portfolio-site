const API_CONTATO = 'https://portfolio-api-kg2u.onrender.com/api/contato';
const EMAIL_CONTATO = 'contatorubimze@gmail.com';
const TIMEOUT_MS = 60000; // O servidor gratuito pode levar quase 1 minuto para iniciar
const AVISO_ESPERA_MS = 6000;
const DURACAO_SUCESSO_MS = 8000;

const formContato = document.getElementById('form-contato');
const msgRetorno = document.getElementById('msg-retorno');

if (formContato && msgRetorno) {
    const btnEnviar = formContato.querySelector('button[type="submit"]');
    const textoOriginal = btnEnviar.textContent;
    let limparMsgTimeout = null;

    const mostrarMensagem = (texto = '', tipo = '') => {
        clearTimeout(limparMsgTimeout);
        msgRetorno.className = tipo ? `msg-retorno msg-${tipo}` : 'msg-retorno';
        msgRetorno.textContent = texto;
    };

    formContato.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (btnEnviar.disabled) return;

        const dados = new FormData(formContato);
        const payload = {};
        ['nome', 'email', 'celular', 'mensagem'].forEach(campo => {
            payload[campo] = String(dados.get(campo) || '').trim();
        });

        // "required" aceita campos só com espaços; aqui eles são barrados
        const campoVazio = ['nome', 'mensagem'].find(campo => !payload[campo]);
        if (campoVazio) {
            mostrarMensagem('Preencha seu nome e a mensagem antes de enviar.', 'erro');
            document.getElementById(campoVazio).focus();
            return;
        }

        btnEnviar.disabled = true;
        btnEnviar.textContent = 'Enviando…';
        mostrarMensagem();

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
        const avisoId = setTimeout(() => {
            mostrarMensagem('O servidor está iniciando. O envio pode levar até 1 minuto.', 'info');
        }, AVISO_ESPERA_MS);

        try {
            const response = await fetch(API_CONTATO, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            clearTimeout(avisoId);

            if (!response.ok) {
                mostrarMensagem(`A mensagem não foi enviada. Tente de novo ou escreva para ${EMAIL_CONTATO}.`, 'erro');
                return;
            }

            formContato.reset();
            mostrarMensagem('Mensagem enviada. Retorno em breve!', 'sucesso');
            limparMsgTimeout = setTimeout(mostrarMensagem, DURACAO_SUCESSO_MS);
        } catch (error) {
            clearTimeout(avisoId);
            mostrarMensagem(
                error.name === 'AbortError'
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
