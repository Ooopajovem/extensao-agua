import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export default function MapaScreen() {
  const [denuncias, setDenuncias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDenuncias();
  }, []);

  const carregarDenuncias = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'denuncias'));
      const lista = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Filtrar apenas as que têm localização
      const comLocalizacao = lista.filter(d => d.latitude && d.longitude);
      setDenuncias(comLocalizacao);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getOrgaoMarker = (orgao) => {
    switch(orgao) {
      case 'compesa': return '💧';
      case 'prefeitura': return '🏛️';
      case 'governo': return '🏢';
      default: return '📍';
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0066cc" />
      </View>
    );
  }

  // Coordenadas de Ponte dos Carvalhos (centro aproximado)
  const regiaoInicial = {
    latitude: -8.2897,
    longitude: -34.9474,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  return (
    <View style={styles.container}>
      {denuncias.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>🗺️ Nenhuma denúncia com localização ainda</Text>
          <Text style={styles.emptySub}>Faça uma denúncia e ela aparecerá no mapa</Text>
        </View>
      ) : (
        <MapView style={styles.map} initialRegion={regiaoInicial}>
          {denuncias.map((denuncia) => (
            <Marker
              key={denuncia.id}
              coordinate={{
                latitude: denuncia.latitude,
                longitude: denuncia.longitude,
              }}
              title={getOrgaoMarker(denuncia.orgao) + ' ' + denuncia.orgao}
              description={denuncia.descricao.substring(0, 50)}
            />
          ))}
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  map: { width: Dimensions.get('window').width, height: Dimensions.get('window').height },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, textAlign: 'center', color: '#555' },
  emptySub: { fontSize: 14, textAlign: 'center', color: '#999', marginTop: 10 }
});