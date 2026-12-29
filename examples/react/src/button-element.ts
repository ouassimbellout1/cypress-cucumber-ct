import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Button } from './Button';

class ReactButtonElement extends HTMLElement {
  private root?: Root;

  connectedCallback(): void {
    this.root ??= createRoot(this);
    this.root.render(createElement(Button, { initial: 4 }));
  }

  disconnectedCallback(): void {
    this.root?.unmount();
    this.root = undefined;
  }
}

if (!customElements.get('button-component')) {
  customElements.define('button-component', ReactButtonElement);
}
