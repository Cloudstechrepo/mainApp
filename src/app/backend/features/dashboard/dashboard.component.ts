import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  BarChartModule,
  Color,
  GaugeModule,
  LineChartModule,
  PieChartModule,
  ScaleType,
} from '@swimlane/ngx-charts';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';

interface KpiCard {
  label: string;
  value: string;
  delta: string;
  icon: string;
  tone: 'blue' | 'indigo' | 'green' | 'amber';
}

@Component({
  selector: 'app-dashboard',
  imports: [MatIconModule, BarChartModule, LineChartModule, GaugeModule, PieChartModule, PageHeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  breadcrumbs = ['Dashboard', 'Overview'];

  kpis: KpiCard[] = [
    { label: 'Total Users', value: '1,284', delta: '+12.5% vs last month', icon: 'group', tone: 'blue' },
    { label: 'Active Roles', value: '18', delta: '+2 added recently', icon: 'verified_user', tone: 'indigo' },
    { label: 'Published Posts', value: '342', delta: '+8.4% engagement', icon: 'article', tone: 'green' },
    { label: 'System Uptime', value: '99.8%', delta: 'Optimal performance', icon: 'speed', tone: 'amber' },
  ];

  chartScheme: Color = {
    name: 'adminBlue',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#147be6', '#38bdf8', '#6366f1', '#10b981', '#f59e0b'],
  };

  lineData = [
    {
      name: 'Active Users',
      series: [
        { name: 'Jan', value: 420 },
        { name: 'Feb', value: 510 },
        { name: 'Mar', value: 640 },
        { name: 'Apr', value: 590 },
        { name: 'May', value: 780 },
        { name: 'Jun', value: 920 },
        { name: 'Jul', value: 890 },
        { name: 'Aug', value: 1020 },
        { name: 'Sep', value: 1150 },
      ],
    },
    {
      name: 'Page Views',
      series: [
        { name: 'Jan', value: 680 },
        { name: 'Feb', value: 790 },
        { name: 'Mar', value: 910 },
        { name: 'Apr', value: 870 },
        { name: 'May', value: 1080 },
        { name: 'Jun', value: 1280 },
        { name: 'Jul', value: 1210 },
        { name: 'Aug', value: 1390 },
        { name: 'Sep', value: 1520 },
      ],
    },
  ];

  gaugeData = [
    { name: 'CPU Usage', value: 68 },
    { name: 'Memory', value: 74 },
    { name: 'Storage', value: 52 },
  ];

  pieData = [
    { name: 'Posts', value: 342 },
    { name: 'Pages', value: 118 },
    { name: 'Categories', value: 48 },
    { name: 'Tags', value: 94 },
    { name: 'Comments', value: 215 },
  ];

  barData = [
    { name: 'Jan', value: 145 },
    { name: 'Feb', value: 192 },
    { name: 'Mar', value: 238 },
    { name: 'Apr', value: 215 },
    { name: 'May', value: 284 },
    { name: 'Jun', value: 326 },
    { name: 'Jul', value: 298 },
    { name: 'Aug', value: 354 },
    { name: 'Sep', value: 389 },
  ];
}
