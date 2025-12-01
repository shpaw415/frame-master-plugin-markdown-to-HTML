# ${name}

Frame-Master plugin

## Installation

```bash
bun add markdownToHTML
```

## Usage

```typescript
import type { FrameMasterConfig } from "frame-master/server/types";
import markdownToHTML from "markdownToHTML";

const config: FrameMasterConfig = {
  HTTPServer: { port: 3000 },
  plugins: [markdownToHTML()],
};

export default config;
```

## Features

- Feature 1
- Feature 2

## License

MIT

```

```
