import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { brandMark, type BrandName } from '../shell/brands';

/** A brand mark in the brand's own colors. Decorative: a name sits next to it. */
@Component({
  selector: 'sk-brand',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg aria-hidden="true" [attr.viewBox]="box()" class="block size-full">
    @for (shape of mark().shapes; track $index) {
      <path [attr.fill]="shape.fill" [attr.d]="shape.d" />
    }
  </svg>`,
  host: { class: 'inline-block shrink-0' },
})
export class Brand {
  readonly name = input.required<BrandName>();
  protected readonly mark = computed(() => brandMark(this.name()));
  protected readonly box = computed(() => {
    const side = String(this.mark().grid);
    return `0 0 ${side} ${side}`;
  });
}
