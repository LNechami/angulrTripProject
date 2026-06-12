import { Component, Input, Output, EventEmitter, inject, OnInit, signal } from '@angular/core';
import { BookingService } from '../../services/booking-service';
import { AllTripsService } from '../../services/all-trips-service';
import { AuthService } from '../../services/auth-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {

  @Input({ required: true }) trip!: any; 
  @Output() tripChanged = new EventEmitter<void>(); 

  showEditForm = false;
  editedTrip: any = null;
  isAdmin = signal<boolean>(false);

  private authService = inject(AuthService);

  constructor(
    private tripService: AllTripsService, 
    private bookingService: BookingService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    this.isAdmin.set(!!currentUser?.isAdmin);
  }

  onDelete(): void {
    this.bookingService.hasBookingsForTrip(this.trip.id).subscribe((isBlocked) => {
      if (isBlocked) {
        alert('לא ניתן למחוק טיול זה כיוון שיש לו כבר נרשמים!');
        return;
      }

      const confirmDelete = confirm('האם אתה בטוח שברצונך למחוק טיול זה?');
      if (confirmDelete) {
        this.tripService.deleteTrip(this.trip.id).subscribe(() => {
          this.tripChanged.emit(); // איתות לאב לרענן את רשימת הטיולים
        });
      }
    });
  }

  onEdit(): void {
    this.bookingService.hasBookingsForTrip(this.trip.id).subscribe((isBlocked) => {
      if (isBlocked) {
        alert('לא ניתן לערוך טיול זה כיוון שיש לו כבר נרשמים!');
        return;
      }

      this.editedTrip = { ...this.trip };
      this.showEditForm = true;
    });
  }

  saveEdit(): void {
    this.tripService.updateTrip(this.editedTrip.id, this.editedTrip).subscribe(() => {
      this.showEditForm = false;
      this.tripChanged.emit(); 
    });
  }


}
