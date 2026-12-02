import { Box, Row, Text, Button } from '@bawantharajapaksha/purenative';
import type { ReactElement } from 'react';

const tree: ReactElement = Box([
  Row([Text('CommonJS consumer'), Button('Press', () => {}).color('white')]).spacing(8),
]).render();
void tree;

// @ts-expect-error CommonJS declarations retain native style checking
Box().style({ fontSize: 20 });
