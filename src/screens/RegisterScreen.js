import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, HelperText } from 'react-native-paper';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebaseConfig';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      // User is logged in automatically after registration
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <TextInput
        label="Email"
        mode="outlined"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        left={<TextInput.Icon icon="email" />}
        style={styles.input}
      />
      <TextInput
        label="Password (min 6 characters)"
        mode="outlined"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        left={<TextInput.Icon icon="lock" />}
        style={styles.input}
      />
      <TextInput
        label="Confirm Password"
        mode="outlined"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        left={<TextInput.Icon icon="lock-check" />}
        style={styles.input}
      />
      <HelperText type="error" visible={!!error}>{error}</HelperText>

      <Button mode="contained" onPress={handleRegister} loading={loading} style={styles.button}>
        Sign Up
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  input: { marginBottom: 12 },
  button: { marginVertical: 8, paddingVertical: 4 },
});
