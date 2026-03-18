import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

type StatusBadgeProps = {
  active: boolean;
};

export const StatusBadge = ({ active }: StatusBadgeProps): React.JSX.Element => {
  return (
    <View style={[styles.badge, active ? styles.active : styles.inactive]}>
      <Text style={styles.text}>{active ? 'Servicio activo' : 'Servicio detenido'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  active: {
    backgroundColor: '#D6F5E3',
  },
  inactive: {
    backgroundColor: '#F4E2E2',
  },
  text: {
    color: '#0E1E2E',
    fontWeight: '700',
  },
});
