import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

export interface WhyChooseFeature {
  number: string;
  title: string;
  description: string;
  icon: string;
  highlight: string;
}

export interface TrustMetric {
  value: string;
  label: string;
}

const DEFAULT_FEATURES: WhyChooseFeature[] = [
  {
    number: '01',
    title: 'Reliable Technology',
    description:
      'Business-focused software and cloud platforms engineered with high availability, clean architecture, and long-term maintainability.',
    icon: 'verified_user',
    highlight: '99.9% Uptime Focus',
  },
  {
    number: '02',
    title: 'Scalable Solutions',
    description:
      'Modular full-stack applications and API integrations designed to grow seamlessly alongside your team and enterprise workloads.',
    icon: 'trending_up',
    highlight: 'Cloud-Ready Design',
  },
  {
    number: '03',
    title: 'Security by Design',
    description:
      'Role-based access controls, strict validation, and secure deployment practices integrated into every layer of your product.',
    icon: 'shield',
    highlight: 'Enterprise Protection',
  },
  {
    number: '04',
    title: 'Dedicated Support',
    description:
      'Transparent communication, rapid iteration cycles, and proactive post-launch engineering support tailored to your goals.',
    icon: 'support_agent',
    highlight: 'Client-First Delivery',
  },
  {
    number: '05',
    title: 'Cloud-Native Agility',
    description:
      'Automated CI/CD pipelines, containerized workloads, and resilient cloud infrastructure built for rapid releases.',
    icon: 'cloud_done',
    highlight: 'Modern DevOps',
  },
  {
    number: '06',
    title: 'Fast Execution',
    description:
      'Lean engineering sprints and reusable frameworks that bring your critical digital products to market faster.',
    icon: 'speed',
    highlight: 'Rapid Time-to-Value',
  },
];

const DEFAULT_METRICS: TrustMetric[] = [
  { value: '99.9%', label: 'System Reliability' },
  { value: '50+', label: 'Solutions Delivered' },
  { value: '24/7', label: 'Proactive Monitoring' },
  { value: '100%', label: 'Tailored Engineering' },
];

@Component({
  selector: 'app-why-choose-us',
  standalone: true,
  imports: [MatIcon, RouterLink],
  templateUrl: './why-choose-us.component.html',
  styleUrl: './why-choose-us.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhyChooseUsComponent {
  readonly eyebrow = input('Why Choose Us');
  readonly heading = input('Built for');
  readonly headingAccent = input('Scale, Speed & Trust');
  readonly subtitle = input(
    'We combine modern cloud engineering, thoughtful design, and dependable execution to turn complex ideas into lasting digital products.'
  );
  readonly features = input<WhyChooseFeature[]>(DEFAULT_FEATURES);
  readonly metrics = input<TrustMetric[]>(DEFAULT_METRICS);

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  readonly canPrev = signal(false);
  readonly canNext = signal(true);

  constructor() {
    afterNextRender(() => this.updateArrows());

    effect(() => {
      this.features();
      setTimeout(() => this.updateArrows());
    });
  }

  updateArrows(): void {
    const el = this.track()?.nativeElement;
    if (!el) return;
    this.canPrev.set(el.scrollLeft > 4);
    this.canNext.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  scroll(direction: 1 | -1): void {
    const el = this.track()?.nativeElement;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;

    const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  }
}
