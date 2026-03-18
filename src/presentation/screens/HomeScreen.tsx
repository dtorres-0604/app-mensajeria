import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProcessedSmsLog } from '../../domain/entities/ProcessedSmsLog';
import { useAppContainer } from '../state/AppProvider';
import { StatusBadge } from '../components/StatusBadge';

const statusLabel: Record<ProcessedSmsLog['status'], string> = {
  forwarded: 'reenviado',
  filtered: 'filtrado',
  error: 'error',
};

export const HomeScreen = (): React.JSX.Element => {
  const { useCases, smsGateway } = useAppContainer();
  const [logs, setLogs] = useState<ProcessedSmsLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [serviceActive, setServiceActive] = useState(smsGateway.isListening());
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    const recent = await useCases.getRecentLogs.execute(50);
    setLogs(recent);
    setServiceActive(smsGateway.isListening());
  }, [smsGateway, useCases.getRecentLogs]);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        await loadLogs();
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void bootstrap();

    const interval = setInterval(() => {
      void loadLogs();
    }, 2000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [loadLogs]);

  const onStart = async () => {
    setFeedback(null);
    try {
      await useCases.startMonitoring.execute();
      setServiceActive(true);
      setFeedback('Servicio iniciado');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo iniciar');
    }
  };

  const onStop = async () => {
    setFeedback(null);
    try {
      await useCases.stopMonitoring.execute();
      setServiceActive(false);
      setFeedback('Servicio detenido');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo detener');
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadLogs();
    } finally {
      setIsRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0B6E4F" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBadge active={serviceActive} />

      <View style={styles.row}>
        <Pressable style={[styles.button, styles.startButton]} onPress={onStart}>
          <Text style={styles.buttonText}>Iniciar</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.stopButton]} onPress={onStop}>
          <Text style={styles.buttonText}>Detener</Text>
        </Pressable>
      </View>

      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.empty}>Sin mensajes procesados todavia.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.sender}>{item.sms.sender}</Text>
            <Text style={styles.bodyPreview} numberOfLines={2}>
              {item.sms.body}
            </Text>
            <Text style={styles.meta}>{new Date(item.sms.receivedAt).toLocaleString()}</Text>
            <Text style={styles.meta}>Estado: {statusLabel[item.status]}</Text>
            {item.errorReason ? <Text style={styles.error}>Motivo: {item.errorReason}</Text> : null}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F2F5F7',
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F5F7',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  button: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#0B6E4F',
  },
  stopButton: {
    backgroundColor: '#9A3030',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  feedback: {
    marginBottom: 10,
    color: '#0E1E2E',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  sender: {
    fontWeight: '700',
    color: '#0E1E2E',
    marginBottom: 4,
  },
  bodyPreview: {
    color: '#2F3E4D',
    marginBottom: 4,
  },
  meta: {
    color: '#566474',
    fontSize: 12,
  },
  error: {
    marginTop: 4,
    color: '#9A3030',
    fontSize: 12,
  },
  empty: {
    textAlign: 'center',
    marginTop: 30,
    color: '#566474',
  },
});
