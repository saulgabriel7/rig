import React from 'react';

export function usePulseOnChange(value: number, enabled = true): number {
  const [pulseKey, setPulseKey] = React.useState(0);
  const prevValueRef = React.useRef(value);

  React.useEffect(() => {
    if (prevValueRef.current !== value) {
      if (enabled) {
        setPulseKey((prev) => prev + 1);
      }
      prevValueRef.current = value;
    }
  }, [value, enabled]);

  return pulseKey;
}
