import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StatusBadge({ status }) {
  const getStatusConfig = () => {
    switch(status) {
      case 'pendente':
        return { text: '⏳ Pendente', bg: '#fff3cd', color: '#856404' };
      case 'analise':
        return { text: '🔍 Em análise', bg: '#cce5ff', color: '#004085' };
      case 'agendado':
        return { text: '📅 Agendado', bg: '#d4edda', color: '#155724' };
      case 'resolvido':
        return { text: '✅ Resolvido', bg: '#d4edda', color: '#155724' };
      default:
        return { text: '⏳ Pendente', bg: '#fff3cd', color: '#856404' };
    }
  };

  const config = getStatusConfig();

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.color }]}>{config.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: 'bold' }
});