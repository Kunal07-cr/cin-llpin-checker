// Vercel discovers this file directly. No functions glob is required.
// Vercel Web Handler. Netlify uses the same validation and lookup policy.
import verify from '../server/verify.js'

export default { fetch: verify }
