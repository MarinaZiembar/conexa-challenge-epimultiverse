'use client';

import { Button, type ButtonProps } from '@epimultiverse/ui';
import { reloadPage } from '@/shared/lib/reload-page';

export function ReloadButton(props: Omit<ButtonProps, 'onClick'>) {
  return <Button {...props} onClick={reloadPage} />;
}
