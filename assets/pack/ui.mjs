// Only authored labels enter these templates. User input is rendered with textContent.
export function panel(title, controls, cta, guide) {
  return `<h1>${title}</h1>${controls}<section id="result" hidden>
    <p id="answer" role="status"></p><button id="cta" type="button" class="primary">${cta}</button>
    <p id="guide" tabindex="-1" hidden>${guide}</p></section>`
}
export const button = (id, label) => `<button type="button" id="${id}">${label}</button>`
export const select = (id, label, options) => `<label for="${id}">${label}</label>
  <select id="${id}">${options.map(([value, name]) => `<option value="${value}">${name}</option>`).join('')}</select>`
export const checks = (labels) =>
  labels
    .map((label, i) => `<label class="choice"><input type="checkbox" id="item${i}"> ${label}</label>`)
    .join('')
