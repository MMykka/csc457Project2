import { useCallback, useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, Pressable, Share } from 'react-native';
import { Text, FAB, ActivityIndicator, Avatar, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawerActions, useFocusEffect } from '@react-navigation/native';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../../firebaseConfig';

// Pastel card colors (one after another) and an emoji per note
const COLORS = ['#F1F0E4', '#E3F1E7', '#F6E7E4', '#ECE8F1', '#E5EDF8', '#F3EEE4'];
const EMOJIS = ['📝', '💡', '📚', '🎯', '🌿', '💻', '🎨', '✈️'];
const pick = (list, id) => list[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % list.length];

const FILTERS = ['Recent', 'Title', 'With location'];

// "5 hrs ago" style time
const timeAgo = (ms) => {
  const min = Math.floor((Date.now() - ms) / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min} min ago`;
  if (min < 1440) return `${Math.floor(min / 60)} hrs ago`;
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

// READ: list all notes of the logged-in user (real-time from Firestore)
export default function NotesListScreen({ navigation }) {
  const user = auth.currentUser;
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Recent');
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'notes'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotes(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Profile photo from local storage (refreshes when coming back to this screen)
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(`avatar_${user.uid}`).then(setPhoto);
    }, [])
  );

  let shown = [...notes].sort((a, b) => b.createdAt - a.createdAt);
  if (filter === 'Title') shown.sort((a, b) => a.title.localeCompare(b.title));
  if (filter === 'With location') shown = shown.filter((n) => n.location);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header: title + avatar (tap avatar to open the drawer) */}
      <View style={styles.header}>
        <Text variant="headlineMedium">My Notes</Text>
        <Pressable onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          {photo ? (
            <Avatar.Image size={40} source={{ uri: photo }} />
          ) : (
            <Avatar.Text size={40} label={user.email[0].toUpperCase()} />
          )}
        </Pressable>
      </View>

      {/* Filter chips */}
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, filter === f && styles.chipActive]}>
            <Text style={styles.chipText}>{f}</Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" />
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>No notes yet. Tap "Create new" to add one.</Text>}
          renderItem={({ item, index }) => (
            <Pressable
              style={[styles.card, { backgroundColor: COLORS[index % COLORS.length] }]}
              onPress={() => navigation.navigate('NoteDetail', { id: item.id })}
            >
              <Text style={styles.emoji}>{pick(EMOJIS, item.id)}</Text>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" numberOfLines={1} style={styles.title}>{item.title}</Text>
                <Text variant="bodySmall" numberOfLines={1} style={styles.meta}>
                  {item.location ? `${item.location.address} • ` : ''}{timeAgo(item.createdAt)}
                </Text>
              </View>
              <IconButton
                icon="share-variant"
                size={18}
                mode="contained"
                containerColor="#FFFFFF"
                iconColor="#1F1F1F"
                onPress={() => Share.share({ message: `${item.title}\n\n${item.content}` })}
              />
            </Pressable>
          )}
        />
      )}

      <FAB icon="plus" label="Create new" color="#FFFFFF" style={styles.fab} onPress={() => navigation.navigate('NoteForm')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  filters: { flexDirection: 'row', paddingHorizontal: 14, marginTop: 14, marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18, marginRight: 4 },
  chipActive: { backgroundColor: '#EEF0F3' },
  chipText: { fontSize: 14 },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 8,
    marginBottom: 12,
    minHeight: 76,
  },
  emoji: { fontSize: 22, marginRight: 14 },
  title: { fontWeight: '500' },
  meta: { color: '#5F6368', marginTop: 2 },
  empty: { textAlign: 'center', marginTop: 40, color: 'gray' },
  fab: { position: 'absolute', alignSelf: 'center', bottom: 16, backgroundColor: '#0B57D0', borderRadius: 28 },
});
