import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Image, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../firebaseConfig';

export default function NewDenunciaScreen() {
  const [descricao, setDescricao] = useState('');
  const [orgao, setOrgao] = useState('compesa');
  const [foto, setFoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('⏳ Aguardando GPS...');

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
        setLocationStatus('✓ Localização capturada');
      } else {
        setLocationStatus('✗ Permissão negada. Ative o GPS.');
      }
    })();
  }, []);

  const tirarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status === 'granted') {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.7,
      });
      if (!result.canceled) {
        setFoto(result.assets[0].uri);
      }
    } else {
      Alert.alert('Atenção', 'Permissão da câmera necessária');
    }
  };

  const escolherFoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      setFoto(result.assets[0].uri);
    }
  };

  const enviarDenuncia = async () => {
    if (!descricao.trim()) {
      Alert.alert('Atenção', 'Descreva o vazamento');
      return;
    }
    if (!location) {
      Alert.alert('Atenção', 'Aguardando localização. Tente novamente.');
      return;
    }

    setUploading(true);
    try {
      let fotoUrl = '';
      if (foto) {
        const response = await fetch(foto);
        const blob = await response.blob();
        const filename = `denuncias/${Date.now()}_${auth.currentUser.uid}.jpg`;
        const storageRef = ref(storage, filename);
        await uploadBytes(storageRef, blob);
        fotoUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, 'denuncias'), {
        usuarioId: auth.currentUser.uid,
        usuarioEmail: auth.currentUser.email,
        descricao,
        orgao,
        fotoUrl,
        status: 'pendente',
        data: new Date().toISOString(),
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      Alert.alert('Sucesso', 'Denúncia enviada! Acompanhe o status no app.');
      setDescricao('');
      setFoto(null);
      setOrgao('compesa');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar a denúncia');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📢 Registrar nova denúncia</Text>

      <Text style={styles.label}>Órgão responsável:</Text>
      <View style={styles.orgaoContainer}>
        {[
          { value: 'compesa', label: '💧 Compesa' },
          { value: 'prefeitura', label: '🏛️ Prefeitura' },
          { value: 'governo', label: '🏢 Governo do Estado' },
          { value: 'apac', label: '🌊 APAC' }
        ].map(opcao => (
          <TouchableOpacity
            key={opcao.value}
            style={[styles.orgaoBotao, orgao === opcao.value && styles.orgaoBotaoAtivo]}
            onPress={() => setOrgao(opcao.value)}
          >
            <Text style={[styles.orgaoTexto, orgao === opcao.value && styles.orgaoTextoAtivo]}>
              {opcao.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Descrição do vazamento:</Text>
      <TextInput
        style={styles.textArea}
        multiline
        numberOfLines={4}
        placeholder="Ex: Cano quebrado na esquina da Rua Aurora, água jorrando há 3 meses..."
        value={descricao}
        onChangeText={setDescricao}
      />

      <Text style={styles.label}>Foto do vazamento (opcional):</Text>
      <View style={styles.fotoContainer}>
        <TouchableOpacity style={styles.fotoBotao} onPress={tirarFoto}>
          <Text>📷 Tirar foto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.fotoBotao} onPress={escolherFoto}>
          <Text>🖼️ Escolher da galeria</Text>
        </TouchableOpacity>
      </View>
      {foto && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: foto }} style={styles.preview} />
          <TouchableOpacity onPress={() => setFoto(null)}>
            <Text style={styles.removerFoto}>✖️ Remover</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.locationText}>{locationStatus}</Text>

      <TouchableOpacity 
        style={styles.enviarBotao} 
        onPress={enviarDenuncia} 
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.enviarTexto}>Enviar denúncia</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  orgaoContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  orgaoBotao: { padding: 10, borderRadius: 8, backgroundColor: '#e0e0e0', marginRight: 10, marginBottom: 10 },
  orgaoBotaoAtivo: { backgroundColor: '#0066cc' },
  orgaoTexto: { color: '#333' },
  orgaoTextoAtivo: { color: '#fff', fontWeight: 'bold' },
  textArea: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, height: 100, textAlignVertical: 'top', backgroundColor: '#fff' },
  fotoContainer: { flexDirection: 'row', gap: 10, marginTop: 5 },
  fotoBotao: { backgroundColor: '#e0e0e0', padding: 10, borderRadius: 8, marginRight: 10 },
  previewContainer: { alignItems: 'center', marginTop: 10 },
  preview: { width: 200, height: 200, borderRadius: 8, marginBottom: 5 },
  removerFoto: { color: 'red', textAlign: 'center' },
  locationText: { fontSize: 14, color: '#555', marginTop: 15, textAlign: 'center' },
  enviarBotao: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 30, marginBottom: 40 },
  enviarTexto: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});