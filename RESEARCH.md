# Identifier research | 30 December 2026

This is a decoding reference, not a register. Sources were checked through public search results and available documents. Some MCA links reject automated clients (403 here). Use [MCA](https://www.mca.gov.in/) → MCA Services → Master Data → View Company/LLP Master Data for a current record. No CAPTCHA or login was bypassed.

## How the rules were chosen

- [Government ASI Instructions 2024–25, §3.3.3.1](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf#page=25) documents CIN fields and the historical classification list. [Earlier government manual](https://delhiplanning.delhi.gov.in/sites/default/files/Planning/asi_instruction_manual_2015-16.pdf) provides context. The five industry digits are kept as text. Applying a modern activity title to every vintage of NIC would be unreliable. Six registration digits can begin with zero. Neither segment proves allocation.
- L and U describe listing in the identifier. PLC describes a public company. A public company can be unlisted. A listed/private combination warrants a source check. The app does not claim to determine present trading status, shareholding, ultimate ownership or legal compliance.
- The year is four digits. Zero and years after the current Indian calendar year fail the local check. The [MCA list including U99999RJ1881PTC001084](https://www.mca.gov.in/Ministry/pdf/llpreg_1980.pdf#page=2) disproves a 1900 cutoff. Pre-1800 dates trigger review only. This threshold and all-zero serial/industry warnings are product choices, not MCA rules.
- [MCA domestic LLP examples](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf#page=1) and [a later notice](https://www.mca.gov.in/Ministry/pdf/NoticeLLPDElhi_30052018.pdf) show the letter series, ASCII hyphen and padded serial. An [MCA instruction kit](https://www.mca.gov.in/bin/dms/getdocument?mds=UtF8uTDNQUOIVMbN1fCSNw%253D%253D&type=download#page=7) distinguishes foreign registrations. No rule for inferring year, listing or state from a serial was established. Labelled FLLPIN/FCRN lines are unsupported. Unlabelled foreign numbers may be ambiguous. A foreign-owned Indian company can have an ordinary domestic CIN.

## Jurisdictions

The two letters represent the code in that record. They cannot establish the present office or city. The [reproduction of the historical CIN circular and annexure](https://groups.google.com/g/csmysore/c/IJXKiKugJII) is secondary evidence for the older table. The [MCA June 2014 newsletter](https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf#page=2) covers Telangana. See also the [government UT directory](https://negd.gov.in/isl/Directory/statedata/775). The table in [cin.ts](src/constants/cin.ts) is a local reference, not an exhaustive current MCA codebook. Regression coverage verifies implementation consistency, not the official allocation of every code.

| Area investigated | Interpretation |
|---|---|
| Pune and Mumbai | PN maps to Maharashtra for the Pune jurisdiction. MH also maps to Maharashtra. Never replace PN with MH in a CIN. |
| Coimbatore and Chennai | TZ and TN both map to Tamil Nadu. TZ occurs in Coimbatore records. |
| Ahmedabad, Bengaluru, Delhi, Kolkata | GJ Gujarat, KA Karnataka, DL Delhi, WB West Bengal. No extra city aliases assumed. |
| Hyderabad | TG Telangana. AP remains Andhra Pradesh. Historical boundaries and later changes cannot be reconstructed from incorporation year. |
| Leh and Jammu and Kashmir | LH Ladakh and JK Jammu and Kashmir. An older JK record can predate the split. |
| Renamed and merged entities | OR Odisha, UR Uttarakhand, PY Puducherry. DD and DN retain their former territory names with a note about the merged UT. |
| Other changes | CT Chhattisgarh and JH Jharkhand are distinct from MP and BR. Do not convert transport or GST codes into CIN aliases. |

## Classification field

ASI lists PLC and PTC for Indian non-government public and private limited companies, GOI and SGC for central and state government, FLC and FTC for public and private foreign companies incorporated in India, ULL and ULT for public and private unlimited companies, GAP and GAT for public and private guarantee/association companies and NPL for non-profit (historical section 25 wording). OPC is independently evidenced below. The field gives no further ownership detail for OPC, NPL, ULL, ULT, GAP or GAT. A code alone cannot establish current tax exemptions or section 8 status. Other three-letter codes pass syntax with review.

## Published regression inputs

These sources support the identifiers as examples. Names belong in tests and research, never in lookup logic. The last two are secondary checks with lower confidence.

| Source | CIN | Check |
|---|---|---|
| [Capgemini India](https://www.capgemini.com/in-en/contact-us/) | U85110PN1993PLC145950 | Pune, Maharashtra, unlisted public |
| [ELGi annual report](https://www.elgi.com/in/wp-content/uploads/2019/08/Annual-Report-2018-19.pdf#page=23) | L29120TZ1960PLC000351 | Coimbatore, Tamil Nadu |
| [Ladakh SIDCO publication](https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2026/10/202610291816992114.pdf) | U74999LH2021GOI011282 | Ladakh, government |
| [MCA Bengaluru notice](https://www.mca.gov.in/Ministry/pdf/STK6Banglore_05072018.pdf#page=8) | U72200KA2015OPC082047 | OPC |
| [Reliance](https://www.ril.com/investors/shareholders-information/investor-contacts) | L17110MH1973PLC019786 | MH, registration 019786 |
| [TCS](https://www.tcs.com/investor-relations/investor-faqs) | L22210MH1995PLC084781 | MH, 1995 |
| [Infosys](https://www.infosys.com/investors/shareholder-services/faqs.html) | L85110KA1981PLC013115 | KA, 1981 |
| [Google India, Bloomberg LEI](https://lei.bloomberg.com/leis/view/335800P2W6AY6E8BEP06) | U72900KA2003PTC033028 | KA, private |
| [Grey B Research, Zauba](https://www.zaubacorp.com/GREY-B-RESEARCH-PRIVATE-LIMITED-U73100CH2012PTC033644) | U73100CH2012PTC033644 | Chandigarh, private |
