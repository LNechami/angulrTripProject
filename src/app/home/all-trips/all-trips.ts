import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { AllTripsService } from '../../services/all-trips-service';
import { Trip } from '../../models/trip.model';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Admin } from '../admin/admin';

@Component({
  selector: 'app-all-trips',
  standalone: true,
  imports: [FormsModule, RouterModule, Admin],
  templateUrl: './all-trips.html',
  styleUrl: './all-trips.css',
})
export class AllTrips implements OnInit {

  private tripsService = inject(AllTripsService);
  allTrips = signal<Trip[]>([]);

  filterDestination = signal<string>('');
  filterDate = signal<string>('');
  filterPrice = signal<number | null>(null);
  sortBy = signal<string>('');

  loadTrips(): void {
    this.tripsService.getTrips().subscribe({
      next: (data) => this.allTrips.set(data),
      error: (err) => console.error('Error loading trips', err)
    });
  }

  filteredTrips = computed(() => {
    let result = [...this.allTrips()];

    // 1. סינון לפי יעד
    if (this.filterDestination()) {
      result = result.filter(trip =>
        trip.destination.toLowerCase().includes(this.filterDestination().toLowerCase())
      );
    }

    // 2. סינון לפי תאריך
    if (this.filterDate()) {
      result = result.filter(trip => trip.startDate === this.filterDate());
    }

    // 3. סינון לפי מחיר מקסימלי
    if (this.filterPrice() !== null) {
      result = result.filter(trip => trip.price <= (this.filterPrice() ?? Infinity));
    }

    // 4. מנגנון מיון
    if (this.sortBy() === 'priceAsc') {
      result.sort((a, b) => a.price - b.price);
    } else if (this.sortBy() === 'priceDesc') {
      result.sort((a, b) => b.price - a.price);
    } else if (this.sortBy() === 'date') {
      result.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    }
    //5. מיון לפי תאריך ומחיר 
    else if (this.sortBy() === 'dateAndPrice') {
      result.sort((a, b) => {
        const dateA = new Date(a.startDate).getTime();
        const dateB = new Date(b.startDate).getTime();

        if (dateA !== dateB) {
          return dateA - dateB;
        }
        return a.price - b.price;
      });
    }

    return result;
  });

  ngOnInit(): void {
    this.loadTrips();
  }

  onTripChanged(): void {
    this.loadTrips();
  }
}