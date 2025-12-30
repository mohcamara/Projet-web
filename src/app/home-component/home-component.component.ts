import { Component, OnInit, OnDestroy } from '@angular/core';
import { CardSmallComponentComponent } from '../card-small-component/card-small-component.component';
import { Card } from './Card';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-home-component',
  templateUrl: './home-component.component.html',
  styleUrls: ['./home-component.component.css'],
  providers: [CardSmallComponentComponent]
})
export class HomeComponentComponent implements OnInit, OnDestroy {

  constructor(private http: HttpClient) { }

  cards: Card[] = [];
  currentTime: Date = new Date();
  weatherData: any;
  weatherIcon: string;
  private timerId: any;

  ngOnInit(): void {
    this.startClock();
    this.getWeather();

    this.cards.push(new Card('assets/1.png', { backgroundColor: '#44baf2', color: 'white' }, 'Créez un sondage', 'Définissez plusieurs créneaux pour votre réunion.'));
    this.cards.push(new Card('assets/2.png', { backgroundColor: '#fc506d', color: 'white' }, 'Envoyez vos invitations', 'Les participants aux sondages pourront voter pour les dates qui leur conviennent le mieux !'));
    this.cards.push(new Card('assets/3.png', { backgroundColor: '#8f3ee8', color: 'white' }, 'Faites votre choix', 'Vous pourrez obtenir en direct les résultats du sondage afin de choisir au mieux la meilleure proposition.'));
  }

  ngOnDestroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
    }
  }

  startClock(): void {
    this.timerId = setInterval(() => {
      this.currentTime = new Date();
    }, 1000);
  }

  getWeather(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        this.fetchWeatherData(position.coords.latitude, position.coords.longitude);
      }, () => {
        // Default to Rennes if denied/error
        this.fetchWeatherData(48.1173, -1.6778);
      });
    } else {
      this.fetchWeatherData(48.1173, -1.6778);
    }
  }

  fetchWeatherData(lat: number, lon: number): void {
    this.http.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`)
      .subscribe((data: any) => {
        this.weatherData = data.current_weather;
        this.setWeatherIcon(this.weatherData.weathercode);
      });
  }

  setWeatherIcon(code: number): void {
    // WMO Weather interpretation codes (WW)
    // 0: Clear sky
    // 1, 2, 3: Mainly clear, partly cloudy, and overcast
    // 45, 48: Fog and depositing rime fog
    // 51, 53, 55: Drizzle: Light, moderate, and dense intensity
    // 61, 63, 65: Rain: Slight, moderate and heavy intensity
    // 71, 73, 75: Snow fall: Slight, moderate, and heavy intensity
    // 80, 81, 82: Rain showers: Slight, moderate, and violent
    // 95: Thunderstorm: Slight or moderate
    // 96, 99: Thunderstorm with slight and heavy hail

    if (code === 0) {
      this.weatherIcon = 'fas fa-sun';
    } else if (code >= 1 && code <= 3) {
      this.weatherIcon = 'fas fa-cloud-sun';
    } else if (code === 45 || code === 48) {
      this.weatherIcon = 'fas fa-smog';
    } else if (code >= 51 && code <= 67) {
      this.weatherIcon = 'fas fa-cloud-rain';
    } else if (code >= 71 && code <= 77) {
      this.weatherIcon = 'fas fa-snowflake';
    } else if (code >= 80 && code <= 82) {
      this.weatherIcon = 'fas fa-cloud-showers-heavy';
    } else if (code >= 95) {
      this.weatherIcon = 'fas fa-bolt';
    } else {
      this.weatherIcon = 'fas fa-cloud';
    }
  }

}
