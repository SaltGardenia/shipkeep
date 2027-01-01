import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { BRAND_NAMES, brandMark, type BrandName } from '../shell/brands';
import { Brand } from './brand';

@Component({ imports: [Brand], template: `<sk-brand [name]="name" class="text-mute" />` })
class Host {
  name: BrandName = 'docker';
}

const fills = (name: BrandName) => brandMark(name).shapes.map((shape) => shape.fill);

/** The contrast of a color against the app's black, as WCAG counts it. */
const contrast = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((one) => (one <= 0.04045 ? one / 12.92 : ((one + 0.055) / 1.055) ** 2.4));
  return (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) / 0.05;
};

describe('a brand mark', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const rendered = async (name: BrandName) => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.name = name;
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector('svg');
  };

  it('is drawn in the colors of its brand, whatever the color of the text around it', async () => {
    const docker = await rendered('docker');
    expect(docker?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(
      [...(docker?.querySelectorAll('path') ?? [])].map((one) => one.getAttribute('fill')),
    ).toEqual(['#2496ed']);

    const google = await rendered('google');
    expect(google?.getAttribute('viewBox')).toBe('0 0 128 128');
    expect(
      [...(google?.querySelectorAll('path') ?? [])].map((one) => one.getAttribute('fill')),
    ).toEqual(['#ea4335', '#fbbc05', '#4285f4', '#34a853']);
  });

  it('has the several colors of the brands that have several', () => {
    for (const name of ['gitlab', 'google', 'postgresql', 'hetzner'] as const)
      expect(new Set(fills(name)).size, name).toBeGreaterThan(1);
  });

  it('is white for the brands that write it in black, which the black app would hide', () => {
    for (const name of ['github', 'mariadb', 'nextdotjs', 'ollama'] as const)
      expect(fills(name), name).toEqual(['#ffffff']);
  });

  it.each(BRAND_NAMES)('has shapes, and can be seen on black: %s', (name) => {
    const { shapes } = brandMark(name);
    expect(shapes.length).toBeGreaterThan(0);
    for (const { d, fill } of shapes) {
      expect(d).toMatch(/^[Mm]/);
      expect(fill).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrast(fill)).toBeGreaterThan(1.5);
    }
  });
});
