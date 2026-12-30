// CIN codes, including historical values. Do not substitute vehicle or GST codes.
// Unknown entries require review, since this is not a live registry.
export const states = new Map<string, string>([
  ['PN', 'Maharashtra'],
  ['TZ', 'Tamil Nadu'],
  ['LH', 'Ladakh'],
  ['AN', 'Andaman and Nicobar Islands'],
  ['AP', 'Andhra Pradesh'],
  ['AR', 'Arunachal Pradesh'],
  ['AS', 'Assam'],
  ['BR', 'Bihar'],
  ['CH', 'Chandigarh'],
  ['CT', 'Chhattisgarh'],
  ['DD', 'Daman and Diu'],
  ['DL', 'Delhi'],
  ['DN', 'Dadra and Nagar Haveli'],
  ['GA', 'Goa'],
  ['GJ', 'Gujarat'],
  ['HP', 'Himachal Pradesh'],
  ['HR', 'Haryana'],
  ['JH', 'Jharkhand'],
  ['JK', 'Jammu and Kashmir'],
  ['KA', 'Karnataka'],
  ['KL', 'Kerala'],
  ['LD', 'Lakshadweep'],
  ['MH', 'Maharashtra'],
  ['ML', 'Meghalaya'],
  ['MN', 'Manipur'],
  ['MP', 'Madhya Pradesh'],
  ['MZ', 'Mizoram'],
  ['NL', 'Nagaland'],
  ['OR', 'Odisha'],
  ['PB', 'Punjab'],
  ['PY', 'Puducherry'],
  ['RJ', 'Rajasthan'],
  ['SK', 'Sikkim'],
  ['TG', 'Telangana'],
  ['TN', 'Tamil Nadu'],
  ['TR', 'Tripura'],
  ['UP', 'Uttar Pradesh'],
  ['UR', 'Uttarakhand'],
  ['WB', 'West Bengal'],
])

// ASI instruction manual §3.3.3, supplemented by OPC in MCA records.
// Class and ownership share ONE field. Avoid inferring unencoded ownership.
export const companyTypes = new Map<string, readonly [string, string | null]>([
  ['PLC', ['Public limited company', 'Indian non-government']],
  ['PTC', ['Private limited company', 'Indian non-government']],
  ['OPC', ['One Person Company', null]],
  ['GOI', ['Government company', 'Central government']],
  ['SGC', ['Government company', 'State government']],
  ['NPL', ['Non-profit company', null]],
  ['FLC', ['Public limited foreign company incorporated in India', 'Foreign']],
  ['FTC', ['Private limited foreign company incorporated in India', 'Foreign']],
  ['ULL', ['Public company with unlimited liability', null]],
  ['ULT', ['Private company with unlimited liability', null]],
  ['GAP', ['Public guarantee and association company', null]],
  ['GAT', ['Private guarantee and association company', null]],
])

// Notes describe the encoded jurisdiction, not a verified current address.
export const jurisdictions = new Map<string, string>([
  ['PN', 'Pune jurisdiction · Maharashtra'],
  ['TZ', 'Coimbatore jurisdiction · Tamil Nadu'],
  ['OR', 'Odisha · formerly Orissa'],
  ['UR', 'Uttarakhand · formerly Uttaranchal'],
  [
    'DD',
    'Former Daman and Diu · now part of Dadra and Nagar Haveli and Daman and Diu',
  ],
  [
    'DN',
    'Former Dadra and Nagar Haveli · now part of Dadra and Nagar Haveli and Daman and Diu',
  ],
  ['AP', 'Andhra Pradesh · historical records may predate the Telangana split'],
  ['JK', 'Jammu and Kashmir · historical records may predate the Ladakh split'],
])
