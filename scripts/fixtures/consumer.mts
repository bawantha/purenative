import { Column, Text, Button, toReact } from '@bawantharajapaksha/purenative';
import type { ReactElement } from 'react';

const tree: ReactElement = Column([
  Text('ESM consumer').bold().fontSize(24),
  Button('Press', event => event.stopPropagation()).disabled(false),
]).padding(16).render();
toReact(tree);

// @ts-expect-error published declarations retain component-specific modifiers
Column().fontSize(20);
// @ts-expect-error published declarations retain native property checking
Text('A').props({ nonExistentProp: true });
