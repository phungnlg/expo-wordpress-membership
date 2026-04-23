import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { fetchEvents } from '@/api/wp';
import type { Event } from '@/types';

export default function EventsScreen() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    fetchEvents().then(setEvents).catch(() => setEvents([]));
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: 37.78825,
          longitude: -122.4324,
          latitudeDelta: 5,
          longitudeDelta: 5,
        }}
      >
        {events.map((e) => (
          <Marker
            key={e.id}
            coordinate={{ latitude: e.lat, longitude: e.lng }}
            title={e.title}
            description={`${e.city} - ${e.date}`}
          />
        ))}
      </MapView>
      {events.length === 0 && (
        <View style={s.emptyOverlay}>
          <Text style={{ color: '#94A3B8' }}>No events loaded - wire /wp-json/mobile/v1/events.</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  emptyOverlay: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    backgroundColor: 'rgba(15,23,42,0.85)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
});
