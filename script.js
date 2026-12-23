// ============================================
// SD STUDIO — INTERAÇÕES DO SITE
// ============================================

// Configuração do WhatsApp comercial
// Formato: código do país + DDD + número
const WHATSAPP_NUMBER = "";

// Elementos principais
const languageToggle = document.getElementById("languageToggle");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const toast = document.getElementById("toast");

// Estado da aplicação
const selectedPackages = new Map();

let currentLanguage = "pt";
let toastTimer;

// Atualização automática do ano
document.getElementById("year").textContent = new Date().getFullYear();


// ============================================
// SISTEMA DE NOTIFICAÇÕES
// ============================================

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3200);
}


// ============================================
// SELEÇÃO DE PACOTES E SERVIÇOS
// ============================================

function updateSelectionLabels() {
    document.querySelectorAll(".selectable").forEach((card) => {
        const isSelected = selectedPackages.has(card.dataset.service);

        card.classList.toggle("selected", isSelected);
        card.setAttribute("aria-pressed", String(isSelected));

        const label = card.querySelector(".select-label");

        if (label) {
            label.textContent = isSelected
                ? (currentLanguage === "pt"
                    ? "✓ Selecionado — remover"
                    : "✓ Selected — remove")
                : (currentLanguage === "pt"
                    ? (
                        card.classList.contains("management-card")
                            ? "＋ Selecionar plano"
                            : "＋ Selecionar"
                    )
                    : "＋ Select");
        }
    });

    updateSelectionSummary();
}


function updateSelectionSummary() {
    const summary = document.getElementById("selectionSummary");
    const count = selectedPackages.size;

    const text = count === 0
        ? (currentLanguage === "pt"
            ? "Nenhum pacote selecionado"
            : "No packages selected")
        : (currentLanguage === "pt"
            ? `${count} opção(ões) selecionada(s)`
            : `${count} option(s) selected`);

    summary.querySelector("span").textContent = text;
}


// Eventos dos cartões selecionáveis
document.querySelectorAll(".selectable").forEach((card) => {
    card.setAttribute("aria-pressed", "false");

    card.addEventListener("click", () => {
        const key = card.dataset.service;

        if (selectedPackages.has(key)) {
            selectedPackages.delete(key);
        } else {
            selectedPackages.set(key, {
                service: key,
                price: card.dataset.price
            });
        }

        updateSelectionLabels();
    });
});


// ============================================
// SISTEMA DE IDIOMAS
// ============================================

function setLanguage(language) {
    currentLanguage = language;

    document.documentElement.lang =
        language === "pt" ? "pt-BR" : "en";

    document.querySelectorAll("[data-pt][data-en]").forEach((element) => {
        const value = element.dataset[language];

        if (value !== undefined) {
            element.innerHTML = value;
        }
    });

    document.querySelectorAll(
        "[data-placeholder-pt][data-placeholder-en]"
    ).forEach((element) => {
        element.placeholder =
            element.dataset[`placeholder${language.toUpperCase()}`];
    });

    languageToggle.textContent =
        language === "pt" ? "EN" : "PT";

    updateSelectionLabels();
}


// Alternância de idioma
languageToggle.addEventListener("click", () => {
    setLanguage(currentLanguage === "pt" ? "en" : "pt");
});


// ============================================
// MENU RESPONSIVO
// ============================================

menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
});


// Fechar menu após clicar em um link
mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        mainNav.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
    });
});


// ============================================
// INTEGRAÇÃO COM WHATSAPP
// ============================================

document.getElementById("whatsappButton").addEventListener("click", () => {
    if (!WHATSAPP_NUMBER) {
        showToast(
            currentLanguage === "pt"
                ? "O número comercial do WhatsApp ainda será configurado."
                : "The business WhatsApp number has not been configured yet."
        );

        return;
    }

    const message = currentLanguage === "pt"
        ? "Olá! Gostaria de conhecer os serviços da SD."
        : "Hello! I'd like to learn more about SD's services.";

    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer"
    );
});


// ============================================
// FORMULÁRIO DE CONTATO
// ============================================

document.getElementById("contactForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("clientName").value.trim();
    const company = document.getElementById("companyName").value.trim();
    const note = document.getElementById("message").value.trim();

    const services = [...selectedPackages.values()];

    const lines = [
        currentLanguage === "pt"
            ? `Olá, sou ${name}.`
            : `Hello, my name is ${name}.`,

        company
            ? `${currentLanguage === "pt" ? "Empresa" : "Business"}: ${company}`
            : "",

        services.length
            ? `${currentLanguage === "pt" ? "Serviços selecionados" : "Selected services"}:\n${services.map(item => `• ${item.service} — ${item.price}`).join("\n")}`
            : "",

        note
    ].filter(Boolean);

    const fullMessage = lines.join("\n\n");


    // Abrir WhatsApp se o número estiver configurado
    if (WHATSAPP_NUMBER) {
        window.open(
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(fullMessage)}`,
            "_blank",
            "noopener,noreferrer"
        );

        return;
    }


    // Caso contrário, copiar mensagem
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(fullMessage)
            .then(() => {
                showToast(
                    currentLanguage === "pt"
                        ? "Mensagem copiada! O WhatsApp será conectado futuramente."
                        : "Message copied! WhatsApp will be connected later."
                );
            })
            .catch(() => showToast(fullMessage));

    } else {
        showToast(
            currentLanguage === "pt"
                ? "O WhatsApp ainda não foi configurado. Copie os dados da mensagem."
                : "WhatsApp is not configured yet. Copy your message details."
        );

        console.log(fullMessage);
    }
});


// ============================================
// INICIALIZAÇÃO
// ============================================

updateSelectionLabels();

// ======================================
// SD STUDIO — SISTEMA DE ANIMAÇÕES
// ======================================

const animationStyle = document.createElement("style");

animationStyle.textContent = `
  .sd-reveal {
    opacity: 0;
    transform: translateY(35px);
    filter: blur(5px);
    transition:
      opacity .8s cubic-bezier(.2,.7,.2,1),
      transform .8s cubic-bezier(.2,.7,.2,1),
      filter .8s ease;
    will-change: transform, opacity;
  }

  .sd-reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }

  .sd-stagger > * {
    transition-delay: var(--sd-delay, 0ms);
  }

  .sd-hero-enter {
    animation: sdHeroEnter 1s cubic-bezier(.16,1,.3,1) both;
  }

  @keyframes sdHeroEnter {
    from {
      opacity: 0;
      transform: translateY(35px);
      filter: blur(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
      filter: blur(0);
    }
  }

  .service-card,
  .price-card,
  .management-card,
  .portfolio-folder {
    transition:
      transform .35s ease,
      border-color .35s ease,
      box-shadow .35s ease;
  }

  .service-card:hover,
  .price-card:hover,
  .management-card:hover {
    transform: translateY(-7px);
  }

  .button,
  .text-link,
  .underlined-link,
  .instagram-link {
    transition: transform .25s ease, opacity .25s ease;
  }

  .button:hover,
  .instagram-link:hover {
    transform: translateY(-3px);
  }

  @media (prefers-reduced-motion: reduce) {
    .sd-reveal,
    .sd-hero-enter {
      animation: none !important;
      transition: none !important;
      opacity: 1;
      transform: none;
      filter: none;
    }
  }
`;

document.head.appendChild(animationStyle);

// Entrada inicial do destaque
const heroElements = document.querySelectorAll(
  ".hero-copy, .hero-art, .hero-bottom"
);

heroElements.forEach((element, index) => {
  element.classList.add("sd-hero-enter");
  element.style.animationDelay = `${index * 180}ms`;
});

// Elementos que aparecem durante a rolagem
const revealElements = document.querySelectorAll(`
  .intro-grid,
  .section-heading,
  .service-card,
  .portfolio-folder,
  .pricing-block,
  .selection-summary,
  .why-grid,
  .contact-grid,
  .site-footer
`);

revealElements.forEach((element) => {
  element.classList.add("sd-reveal");
});

// Animação em sequência nos grupos
const staggerGroups = document.querySelectorAll(`
  .service-grid,
  .folder-grid,
  .price-grid,
  .management-grid,
  .why-list
`);

staggerGroups.forEach((group) => {
  group.classList.add("sd-stagger");

  [...group.children].forEach((child, index) => {
    child.style.setProperty(
      "--sd-delay",
      `${index * 110}ms`
    );
  });
});

// Observador de entrada na tela
if ("IntersectionObserver" in window) {
  const animationObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -45px 0px"
    }
  );

  revealElements.forEach((element) => {
    animationObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("is-visible");
  });
}


