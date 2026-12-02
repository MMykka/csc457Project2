import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TextInput, Button, Chip, HelperText } from 'react-native-paper';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import * as Location from 'expo-location';
import { auth, db } from '../../firebaseConfig';

// CREATE and UPDATE a note
export default function NoteFormScreen({ navigation, route }) {
  const note = route.params?.note; // if a note is passed we are editing
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [location, setLocation] = useState(note?.location || null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (note) navigation.setOptions({ title: 'Edit Note' });
  }, []);

  // Native functionality: Geolocation
  const attachLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = pos.coords;
      const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const address = place?.city
        ? [place.city, place.country].filter(Boolean).join(', ')
        : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      setLocation({ latitude, longitude, address });
    } catch (e) {
      setError(e.message);
    } finally {
      setLocating(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setSaving(true);
    try {
      const data = { title: title.trim(), content, location };
      if (note) {
        await updateDoc(doc(db, 'notes', note.id), data); // UPDATE
      } else {
        await addDoc(collection(db, 'notes'), {            // CREATE
          ...data,
          userId: auth.currentUser.uid,
          createdAt: Date.now(),
        });
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TextInput label="Title" mode="outlined" value={title} onChangeText={setTitle} style={styles.input} />
      <TextInput
        label="Content"
        mode="outlined"
        value={content}
        onChangeText={setContent}
        multiline
        numberOfLines={8}
        style={styles.input}
      />

      {location ? (
        <Chip icon="map-marker" onClose={() => setLocation(null)} style={styles.input}>
          {location.address}
        </Chip>
      ) : (
        <Button icon="crosshairs-gps" mode="outlined" onPress={attachLocation} loading={locating} style={styles.input}>
          Attach my location
        </Button>
      )}

      <HelperText type="error" visible={!!error}>{error}</HelperText>
      <Button mode="contained" icon="content-save" onPress={handleSave} loading={saving}>
        {note ? 'Update' : 'Save'}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  input: { marginBottom: 12 },
});
