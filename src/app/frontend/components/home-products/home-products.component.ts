import { afterNextRender, Component, computed, effect, ElementRef, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from './product.model';
import { MatIcon } from '@angular/material/icon';

const MOCK_PRODUCTS: Product[] = [
  {
    id: 1, name: 'HRMS Portal', description: 'Simplify employee management, attendance, payroll, and recruitment.',
    image: 'HRMS_Portal.jpg', icon: 'groups', link: '/serviceDetails/hrms'
  },
  {
    id: 2, name: 'CRM Portal', description: 'Manage customer relationships, sales pipelines, leads, and business growth.',
    image: 'CRM_Solution.jpg', icon: 'handshake', link: '/serviceDetails/crm'
  },
  {
    id: 3, name: 'ERP Portal', description: 'Connect inventory, finance, procurement, and business operations.',
    image: 'ERP_Solution.jpg', icon: 'layers', link: '/serviceDetails/erp'
  },
  {
    id: 4, name: 'Online Interview Portal', description: 'Streamline candidate selection, interview scheduling, and recruitment workflows.',
    image: 'Integrated_Business_Suite.jpg', icon: 'laptop_mac', link: '/serviceDetails/online-interview'
  },
  {
    id: 5, name: 'Business Intelligence', description: 'Turn business data into actionable insights with interactive dashboards and reports.',
    image: 'Modern_CRM.png', icon: 'bar_chart', link: '/serviceDetails/business-intelligence'
  },
  {
    id: 6, name: 'Custom Software', description: 'Tailored full-stack web, API, and cloud engineering built for your workflows.',
    image: 'ERP_Solutions.png', icon: 'code', link: '/serviceDetails/custom-software'
  },
];

@Component({
  selector: 'app-home-products',
  imports: [RouterLink, MatIcon],
  templateUrl: './home-products.component.html',
  styleUrl: './home-products.component.scss',
})
export class HomeProductsComponent {
  // ---- Dynamic inputs (all optional) ----
  readonly eyebrow = input('Our Services');
  readonly heading = input('Available');
  readonly headingAccent = input('Services');
  readonly subtitle = input('We deliver high-quality services designed for reliability and performance.');
  readonly buttonLabel = input('View Details');

  /** Pass products from a parent. If omitted, the dummy data below is used. */
  readonly products = input<Product[] | null>(null);

  // Used by the template; kept so the HTML works unchanged.
  // Switch these to real values when you connect an API again.
  readonly loading = signal(false);
  readonly error = signal(false);

  readonly items = computed(() => this.products() ?? MOCK_PRODUCTS);
    // ---- Slider ----
  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  readonly canPrev = signal(false);
  readonly canNext = signal(true);
  
  constructor() {
    afterNextRender(() => this.updateArrows());

    // Re-check arrows whenever the product list changes
    effect(() => {
      this.items();
      setTimeout(() => this.updateArrows());
    });
  }

  /** Enable/disable arrows depending on the scroll position */
  updateArrows(): void {
    const el = this.track()?.nativeElement;
    if (!el) return;
    this.canPrev.set(el.scrollLeft > 4);
    this.canNext.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  /** Scroll by exactly one card */
  scroll(direction: 1 | -1): void {
    const el = this.track()?.nativeElement;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;

    const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  }


}