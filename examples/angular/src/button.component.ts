import { Component, InjectionToken, computed, inject, input, signal } from '@angular/core';

export const INCREMENT = new InjectionToken<number>('button increment', { factory: () => 1 });

@Component({
  selector: 'button-component',
  standalone: true,
  template: '<button type="button" (click)="increment()">{{ count() }}</button>',
})
export class ButtonComponent {
  readonly initial = input(4);
  private readonly incrementBy = inject(INCREMENT);
  private readonly clicks = signal(0);
  readonly count = computed(() => this.initial() + this.clicks());

  increment(): void {
    this.clicks.update(value => value + this.incrementBy);
  }
}
