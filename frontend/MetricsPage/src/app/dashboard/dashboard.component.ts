import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';
import { TemperatureService } from '../services/temperature.service';
import { TemperatureMetric, CreateMetricDto } from '../models/temperature-metric.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  metrics: TemperatureMetric[] = [];
  chart: Chart | null = null;
  latestTemperature: number | null = null;
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  
  // Form
  newMetric: CreateMetricDto = {
    temperature: 20,
    location: 'default'
  };
  
  // Loading state
  loading = false;
  error: string | null = null;

  constructor(private temperatureService: TemperatureService) {}

  ngOnInit(): void {
    this.loadMetrics();
    this.loadLatestMetric();
    
    // Auto-refresh every 30 seconds
    setInterval(() => {
      this.loadMetrics();
      this.loadLatestMetric();
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  loadMetrics(): void {
    this.loading = true;
    this.error = null;
    
    this.temperatureService.getMetrics({ limit: 100, start: '-24h' })
      .subscribe({
        next: (data) => {
          this.metrics = data.sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
          this.updateChart();
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Error loading metrics: ' + (err.message || 'Unknown error');
          this.loading = false;
        }
      });
  }

  loadLatestMetric(): void {
    this.temperatureService.getLatestMetric()
      .subscribe({
        next: (data) => {
          if (data) {
            this.latestTemperature = data.temperature;
          }
        },
        error: (err) => {
          console.error('Error loading latest metric:', err);
        }
      });
  }

  submitMetric(): void {
    if (!this.newMetric.temperature) {
      alert('Temperature is required');
      return;
    }

    this.loading = true;
    this.temperatureService.createMetric(this.newMetric)
      .subscribe({
        next: (response) => {
          alert(response.message);
          this.newMetric = { temperature: 20, location: 'default' };
          this.loadMetrics();
          this.loadLatestMetric();
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Error creating metric: ' + (err.message || 'Unknown error');
          this.loading = false;
        }
      });
  }

  updateChart(): void {
    const canvas = document.getElementById('temperatureChart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Destroy previous chart if exists
    if (this.chart) {
      this.chart.destroy();
    }

    // Prepare data for chart (reverse to show chronological order)
    const chartData = [...this.metrics].reverse();
    const labels = chartData.map(m => 
      new Date(m.timestamp).toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      })
    );
    const temperatures = chartData.map(m => m.temperature);

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Temperature (°C)',
          data: temperatures,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          title: {
            display: true,
            text: 'Temperature Evolution (Last 24h)'
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            title: {
              display: true,
              text: 'Temperature (°C)'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Time'
            },
            ticks: {
              maxRotation: 45,
              minRotation: 45
            }
          }
        }
      }
    });
  }

  get paginatedMetrics(): TemperatureMetric[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.metrics.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.metrics.length / this.itemsPerPage);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString('es-ES');
  }
}
