import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface Props {
  visible: boolean;
  propertyTitle: string;
  onClose: () => void;
  onConfirm: (scheduledAt: string, note: string) => void;
}

const timeSlots = [
  { label: '10:00 AM', hour: 10, minute: 0 },
  { label: '11:30 AM', hour: 11, minute: 30 },
  { label: '2:00 PM', hour: 14, minute: 0 },
  { label: '4:30 PM', hour: 16, minute: 30 },
] as const;

/** Modal sheet allowing buyers to choose a visit date, time slot, and optional note. */
export function VisitScheduleModal({ visible, propertyTitle, onClose, onConfirm }: Props) {
  const days = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 5 }, (_, idx) => {
      const date = new Date(base);
      date.setDate(base.getDate() + idx + 1);
      date.setHours(0, 0, 0, 0);
      return {
        key: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        date,
      };
    });
  }, []);

  const [dayIndex, setDayIndex] = useState(0);
  const [slotIndex, setSlotIndex] = useState(1);
  const [note, setNote] = useState('');

  const handleConfirm = () => {
    const selectedDay = days[dayIndex] ?? days[0];
    const selectedSlot = timeSlots[slotIndex] ?? timeSlots[0];
    const scheduled = new Date(selectedDay.date);
    scheduled.setHours(selectedSlot.hour, selectedSlot.minute, 0, 0);
    onConfirm(scheduled.toISOString(), note.trim());
    setNote('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Schedule a visit</Text>
              <Text style={styles.subtitle} numberOfLines={1}>{propertyTitle}</Text>
            </View>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close visit scheduler" style={styles.closeBtn}>
              <X size={18} color={Colors.light.text} />
            </Pressable>
          </View>

          <View style={styles.block}>
            <Text style={styles.label}>Select day</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              {days.map((day, idx) => (
                <Pressable
                  key={day.key}
                  onPress={() => setDayIndex(idx)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: dayIndex === idx }}
                  style={[styles.chip, dayIndex === idx && styles.chipActive]}
                >
                  <Text style={[styles.chipText, dayIndex === idx && styles.chipTextActive]}>{day.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.block}>
            <Text style={styles.label}>Preferred time</Text>
            <View style={styles.slots}>
              {timeSlots.map((slot, idx) => (
                <Pressable
                  key={slot.label}
                  onPress={() => setSlotIndex(idx)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: slotIndex === idx }}
                  style={[styles.chip, slotIndex === idx && styles.chipActive]}
                >
                  <Text style={[styles.chipText, slotIndex === idx && styles.chipTextActive]}>{slot.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Input
            label="Note for agent (optional)"
            placeholder="Questions, parking access, or preferred entrance..."
            value={note}
            onChangeText={setNote}
            maxLength={240}
          />

          <View style={styles.actions}>
            <Button label="Cancel" variant="outline" onPress={onClose} style={{ flex: 1 }} />
            <Button label="Request visit" onPress={handleConfirm} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(18, 28, 24, 0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.light.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl, gap: Spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  title: { ...Typography.h3, color: Colors.light.text },
  subtitle: { ...Typography.small, color: Colors.light.textSecondary, marginTop: 2 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F1F3F0', alignItems: 'center', justifyContent: 'center' },
  block: { gap: Spacing.sm },
  label: { ...Typography.small, color: Colors.light.text, fontWeight: '700' },
  row: { gap: 8 },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: Radius.pill, backgroundColor: '#F3F5F2', borderWidth: 1, borderColor: Colors.light.border },
  chipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  chipText: { ...Typography.small, color: Colors.light.text, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
});
