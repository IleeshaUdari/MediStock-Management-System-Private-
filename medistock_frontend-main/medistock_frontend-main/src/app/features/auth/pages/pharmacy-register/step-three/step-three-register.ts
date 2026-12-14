import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GoogleMap, MapMarker, MapAdvancedMarker } from '@angular/google-maps';
import { RegisterProgress } from '../../../components/register-progress/register-progress';
import { RegistrationWizardService } from '../../../../auth/services/registration-wizard.service';
import { GoogleMapsLoaderService } from '../../../../../core/services/google-maps-loader.service';

// Default map center when we don't have a location yet -- Colombo, Sri
// Lanka, since that's where this app's pharmacies are based. Purely a
// starting viewport; it is NOT saved unless the user actually places or
// confirms a pin.
const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 6.9271, lng: 79.8612 };
const DEFAULT_ZOOM = 12;
const PIN_ZOOM = 16;

@Component({
  selector: 'app-step-three-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RegisterProgress,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    MatDividerModule,
    GoogleMap,
    MapMarker,
  ],
  templateUrl: './step-three-register.html',
  styleUrl: './step-three-register.scss'
})
export class StepThreeRegister implements OnInit {

  locationForm: FormGroup;

  mapsReady = false;
  mapsLoadError = false;
  locating = false;

  center: google.maps.LatLngLiteral = DEFAULT_CENTER;
  zoom = DEFAULT_ZOOM;
  markerPosition: google.maps.LatLngLiteral | null = null;

  readonly mapOptions: google.maps.MapOptions = {
    disableDefaultUI: false,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
    clickableIcons: false,
  };

  constructor(private fb: FormBuilder, private router: Router, private readonly wizard: RegistrationWizardService, private readonly mapsLoader: GoogleMapsLoaderService,  private readonly snackBar: MatSnackBar,) {

    this.locationForm = this.fb.group({

      address1: ['', Validators.required],

      address2: [''],

      city: ['', Validators.required],

      district: ['', Validators.required],

      postalCode: ['', Validators.required],

      latitude: [null, Validators.required],

      longitude: [null, Validators.required],

    });

  }

  ngOnInit(): void {
    // if (!this.wizard.hasValidSession()) {
    //   this.router.navigate(['/register/pharmacy/step-three']);
    //   return;
    // }

    const saved = this.wizard.draft().stepThree;
    if (saved) {
      this.locationForm.patchValue(saved);

      if (saved.latitude != null && saved.longitude != null) {
        this.markerPosition = { lat: saved.latitude, lng: saved.longitude };
        this.center = this.markerPosition;
        this.zoom = PIN_ZOOM;
      }
    }

    this.mapsLoader.load()
      .then(() => { this.mapsReady = true; })
      .catch(() => {
        this.mapsLoadError = true;
        this.snackBar.open(
          'Could not load Google Maps. You can still fill in the address manually.',
          'Dismiss',
          { duration: 60 },
        );
      });
  }


  locateMe(): void {
    if (!navigator.geolocation) {
      this.snackBar.open('Geolocation is not supported by this browser.', 'Dismiss', { duration: 50 });
      return;
    }

    this.locating = true;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point: google.maps.LatLngLiteral = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        this.setMarker(point);
        this.center = point;
        this.zoom = PIN_ZOOM;
        this.locating = false;
      },
      (error) => {
        this.locating = false;
        this.snackBar.open(
          this.geolocationErrorMessage(error),
          'Dismiss',
          { duration: 6000 },
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }


  onMapClick(event: google.maps.MapMouseEvent): void {
    if (!event.latLng) {
      return;
    }

    this.setMarker({ lat: event.latLng.lat(), lng: event.latLng.lng() });
  }


  onMarkerDragEnd(event: google.maps.MapMouseEvent): void {
    if (!event.latLng) {
      return;
    }

    this.setMarker({ lat: event.latLng.lat(), lng: event.latLng.lng() });
  }

  private setMarker(point: google.maps.LatLngLiteral): void {
    this.markerPosition = point;

    this.locationForm.patchValue({
      latitude: point.lat,
      longitude: point.lng,
    });
  }

  private geolocationErrorMessage(error: GeolocationPositionError): string {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return 'Location permission was denied. Please allow location access, or click on the map to set your pharmacy location manually.';
      case error.POSITION_UNAVAILABLE:
        return 'Your location could not be determined. Please click on the map to set it manually.';
      case error.TIMEOUT:
        return 'Locating you took too long. Please try again or click on the map.';
      default:
        return 'Could not get your location. Please click on the map to set it manually.';
    }
  }

  previousStep(): void {

    this.router.navigate(['/register/pharmacy/step-two']);

  }

  nextStep(): void {

    if (this.locationForm.invalid) {

      this.locationForm.markAllAsTouched();

      if (this.locationForm.get('latitude')?.invalid || this.locationForm.get('longitude')?.invalid) {
        this.snackBar.open(
          'Please set your pharmacy location on the map before continuing.',
          'Dismiss',
          { duration: 5000 },
        );
      }

      return;

    }

    this.wizard.saveStepThree(this.locationForm.getRawValue());

    this.router.navigate(['/register/pharmacy/step-four']);


  }

}
