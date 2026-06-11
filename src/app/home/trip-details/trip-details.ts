import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AllTripsService } from '../../services/all-trips-service';
import { Trip } from '../../models/trip.model';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-trip-details',
  imports: [FormsModule],
  templateUrl: './trip-details.html',
  styleUrl: './trip-details.css',
})
export class TripDetails {

  private route = inject(ActivatedRoute);
  private tripsService = inject(AllTripsService);
  private http = inject(HttpClient);
  private router = inject(Router);

  trip = signal<Trip | null>(null);
  passengerCount = signal<number>(1);
  isRegistered = signal<boolean>(false);
  registeredCount = signal<number>(0);
  currentBookingId = signal<string | null>(null);

  tripId!: string;

  ngOnInit(): void {
    this.tripId = this.route.snapshot.paramMap.get('id') || '';

    if (this.tripId) {
      this.tripsService.getTripById(this.tripId).subscribe({
        next: (data) => this.trip.set(data),
        error: (err) => console.error('Error loading trip details', err)
      });

      this.checkCurrentBookings();
    }
  }

  checkCurrentBookings(): void {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    this.http.get<any[]>(`http://localhost:3000/bookings?tripId=${this.tripId}`).subscribe({
      next: (bookings) => {
        const total = bookings.reduce((sum, b) => sum + Number(b.people), 0);
        this.registeredCount.set(total);

        if (currentUser && currentUser.id) {
          const userBooking = bookings.find(b => Number(b.userId) === Number(currentUser.id));

          if (userBooking) {
            this.isRegistered.set(true);
            this.currentBookingId.set(userBooking.id);
          } else {
            this.isRegistered.set(false);
            this.currentBookingId.set(null);
          }
        }
      }
    });
  }

  registerToTrip(): void {
    if (this.isRegistered()) return;

    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    const newBooking = {
      tripId: Number(this.tripId),
      userId: Number(currentUser.id),
      people: this.passengerCount()
    };

    this.http.post('http://localhost:3000/bookings', newBooking).subscribe({
      next: () => {
        alert('Your trip registration has been successfully completed.');

        this.router.navigate(['/home/my-trips']);
      },
      error: (err) => alert('Registration failed.')
    });
  }

  cancelRegistration(): void {
    const bookingId = this.currentBookingId();

    if (bookingId) {
      this.http.delete(`http://localhost:3000/bookings/${bookingId}`).subscribe({
        next: () => {
          alert('Your trip registration has been successfully canceled.');

          this.router.navigate(['/home/my-trips']);
        },
        error: (err) => {
          console.error('Error canceling registration', err);
          alert('Unsubscription failed.');
        }
      });
    }
  }
}