import { useState } from 'react';

export function BuggyTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered by user');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Trigger test error
    </button>
  );
}
