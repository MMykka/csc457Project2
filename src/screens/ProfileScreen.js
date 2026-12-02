import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Avatar, Text, Button } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebaseConfig';

export default function ProfileScreen() {
  const user = auth.currentUser;
  const storageKey = `avatar_${user.uid}`;
  const [photo, setPhoto] = useState(null);

  // Native functionality: Local Storage (load saved profile photo)
  useEffect(() => {
    AsyncStorage.getItem(storageKey).then((uri) => uri && setPhoto(uri));
  }, []);

  // Native functionality: Camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Camera permission denied');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.5 });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setPhoto(uri);
      await AsyncStorage.setItem(storageKey, uri); // save locally on the device
    }
  };

  const removePhoto = async () => {
    setPhoto(null);
    await AsyncStorage.removeItem(storageKey);
  };

  return (
    <View style={styles.container}>
      {photo ? (
        <Avatar.Image size={140} source={{ uri: photo }} />
      ) : (
        <Avatar.Text size={140} label={user.email[0].toUpperCase()} />
      )}
      <Text variant="titleLarge" style={styles.email}>{user.email}</Text>
      <Text style={styles.muted}>
        Member since {new Date(user.metadata.creationTime).toLocaleDateString()}
      </Text>

      <Button mode="contained" icon="camera" onPress={takePhoto} style={styles.button}>
        Take profile photo
      </Button>
      {photo && (
        <Button icon="delete" onPress={removePhoto} style={styles.button}>
          Remove photo
        </Button>
      )}
      <Button mode="outlined" icon="logout" onPress={() => signOut(auth)} style={styles.button}>
        Logout
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24, paddingTop: 40 },
  email: { marginTop: 16 },
  muted: { color: 'gray', marginBottom: 24 },
  button: { marginTop: 12, width: '100%' },
});
