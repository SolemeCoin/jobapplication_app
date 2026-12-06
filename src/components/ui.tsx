import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { theme } from "@/lib/theme";

export function Field({
  label,
  hint,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A8175"
        multiline
        textAlignVertical="top"
        style={styles.input}
      />
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function QuietButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.quiet}>
      <Text style={styles.quietText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 18,
  },
  label: {
    color: theme.ink,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  hint: {
    color: theme.muted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.card,
    borderColor: theme.line,
    borderRadius: 14,
    borderWidth: 1,
    color: theme.ink,
    fontSize: 16,
    lineHeight: 22,
    minHeight: 140,
    padding: 14,
  },
  button: {
    alignItems: "center",
    backgroundColor: theme.ink,
    borderRadius: 14,
    paddingVertical: 16,
  },
  pressed: {
    opacity: 0.86,
  },
  disabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: theme.paper,
    fontSize: 17,
    fontWeight: "700",
  },
  quiet: {
    paddingVertical: 8,
  },
  quietText: {
    color: theme.green,
    fontSize: 16,
    fontWeight: "700",
  },
});
