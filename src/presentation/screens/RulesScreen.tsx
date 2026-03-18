import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { FilterRule, RuleField, RulePatternType } from '../../domain/entities/FilterRule';
import { useAppContainer } from '../state/AppProvider';

type FormState = {
  id?: string;
  name: string;
  field: RuleField;
  patternType: RulePatternType;
  pattern: string;
  isActive: boolean;
};

const initialForm: FormState = {
  name: '',
  field: 'sender',
  patternType: 'text',
  pattern: '',
  isActive: true,
};

export const RulesScreen = (): React.JSX.Element => {
  const { useCases } = useAppContainer();
  const [rules, setRules] = useState<FilterRule[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [feedback, setFeedback] = useState<string | null>(null);

  const title = useMemo(() => (form.id ? 'Editar regla' : 'Nueva regla'), [form.id]);

  const loadRules = async () => {
    const all = await useCases.manageRules.list();
    setRules(all);
  };

  useEffect(() => {
    void loadRules();
  }, []);

  const onSave = async () => {
    setFeedback(null);

    try {
      const next = await useCases.manageRules.upsert(form);
      setRules(next);
      setForm(initialForm);
      setFeedback('Regla guardada');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo guardar la regla');
    }
  };

  const onDelete = async (id: string) => {
    const next = await useCases.manageRules.delete(id);
    setRules(next);
  };

  const onToggle = async (id: string, isActive: boolean) => {
    const next = await useCases.manageRules.toggle(id, isActive);
    setRules(next);
  };

  const onEdit = (rule: FilterRule) => {
    setForm(rule);
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TextInput
        placeholder="Nombre"
        value={form.name}
        onChangeText={(name) => setForm((prev) => ({ ...prev, name }))}
        style={styles.input}
      />
      <TextInput
        placeholder="Patron"
        value={form.pattern}
        onChangeText={(pattern) => setForm((prev) => ({ ...prev, pattern }))}
        style={styles.input}
      />

      <View style={styles.row}>
        <Pressable
          style={[styles.chip, form.field === 'sender' && styles.chipSelected]}
          onPress={() => setForm((prev) => ({ ...prev, field: 'sender' }))}
        >
          <Text style={styles.chipText}>Remitente</Text>
        </Pressable>
        <Pressable
          style={[styles.chip, form.field === 'body' && styles.chipSelected]}
          onPress={() => setForm((prev) => ({ ...prev, field: 'body' }))}
        >
          <Text style={styles.chipText}>Mensaje</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <Pressable
          style={[styles.chip, form.patternType === 'text' && styles.chipSelected]}
          onPress={() => setForm((prev) => ({ ...prev, patternType: 'text' }))}
        >
          <Text style={styles.chipText}>Texto</Text>
        </Pressable>
        <Pressable
          style={[styles.chip, form.patternType === 'regex' && styles.chipSelected]}
          onPress={() => setForm((prev) => ({ ...prev, patternType: 'regex' }))}
        >
          <Text style={styles.chipText}>Regex</Text>
        </Pressable>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Activa</Text>
        <Switch
          value={form.isActive}
          onValueChange={(isActive) => setForm((prev) => ({ ...prev, isActive }))}
        />
      </View>

      <Pressable style={styles.saveButton} onPress={onSave}>
        <Text style={styles.saveButtonText}>Guardar regla</Text>
      </Pressable>

      {form.id ? (
        <Pressable style={styles.cancelButton} onPress={() => setForm(initialForm)}>
          <Text style={styles.cancelButtonText}>Cancelar edicion</Text>
        </Pressable>
      ) : null}

      {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

      <FlatList
        data={rules}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No hay reglas creadas.</Text>}
        renderItem={({ item }) => (
          <View style={styles.ruleCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.ruleName}>{item.name}</Text>
              <Switch value={item.isActive} onValueChange={(value) => void onToggle(item.id, value)} />
            </View>
            <Text style={styles.ruleMeta}>Campo: {item.field}</Text>
            <Text style={styles.ruleMeta}>Tipo: {item.patternType}</Text>
            <Text style={styles.ruleMeta}>Patron: {item.pattern}</Text>
            <View style={styles.row}>
              <Pressable style={styles.editButton} onPress={() => onEdit(item)}>
                <Text style={styles.actionText}>Editar</Text>
              </Pressable>
              <Pressable style={styles.deleteButton} onPress={() => void onDelete(item.id)}>
                <Text style={styles.actionText}>Eliminar</Text>
              </Pressable>
            </View>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0E1E2E',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#C8D1D9',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#95A5B2',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: '#D6F5E3',
    borderColor: '#0B6E4F',
  },
  chipText: {
    color: '#0E1E2E',
    fontWeight: '600',
  },
  label: {
    color: '#0E1E2E',
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#0B6E4F',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cancelButton: {
    marginTop: 8,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#95A5B2',
  },
  cancelButtonText: {
    color: '#2F3E4D',
    fontWeight: '600',
  },
  feedback: {
    marginTop: 8,
    marginBottom: 8,
    color: '#2F3E4D',
    fontWeight: '600',
  },
  list: {
    paddingBottom: 120,
    paddingTop: 8,
  },
  ruleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  ruleName: {
    color: '#0E1E2E',
    fontWeight: '800',
    fontSize: 16,
  },
  ruleMeta: {
    color: '#445363',
    marginTop: 2,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#9A3030',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  empty: {
    textAlign: 'center',
    color: '#566474',
    marginTop: 20,
  },
});
