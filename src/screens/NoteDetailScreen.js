import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Alert, Share } from 'react-native';
import { Card, Text, Button, ActivityIndicator } from 'react-native-paper';
import { doc, onSnapshot, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

// READ one note, and DELETE it
export default function NoteDetailScreen({ navigation, route }) {
  const { id } = route.params;
  const [note, setNote] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'notes', id), (snap) => {
      if (snap.exists()) setNote({ id: snap.id, ...snap.data() });
    });
    return unsubscribe;
  }, [id]);

  const handleDelete = () => {
    Alert.alert('Delete note', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          navigation.goBack();
          await deleteDoc(doc(db, 'notes', id)); // DELETE
        },
      },
    ]);
  };

  // Native functionality: Share to social media / other apps
  const handleShare = () => {
    Share.share({ message: `${note.title}\n\n${note.content}` });
  };

  if (!note) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <Card.Title
          title={note.title}
          titleVariant="titleLarge"
          subtitle={new Date(note.createdAt).toLocaleString()}
        />
        <Card.Content>
          <Text variant="bodyLarge">{note.content}</Text>
          {note.location && <Text style={styles.location}>Location: {note.location.address}</Text>}
        </Card.Content>
        <Card.Actions>
          <Button icon="share-variant" onPress={handleShare}>Share</Button>
          <Button icon="pencil" onPress={() => navigation.navigate('NoteForm', { note })}>Edit</Button>
          <Button icon="delete" mode="contained" buttonColor="#D32F2F" onPress={handleDelete}>Delete</Button>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  location: { marginTop: 16, color: 'gray' },
});
