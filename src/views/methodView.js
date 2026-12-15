// VIEW: static explanation of assumptions (honesty about methodology).
export function renderMethod(root) {
  root.innerHTML = `<h2>How the numbers work</h2>
    <p class="note">Levers are applied in order so nothing is double-counted: <b>1. Downgrade</b> to the cheapest model whose tier meets your need.
    <b>2. Routing</b> sends an assumed share of easy requests (0% / 30% / 40% by quality setting; none for agentic or code) to the cheapest small model.
    <b>3. Caching</b> applies only to traffic still on the kept model. <b>4. Batch</b> is 50% off the batchable share. <b>5. Meterline</b> is a flat 20% off the rest.</p>
    <p class="note"><b>Price caveat:</b> prices are list prices per 1M tokens and must be verified against official pages (see PRICING_SOURCES.md).
    Cache-write surcharges are ignored. Providers without cache discounts (Mistral, Groq) get zero caching savings.</p>`;
}
