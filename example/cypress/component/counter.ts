export class CounterComponent extends HTMLElement {
  private count = 0;

  connectedCallback() {
    this.innerHTML = `
      <p aria-live="polite">Count: <output>${this.count}</output></p>
      <button type="button">Increment</button>
    `;

    this.querySelector('button')?.addEventListener('click', () => {
      this.count += 1;
      const output = this.querySelector('output');
      if (output) output.textContent = String(this.count);
    });
  }
}
