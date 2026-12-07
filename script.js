// Número do WhatsApp ainda a confirmar com a escola.
// Quando tiver, preencha no formato internacional, só dígitos (ex.: "5511900000000").
const WHATSAPP_NUMERO = "";
const WHATSAPP_MENSAGEM = "Olá! Vi o site da Banaba e quero agendar uma aula experimental grátis.";

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  if (WHATSAPP_NUMERO) {
    link.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
    link.target = "_blank";
    link.rel = "noopener";
  } else {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Prévia: o número do WhatsApp da escola ainda será confirmado.");
    });
  }
});

// Menu no celular
const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
menuBtn.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// Esconde o botão flutuante quando a seção da aula grátis está na tela
const floatCta = document.querySelector(".float-cta");
const trial = document.getElementById("experimental");
new IntersectionObserver(([entry]) => {
  floatCta.classList.toggle("hidden", entry.isIntersecting);
}).observe(trial);
