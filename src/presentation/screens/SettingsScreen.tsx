import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { decode as b64Decode } from 'base-64';
import { useAppContainer } from '../state/AppProvider';

export const SettingsScreen = (): React.JSX.Element => {
  const { useCases } = useAppContainer();
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const config = await useCases.getTelegramConfig.execute();

      if (config) {
        setBotToken(b64Decode(config.botTokenEncoded));
        setChatId(config.chatId);
      }
    };

    void load();
  }, [useCases.getTelegramConfig]);

  const onSave = async () => {
    setFeedback(null);
    try {
      await useCases.saveTelegramConfig.execute({ botToken, chatId });
      setFeedback('Configuracion guardada');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo guardar');
    }
  };

  const onTest = async () => {
    setFeedback(null);
    try {
      await useCases.verifyTelegramConnection.execute();
      setFeedback('Mensaje de prueba enviado correctamente');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo verificar');
    }
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Destino Telegram</Text>

      <Text style={styles.label}>Bot Token</Text>
      <TextInput
        value={botToken}
        onChangeText={setBotToken}
        placeholder="123456:ABCDEF..."
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.label}>Chat ID</Text>
      <TextInput
        value={chatId}
        onChangeText={setChatId}
        placeholder="-1001234567890"
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Pressable style={styles.saveButton} onPress={onSave}>
        <Text style={styles.buttonText}>Guardar configuracion</Text>
      </Pressable>

      <Pressable style={styles.testButton} onPress={onTest}>
        <Text style={styles.buttonText}>Enviar mensaje de prueba</Text>
      </Pressable>

      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F2F5F7',
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0E1E2E',
    marginBottom: 14,
  },
  label: {
    fontWeight: '700',
    color: '#0E1E2E',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#C8D1D9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: '#0B6E4F',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 10,
  },
  testButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  feedback: {
    marginTop: 12,
    color: '#2F3E4D',
    fontWeight: '600',
  },
});
