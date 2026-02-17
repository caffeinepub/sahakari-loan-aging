export interface ComplianceReference {
  title: string;
  description: string;
  url: string;
  category: 'law' | 'directive' | 'guideline' | 'resource';
}

export const COMPLIANCE_REFERENCES: ComplianceReference[] = [
  {
    title: 'Cooperative Act, 2074',
    description: 'Primary legislation governing cooperative societies in Nepal',
    url: 'https://www.deoc.gov.np/en',
    category: 'law',
  },
  {
    title: 'Nepal Rastra Bank Directives',
    description: 'Central bank directives for financial institutions including cooperatives',
    url: 'https://www.nrb.org.np',
    category: 'directive',
  },
  {
    title: 'Loan Classification and Provisioning',
    description: 'Guidelines for loan classification, aging, and provisioning requirements',
    url: 'https://www.nrb.org.np',
    category: 'guideline',
  },
  {
    title: 'Department of Cooperatives',
    description: 'Official government department overseeing cooperative regulation',
    url: 'https://www.deoc.gov.np',
    category: 'resource',
  },
];

export const COMPLIANCE_DISCLAIMER = `
This application provides informational support for loan portfolio analysis and is not a substitute for 
professional legal or financial advice. Users are responsible for ensuring compliance with all applicable 
laws, regulations, and directives of Nepal. The metrics and classifications provided are for analytical 
purposes only and should be verified against official regulatory requirements.
`;
