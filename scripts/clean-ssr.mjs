import { rm } from 'node:fs/promises'

await rm('dist-ssr', { recursive: true, force: true })