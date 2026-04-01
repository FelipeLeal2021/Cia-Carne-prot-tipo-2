const PARTIAL_FILES = {
  header: [
    "partials/header.html",
    "./partials/header.html"
  ],
  footer: [
    "partials/footer.html",
    "./partials/footer.html"
  ]
};

async function fetchPartialContent(possiblePaths) {
  const paths = Array.isArray(possiblePaths) ? possiblePaths : [possiblePaths];
  let lastError = null;

  for (const path of paths) {
    try {
      const response = await fetch(path, {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`Erro ao carregar ${path}: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Não foi possível carregar o partial.");
}

async function loadPartial(selector, possiblePaths) {
  const element = document.querySelector(selector);
  if (!element) return false;

  try {
    const html = await fetchPartialContent(possiblePaths);
    element.innerHTML = html;
    element.setAttribute("data-partial-loaded", "true");
    return true;
  } catch (error) {
    console.error(`Erro ao carregar partial em ${selector}:`, error);

    element.innerHTML = `
      <div style="padding:16px;border:1px dashed rgba(205,178,123,0.25);border-radius:16px;color:#cdb27b;background:rgba(255,255,255,0.03);font-family:Inter,Arial,sans-serif;">
        Não foi possível carregar este bloco automaticamente.
      </div>
    `;

    element.setAttribute("data-partial-loaded", "false");
    return false;
  }
}

async function loadSitePartials() {
  const [headerLoaded, footerLoaded] = await Promise.all([
    loadPartial("#site-header", PARTIAL_FILES.header),
    loadPartial("#site-footer", PARTIAL_FILES.footer)
  ]);

  document.dispatchEvent(
    new CustomEvent("partials:loaded", {
      detail: {
        headerLoaded,
        footerLoaded
      }
    })
  );
}

document.addEventListener("DOMContentLoaded", () => {
  loadSitePartials();
});