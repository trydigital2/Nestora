import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import type { Profile } from '@/types';

interface Props {
  visible: boolean;
  user: Profile | null;
  onClose: () => void;
}

/** Modal sheet allowing signed-in users to edit their profile details. */
export function EditProfileModal({ visible, user, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Edit profile</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close edit profile" style={styles.closeBtn}>
              <X size={18} color={Colors.light.text} />
            </Pressable>
          </View>
          {visible && user ? <EditProfileForm user={user} onClose={onClose} /> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function EditProfileForm({ user, onClose }: { user: Profile; onClose: () => void }) {
  const updateProfile = useAppStore((s) => s.updateProfile);
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || '');
  const [location, setLocation] = useState(user.location || '');
  const [company, setCompany] = useState(user.company || '');
  const [bio, setBio] = useState(user.bio || '');
  const [error, setError] = useState('');

  const save = () => {
    if (fullName.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    updateProfile({
      fullName,
      phone,
      location,
      ...(user.role === 'agent' ? { company, bio } : {}),
    });
    onClose();
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
      <Input label="Full name" value={fullName} onChangeText={(v) => { setFullName(v); setError(''); }} error={error} />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+1 555 000 0000" />
      <Input label="Location" value={location} onChangeText={setLocation} placeholder="San Francisco, CA" />
      {user.role === 'agent' ? (
        <>
          <Input label="Brokerage / Company" value={company} onChangeText={setCompany} placeholder="Nestora Realty" />
          <Input label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} style={styles.bio} placeholder="Tell buyers about your focus..." />
        </>
      ) : null}
      <View style={styles.actions}>
        <Button label="Cancel" variant="outline" onPress={onClose} style={{ flex: 1 }} />
        <Button label="Save" onPress={save} style={{ flex: 1 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(18, 28, 24, 0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.light.surface, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl, maxHeight: '85%', gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...Typography.h3, color: Colors.light.text },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F1F3F0', alignItems: 'center', justifyContent: 'center' },
  form: { gap: Spacing.md, paddingBottom: Spacing.lg },
  bio: { minHeight: 84, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
});
