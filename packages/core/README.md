# PureNative

**Build React Native screens with simple, readable TypeScript.**

Put things in a `Column` or `Row`, add text and buttons, then give them the look you want. Write your screens with functions instead of JSX, and keep using the React libraries you already know.

## Get started

Add PureNative to your React Native or Expo app:

```sh
npm install @bawantharajapaksha/purenative@next
```

The current preview works with **React Native 0.88, React 19.3 and Expo SDK 58**. See [setup details](https://github.com/bawantha/purenative/blob/main/docs/compatibility.md) for more information.

**Early preview:** PureNative is still being developed. Try it in a small project before using it in a production app.

## Your first screen

Add this to `App.ts`:

```ts
import { useState } from 'react';
import { Button, Column, Text } from '@bawantharajapaksha/purenative';

export default function App() {
  const [count, setCount] = useState(0);

  return Column([
    Text(`Count: ${count}`).fontSize(32).bold(),
    Button('Add one', () => setCount(value => value + 1))
      .padding(16)
      .background('#176A4C')
      .color('white')
      .cornerRadius(12),
  ])
    .fillMaxSize()
    .padding(24)
    .spacing(16)
    .center()
    .render();
}
```

Tap **Add one** and the number goes up.

`Column` puts things one below another. The small steps below it add spacing and styling. Finish your screen with `.render()` so React can show it.

## Put a screen together

Start with these building blocks:

| Use | To |
| --- | --- |
| `Column` | Stack things from top to bottom |
| `Row` | Place things side by side |
| `Box` | Group things and add spacing or a background |
| `Text` | Show words and numbers |
| `Button` | Run an action when someone taps |

You also get text fields, images, switches, scrolling, lists, pop-ups, loading indicators and light/dark themes. You can use your existing React components too.

[Explore all components and examples →](https://github.com/bawantha/purenative/blob/main/docs/api.md)

## Make it yours

Add styles one step at a time:

```ts
Text('Make something great')
  .fontSize(24)
  .bold()
  .color('#176A4C');
```

Styles apply to the same element. Setting the same option twice uses the last value: `.padding(8).padding(24)` gives you padding of 24. Use another `Box` when you need a separate background or layer of spacing.

## Try the demo

The included **PureNative Tasks** app shows how the pieces work together. Add tasks, mark them done, switch themes and try the counter. Your tasks stay saved on the device.

<img src="https://raw.githubusercontent.com/bawantha/purenative/main/docs/images/tasks-mobile.png" alt="PureNative Tasks example showing a task list" width="280">

To run it in your browser, use Node.js 24 and run:

```sh
git clone https://github.com/bawantha/purenative.git
cd purenative
npm ci
npm run demo:web
```

You can also [browse the example code](https://github.com/bawantha/purenative/tree/main/apps/example) or [download the app previews](https://github.com/bawantha/purenative/releases). The iOS preview runs in a simulator.

## Learn more or help out

- [More examples and styling options](https://github.com/bawantha/purenative/blob/main/docs/api.md)
- [Project progress and plans](https://github.com/bawantha/purenative/blob/main/docs/roadmap.md)
- [Contribute an idea or improvement](https://github.com/bawantha/purenative/blob/main/CONTRIBUTING.md)
- [Report a problem or ask a question](https://github.com/bawantha/purenative/issues)

PureNative is free to use under the [MIT license](https://github.com/bawantha/purenative/blob/main/LICENSE).
