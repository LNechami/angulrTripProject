import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BookingService } from '../../services/booking-service';
import { AllTripsService } from '../../services/all-trips-service';
import { AuthService } from '../../services/auth-service';
import { Trip } from '../../models/trip.model';
import { Booking } from '../../models/booking.model';

@Component({
  selector: 'app-my-trips',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './my-trips.html',
  styleUrl: './my-trips.css'
})
export class MyTrips implements OnInit {
  private bookingService = inject(BookingService);
  private tripsService = inject(AllTripsService);
  private authService = inject(AuthService);

  myTrips = signal<Trip[]>([]);

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (currentUser) {
      this.bookingService.getBookings().subscribe({
        next: (allBookings: Booking[]) => {
          const userBookings = allBookings.filter(b => Number(b.userId) === Number(currentUser.id));          
          const registeredTripIds = userBookings.map(b => b.tripId);

          this.tripsService.getTrips().subscribe({
            next: (allTrips: Trip[]) => {
              const filtered = allTrips.filter(trip => registeredTripIds.includes(Number(trip.id)));
              this.myTrips.set(filtered);
            }
          });
        },
        error: (err) => console.error('Error loading my trips:', err)
      });
    }
  }
}