import { createElement, useState } from 'react';

export function Button({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  return createElement('button', { onClick: () => setCount(count + 1) }, String(count));
}
