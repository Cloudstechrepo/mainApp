import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { AboutSectionComponent } from './about-section/about-section.component';
import { HeroSectionComponent } from './hero-section/hero-section.component';
import { WhyChooseUsComponent } from './why-choose-us/why-choose-us.component';

@Component({
  selector: 'app-home',
  imports: [
    PageHeaderComponent,
    HeroSectionComponent,
    AboutSectionComponent,
    WhyChooseUsComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  breadcrumbs = ['Dashboard', 'Website Pages', 'Home'];
}
