export interface CounterOptions {
  initial?: number;
}

export interface MountedCounter {
  element: HTMLButtonElement;
  dispose(): void;
}

export type CounterComponent = (document: Document, options?: CounterOptions) => MountedCounter;

export const createCounter: CounterComponent = (document, { initial = 0 } = {}) => {
  const element = document.createElement('button');
  element.type = 'button';
  let count = initial;
  element.textContent = String(count);
  const increment = () => { element.textContent = String(++count); };
  element.addEventListener('click', increment);
  return {
    element,
    dispose() { element.removeEventListener('click', increment); },
  };
};
