import { Switch } from 'react-native';

import colors from '@/lib/colors';

type Props = { label: string; value: boolean; onChange: (on: boolean) => void };

/** An on/off switch. The label is only read aloud, so show your own text next to it. */
export function Toggle({ label, value, onChange }: Props) {
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ true: colors.leaf.DEFAULT, false: colors.sand }}
      thumbColor="#ffffff"
    />
  );
}
