export {default,lookup} from '../../server/verify.js'
export const config = {
  path: '/api/verify',
  rateLimit: { windowSize: 60, windowLimit: 10, aggregateBy: ['ip', 'domain'] },
}
