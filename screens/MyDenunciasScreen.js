import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebaseConfig';

export default function MyDenunciasScreen() {
  const [denuncias, setDenuncias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDenuncias();
  }, []);

  const carregarDenuncias = async () => {
    try {
      const q = query(collection(db, 'denuncias'), where('usuarioId', '==', auth.currentUser?.uid));
      const snapshot = await getDocs(q);
      const lista = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDenuncias(lista);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'pendente': return '⏳ Pendente';
      case 'analise': return '🔍 Em análise';
      case 'agendado': return '📅 Agendado';
      case 'resolvido': return '✅ Resolvido';
      default: return '⏳ Pendente';
    }
  };

  const getOrgaoText = (orgao) => {
    switch(orgao) {
      case 'compesa': return '💧 Compesa';
      case 'prefeitura': return '🏛️ Prefeitura';
      case 'governo': return '🏢 Governo do Estado';
      case 'apac': return '🌊 APAC';
      default: return orgao;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Carregando...</Text>
      </View>
    );
  }

  if (denuncias.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>📭 Você ainda não fez nenhuma denúncia</Text>
        <Text style={styles.emptySub}>Toque em "Nova Denúncia" para começar</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Minhas Denúncias ({denuncias.length})</Text>
      <FlatList
        data={denuncias}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.status}>{getStatusText(item.status)}</Text>
              <Text style={styles.orgao}>{getOrgaoText(item.orgao)}</Text>
            </View>
            <Text style={styles.descricao} numberOfLines={2}>{item.descricao}</Text>
            <Text style={styles.data}>{new Date(item.data).toLocaleDateString('pt-BR')}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: '#f5f5f5' },
  header: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  loading: { fontSize: 16, textAlign: 'center', marginTop: 50 },
  emptyText: { fontSize: 18, textAlign: 'center', marginTop: 50, color: '#555' },
  emptySub: { fontSize: 14, textAlign: 'center', color: '#999' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  status: { fontSize: 14, fontWeight: 'bold' },
  orgao: { fontSize: 14, color: '#0066cc' },
  descricao: { fontSize: 14, color: '#333', marginBottom: 8 },
  data: { fontSize: 12, color: '#999' }
});