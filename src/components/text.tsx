import type { ComponentProps } from 'react';
import { Text as NativeText } from 'react-native';

/** Text in the app's font. Use font-strong or font-heavy for weight, not font-bold. */
export function Text({ className = '', ...props }: ComponentProps<typeof NativeText>) {
  return (
    <NativeText className={className.includes('font-') ? className : `font-body ${className}`} {...props} />
  );
}
