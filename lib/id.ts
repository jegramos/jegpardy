/** `crypto.randomUUID` is missing on plain http network addresses, such as 192.168.1.5:3000. */
export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
