import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { Home } from './home/home';
import {Welcome} from './home/welcome/welcome';
import { AllTrips } from './home/all-trips/all-trips';
import { MyTrips } from './home/my-trips/my-trips';
import { TripDetails } from './home/trip-details/trip-details';


export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    
    { path: 'login', component: Login },
    { path: 'register', component: Register },   
    
    { 
      path: 'home',
      component: Home,
      children: [
        { path: '', redirectTo: 'welcome', pathMatch: 'full' },
        { path: 'welcome', component: Welcome },
        { path: 'all-trips', component: AllTrips },
        { path: 'my-trips', component: MyTrips },
        { path: 'trip-details/:id', component: TripDetails }
      ]
    },
    
    { path: '**', redirectTo: 'login' }
];
