import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text, Button, ActivityIndicator, List } from 'react-native-paper';
import * as Location from 'expo-location';

// Public Web API: Open-Meteo weather API (free, no API key needed)
const API_URL = 'https://api.open-meteo.com/v1/forecast';

const describe = (code) => {
  if (code === 0) return { text: 'Clear sky', icon: 'weather-sunny' };
  if (code <= 3) return { text: 'Partly cloudy', icon: 'weather-partly-cloudy' };
  if (code <= 48) return { text: 'Fog', icon: 'weather-fog' };
  if (code <= 67) return { text: 'Rain', icon: 'weather-rainy' };
  if (code <= 77) return { text: 'Snow', icon: 'weather-snowy' };
  if (code <= 82) return { text: 'Showers', icon: 'weather-pouring' };
  return { text: 'Thunderstorm', icon: 'weather-lightning' };
};

export default function WeatherScreen() {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadWeather = async () => {
    setLoading(true);
    setError('');
    try {
      // Native functionality: Geolocation
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('Location permission denied');
      const { coords } = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync(coords);
      setCity(place?.city || 'Your location');

      // HTTP request to the public API
      const url =
        `${API_URL}?latitude=${coords.latitude}&longitude=${coords.longitude}` +
        '&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto';
      const response = await fetch(url);
      const data = await response.json();
      setWeather(data);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadWeather();
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  if (error || !weather) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 12 }}>{error || 'No data'}</Text>
        <Button mode="contained" onPress={loadWeather}>Try again</Button>
      </View>
    );
  }

  const now = describe(weather.current.weather_code);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Content style={{ alignItems: 'center' }}>
          <Text variant="titleLarge">{city}</Text>
          <List.Icon icon={now.icon} color="#1877F2" />
          <Text variant="displayMedium">{Math.round(weather.current.temperature_2m)}°C</Text>
          <Text variant="titleMedium">{now.text}</Text>
          <Text style={styles.muted}>
            Wind {weather.current.wind_speed_10m} km/h · Humidity {weather.current.relative_humidity_2m}%
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="7-day forecast" />
        {weather.daily.time.map((day, i) => {
          const d = describe(weather.daily.weather_code[i]);
          return (
            <List.Item
              key={day}
              title={new Date(day).toLocaleDateString(undefined, { weekday: 'long' })}
              description={d.text}
              left={(props) => <List.Icon {...props} icon={d.icon} />}
              right={() => (
                <Text style={{ alignSelf: 'center' }}>
                  {Math.round(weather.daily.temperature_2m_min[i])}° / {Math.round(weather.daily.temperature_2m_max[i])}°
                </Text>
              )}
            />
          );
        })}
      </Card>

      <Button icon="refresh" onPress={loadWeather}>Refresh</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { marginBottom: 16 },
  muted: { color: 'gray', marginTop: 8 },
});
