import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-tema')
  document.documentElement.removeAttribute('dir')
  document.documentElement.lang = ''
})
