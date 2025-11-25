# Falcon WASM Test

## Build for Node.js

Build the WASM module for Node.js:

```bash
wasm-pack build --target nodejs --release --out-dir pkg
```

Run the test:

```bash
node test-falcon.js
```