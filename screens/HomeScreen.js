import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export default function HomeScreen({ navigation }) {
  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Bem-vindo, {auth.currentUser?.email}!</Text>
      <Text style={styles.message}>Este app permite denunciar vazamentos de água para a Compesa, Prefeitura e outros órgãos em Ponte dos Carvalhos.</Text>
      
      <TouchableOpacity style={styles.denunciaButton} onPress={() => navigation.navigate('Nova Denúncia')}>
        <Text style={styles.buttonText}>📢 Fazer uma denúncia</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.minhasButton} onPress={() => navigation.navigate('Minhas Denúncias')}>
        <Text style={styles.buttonText}>📋 Ver minhas denúncias</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  welcome: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  message: { fontSize: 16, textAlign: 'center', marginBottom: 30, color: '#555' },
  denunciaButton: { backgroundColor: '#0066cc', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
  minhasButton: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  logoutButton: { backgroundColor: '#dc3545', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  logoutText: { color: '#fff', fontSize: 16 }
});