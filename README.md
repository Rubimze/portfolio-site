# Matheus Rubim - Portfólio Front-end

<div align="center">

![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript ES6+](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![API de contato em Java](https://img.shields.io/badge/API_Contato-Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)

**Site do meu portfólio como Desenvolvedor Backend Java, feito em HTML, CSS e JavaScript puros e integrado a uma API própria em Spring Boot.**

[Acessar o portfólio](https://rubimze.github.io/portfolio-site/) | [Código da API de contato](https://github.com/Rubimze/portfolio-api)

</div>

---

## 📌 Visão Geral

O site apresenta minha experiência, especialidades, projetos e certificados, e recebe mensagens por um formulário de contato.

- **Front-end nativo:** sem frameworks e sem etapa de build.
- **Backend próprio:** o formulário envia os dados para a [portfolio-api](https://github.com/Rubimze/portfolio-api), feita em Java 21 e Spring Boot.
- **Publicação contínua:** cada push na `main` atualiza o site no GitHub Pages.

---

## 🚀 Tecnologias

| Tecnologia | Uso no projeto |
| :--- | :--- |
| **HTML5** | Marcação semântica, atributos ARIA e metadados de SEO |
| **CSS3** | Variáveis de tema, Grid, Flexbox, `backdrop-filter` e animações |
| **JavaScript ES6+** | Tema, menu, navegação, carrosséis e envio do formulário |
| **Bootstrap Icons** | Ícones, via jsDelivr |
| **Google Fonts** | Poppins nos textos e JetBrains Mono nos trechos de código |

---

## 🛠️ Funcionalidades

### Tema claro e escuro
A escolha fica salva no `localStorage`. Um script no `<head>` aplica o tema antes da primeira pintura, para a página não piscar em branco.

### Logo que acompanha a navegação
O argumento de `rubim.dev(inicio);` é apagado e digitado de novo conforme a seção visível, com um cursor piscando como o de um terminal.

### Carrosséis de projetos e certificados
- Rolagem automática, que inverte a direção nas extremidades.
- Pausa ao passar o mouse, tocar na tela ou navegar pelo teclado.
- Arraste com o mouse sem abrir links por engano, além de uma barra de rolagem interativa.
- Em telas largas, os projetos aparecem lado a lado, sem carrossel.

### Formulário de contato
- O botão fica bloqueado durante o envio, para evitar mensagens repetidas.
- O servidor é acordado quando o visitante se aproxima do formulário, e o envio é repetido se ele ainda estiver iniciando.
- Depois de 6 segundos, um aviso explica que o servidor está iniciando.
- O envio é cancelado após 90 segundos com `AbortController`.
- Em caso de erro, os campos são preservados e o e-mail de contato aparece como alternativa.

### Acessibilidade e desempenho
- Link para pular ao conteúdo, foco visível e menu mobile que fecha com `Esc`.
- Animações reduzidas para quem ativa `prefers-reduced-motion`.
- Imagens de projetos e certificados com `loading="lazy"`; os certificados usam miniaturas otimizadas.
- Scripts com `defer`, para não bloquear a leitura do HTML.

---

## 🔌 Integração com a API de Contato

```mermaid
sequenceDiagram
    autonumber
    actor Visitante
    participant Site as Site (GitHub Pages)
    participant API as API Java (Render)
    participant SMTP as Brevo (SMTP)
    actor Matheus

    Visitante->>Site: Preenche e envia o formulário
    Site->>API: POST /api/contato (JSON)
    API->>API: Confere origem, tamanho, campos e limite de envios
    API->>SMTP: Envia o e-mail
    SMTP-->>Matheus: Entrega a mensagem
    API-->>Site: 200 OK
    Site-->>Visitante: Confirma o envio
```

**Endpoint:** `POST https://portfolio-api-kg2u.onrender.com/api/contato`

```json
{
  "nome": "João da Silva",
  "email": "joao.silva@exemplo.com",
  "celular": "(31) 99999-9999",
  "mensagem": "Olá, Matheus! Gostaria de conversar sobre uma vaga."
}
```

| Resposta | O que o visitante vê |
| :--- | :--- |
| `200` | Confirmação do envio; o formulário é limpo |
| `400` | O que corrigir, com o cursor no campo indicado |
| `413` | Pedido para reduzir a mensagem |
| `429` | Aviso de limite atingido, com o e-mail de contato |
| Outros erros | Aviso de que a mensagem não foi enviada, com o e-mail de contato |
| Sem resposta em 90 segundos | Orientação para enviar de novo ou escrever por e-mail |
| Falha de conexão | Orientação para verificar a internet ou escrever por e-mail |

As validações, os limites e os códigos de erro estão descritos no [README da API](https://github.com/Rubimze/portfolio-api#readme).

---

## 💼 Projetos em Destaque

| Projeto | Descrição | Tecnologias |
| :--- | :--- | :--- |
| **[Gerador de QR Code](https://qrcode-front-rust.vercel.app/)** ([código](https://github.com/Rubimze/qr-code-generator)) | Gera QR Codes e armazena as imagens no Amazon S3 | Java 21, Spring Boot, AWS S3, Docker |
| **[Cadastro Clientes API](https://github.com/Rubimze/projeto-cadastro-clientes)** | CRUD de clientes, com endereço consultado no ViaCEP | Java 25, Spring Boot, JPA/Hibernate, OpenFeign, H2, Swagger |
| **[DSList](https://github.com/Rubimze/projeto-java-spring)** | API de listas de jogos com reordenação | Java 21, Spring Boot, JPA/Hibernate, Maven |

---

## 📂 Estrutura de Arquivos

```text
portfolio-site/
├── index.html          # Conteúdo, marcação e SEO
├── style.css           # Temas, layout e responsividade
├── menu.js             # Tema, menu, navegação, logo e carrosséis
├── contato.js          # Envio do formulário
├── favicon.svg
├── docs/               # Currículo em PDF
└── images/
    ├── thumbs/         # Miniaturas exibidas nos cards
    └── certificados/   # Certificados em PDF
```

---

## ▶️ Como Executar

Basta servir a pasta com qualquer servidor estático. Com Python 3:

```bash
git clone https://github.com/Rubimze/portfolio-site.git
cd portfolio-site
python3 -m http.server 8080
```

Depois, abra `http://localhost:8080`.

> A API aceita chamadas somente do site publicado. Para testar o formulário localmente, execute também a [portfolio-api](https://github.com/Rubimze/portfolio-api#readme) com `CORS_ALLOWED_ORIGINS=http://localhost:8080` e altere a constante `API_CONTATO` em `contato.js`.

---

## 🎓 Experiência e Formação

**Experiência**
- **Analista Google Workspace**, RW3 Tecnologia (TJMG): abr. 2026 até o momento
- **Analista Técnico N2**, Bagy-Tray (LWSA): nov. 2021 a abr. 2026
- **Auxiliar de TI**, CNH Industrial Brasil: ago. 2019 a jul. 2021

**Formação**
- **Pós-graduação em Tecnologia Java**, UTFPR (em andamento)
- **Graduação em Análise e Desenvolvimento de Sistemas**, Centro Universitário Una (2.030 horas)

**Cursos**
- **Networking Essentials**, Cisco Networking Academy (70 horas)
- **Java Completo e POO**, Udemy (54 horas)
- **Bootcamp Backend Java & AWS**, DIO / CI&T (72 horas)
- **Programação Web I e II**, PRODABEL (46 horas)
- **Imersão GoogleDay**, EJEF / TJMG (13 horas)

---

## 👤 Autor

**Matheus Rubim de Sousa**, Desenvolvedor Backend Java em Belo Horizonte, MG

- **LinkedIn:** [linkedin.com/in/matheusrubim](https://www.linkedin.com/in/matheusrubim/)
- **GitHub:** [@Rubimze](https://github.com/Rubimze)
- **E-mail:** [contatorubimze@gmail.com](mailto:contatorubimze@gmail.com)
