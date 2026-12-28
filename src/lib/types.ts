export type CompanyIdType = "cin" | "fcin" | "llpin";

export interface FileSureMeta {
  requestId?: string;
  priceChargedPaisa?: number;
  walletBalanceAfterPaisa?: number;
  updatedAt?: string;
  generatedAt?: string;
  sandboxFiltered?: number;
  companies?: number;
  directors?: number;
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface FileSureSuccessEnvelope<T> {
  data: T;
  meta?: FileSureMeta;
}

export interface FileSureErrorPayload {
  code: string;
  message: string;
  endpoint?: string;
  catalogPricePaisa?: number;
  balancePaisa?: number;
  requiredPaisa?: number;
  sandboxCompanies?: Array<{
    cin: string;
    company: string;
    knownAs?: string | null;
  }>;
  sandboxDirectors?: Array<{
    din: string;
    fullName: string;
  }>;
  nextStep?: string;
  retryAfterSeconds?: number;
}

export interface ApiErrorResponse {
  error: FileSureErrorPayload;
  meta: {
    requestId?: string;
  };
}

// ---------------------------------------------------------------------------
// GET /v1/sandbox
// ---------------------------------------------------------------------------

export interface SandboxCompany {
  cin: string;
  company: string;
  knownAs: string | null;
  idType: CompanyIdType;
  companyStatus: string | null;
  city: string | null;
  state: string | null;
}

export interface SandboxDirector {
  din: string;
  fullName: string;
}

export interface SandboxResponseData {
  companies: SandboxCompany[];
  directors: SandboxDirector[];
}

// ---------------------------------------------------------------------------
// GET /v1/companies/resolve
// ---------------------------------------------------------------------------

export interface ResolveAddress {
  streetAddress?: string;
  city?: string;
  district?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  fullAddress?: string;
  [key: string]: unknown;
}

export interface ResolveDirectorSummary {
  DIN?: string;
  din?: string;
  name?: string;
  fullName?: string;
  FirstName?: string;
  MiddleName?: string;
  LastName?: string;
  designation?: string;
  [key: string]: unknown;
}

export interface RawResolveCandidate {
  cin: string;
  company: string;
  idType: CompanyIdType;
  companyStatus?: string | null;
  dateOfIncorporation?: string | null;
  registeredAddress?: ResolveAddress | string | null;
  nicCode?: string | null;
  mainDivisionDescription?: string | null;
  directors?: ResolveDirectorSummary[];
  matchScore?: number;
}

export interface RawResolveData {
  query: string;
  candidates: RawResolveCandidate[];
  sandbox?: boolean;
  hint?: string;
}

// ---------------------------------------------------------------------------
// GET /v1/companies/{cin}
// ---------------------------------------------------------------------------

export interface RawCompanyAddress {
  addressType?: string;
  streetAddress?: string;
  city?: string;
  district?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  activeStatus?: string;
}

export interface RawCompanyData {
  CIN?: string;
  company?: string;
  companyType?: string;
  companyOrigin?: string;
  registrationNumber?: string;
  dateOfIncorporation?: string;
  whetherListedOrNot?: string;
  companyCategory?: string;
  companySubcategory?: string;
  classOfCompany?: string;
  authorisedCapital?: string | number | null;
  authorisedCapitalFormatted?: string | null;
  authorisedCapitalDisplay?: string | null;
  paidUpCapital?: string | number | null;
  paidUpCapitalFormatted?: string | null;
  paidUpCapitalDisplay?: string | null;
  subscribedCapital?: string | number | null;
  subscribedCapitalFormatted?: string | null;
  subscribedCapitalDisplay?: string | null;
  dateOfLastAGM?: string | null;
  balanceSheetDate?: string | null;
  llpStatus?: string | null;
  companyStatus?: string | null;
  statusUnderCIRP?: string | null;
  smallCompanyFlag?: string | null;
  rocName?: string | null;
  rdName?: string | null;
  MCAMDSCompanyAddress?: RawCompanyAddress[] | null;
  // LLP-specific fields
  numberOfPartners?: string | number | null;
  numberOfDesignatedPartners?: string | number | null;
  totalObligationOfContribution?: string | number | null;
  mainDivision?: string | null;
  mainDivisionDescription?: string | null;
  [key: string]: unknown;
}

export interface RawCommonData {
  ucin?: string | null;
  company_name?: string | null;
  status?: string | null;
  class_of_company?: string | null;
  date_of_incorporation?: string | null;
  nic_primary_code?: string | null;
  [key: string]: unknown;
}

export interface RawDirectorRole {
  role?: string | null;
  designation?: string | null;
  companyName?: string | null;
  cin?: string | null;
  currentDesignationDate?: string | null;
  cessationDate?: string | null;
  directorFlag?: string | null;
}

export interface RawDirector {
  DIN?: string | null;
  FirstName?: string | null;
  MiddleName?: string | null;
  LastName?: string | null;
  dateOfAppointment?: string | null;
  MCAUserRole?: RawDirectorRole[] | null;
}

export interface RawCharge {
  chargeId?: string | null;
  SRN?: string | null;
  chName?: string | null;
  amount?: string | number | null;
  chargeStatus?: string | null;
  dateOfCreation?: string | null;
  dateOfModification?: string | null;
  dateOfSatisfaction?: string | null;
  StreetAddress?: string | null;
  City?: string | null;
  State?: string | null;
  PostalCode?: string | null;
  Country?: string | null;
}

export interface RawCompanyMasterEnvelope {
  cin: string;
  company: string;
  cinHistory?: unknown[];
  nameHistory?: unknown[];
  masterData?: {
    companyData?: RawCompanyData | null;
    commonData?: RawCommonData | null;
    directorData?: RawDirector[] | null;
    indexChargesData?: RawCharge[] | null;
  } | null;
}

// ---------------------------------------------------------------------------
// GET /v1/companies/{cin}/filings
// ---------------------------------------------------------------------------

export interface RawFiling {
  filingId: string;
  formId?: string | null;
  documentCategory?: string | null;
  attachmentLabel?: string | null;
  dateOfFiling?: string | null;
  year?: number | null;
  fileSize?: number | null;
  fileType?: string | null;
  numberOfPages?: number | null;
  description?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

// ---------------------------------------------------------------------------
// GET /v1/companies/{cin}/freshness
// ---------------------------------------------------------------------------

export interface RawFreshnessData {
  cin: string;
  sandbox?: boolean;
  data?: {
    updatedAt?: string | null;
  } | null;
  filings?: {
    total?: number | null;
    downloaded?: number | null;
    missing?: number | null;
    listRefreshedAt?: string | null;
  } | null;
  refresh?: {
    jobId?: string | null;
    status?: string | null;
    requestedAt?: string | null;
    lastCompletedAt?: string | null;
    freshUntil?: string | null;
  } | null;
  documentJob?: {
    status?: string | null;
    totalDocuments?: number | null;
    downloadedDocuments?: number | null;
    pendingDocuments?: number | null;
    createdAt?: string | null;
    updatedAt?: string | null;
  } | null;
  unlock?: {
    active?: boolean;
    unlockedAt?: string | null;
    expiresAt?: string | null;
  } | null;
}

// ---------------------------------------------------------------------------
// Normalized application-facing types
// ---------------------------------------------------------------------------

export interface NormalizedDate {
  raw: string | null;
  iso: string | null;
  display: string | null;
  year: number | null;
}

export interface NormalizedMoney {
  raw: string | null;
  numeric: number | null;
  formatted: string | null;
  display: string | null;
}

export interface NormalizedAddress {
  addressType: string;
  streetAddress: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  activeStatus: string | null;
  singleLine: string;
}

export interface NormalizedDirectorRole {
  role: string | null;
  designation: string | null;
  currentDesignationDate: NormalizedDate;
  cessationDate: NormalizedDate;
  directorFlag: string | null;
}

export interface NormalizedDirector {
  din: string | null;
  fullName: string;
  dateOfAppointment: NormalizedDate;
  roles: NormalizedDirectorRole[];
  primaryDesignation: string | null;
}

export interface NormalizedCharge {
  chargeId: string | null;
  srn: string | null;
  holderName: string;
  amount: NormalizedMoney;
  status: string | null;
  dateOfCreation: NormalizedDate;
  dateOfModification: NormalizedDate;
  dateOfSatisfaction: NormalizedDate;
  holderAddress: string | null;
}

export interface NormalizedCompanyProfile {
  cin: string;
  companyName: string;
  idType: CompanyIdType;
  entityKind: "company" | "llp" | "foreign_company";
  companyType: string | null;
  companyOrigin: string | null;
  registrationNumber: string | null;
  status: string | null;
  listedStatus: "Listed" | "Unlisted" | "Not applicable" | null;
  smallCompanyFlag: string | null;
  companyCategory: string | null;
  companySubcategory: string | null;
  classOfCompany: string | null;
  dateOfIncorporation: NormalizedDate;
  dateOfLastAGM: NormalizedDate;
  balanceSheetDate: NormalizedDate;
  rocName: string | null;
  rdName: string | null;
  nicPrimaryCode: string | null;
  // Company capital
  authorisedCapital: NormalizedMoney;
  paidUpCapital: NormalizedMoney;
  subscribedCapital: NormalizedMoney;
  // LLP-specific details
  llpDetails: {
    numberOfPartners: number | null;
    numberOfDesignatedPartners: number | null;
    totalObligationOfContribution: NormalizedMoney;
    mainDivision: string | null;
    mainDivisionDescription: string | null;
  } | null;
  // Addresses
  registeredAddress: NormalizedAddress | null;
  correspondenceAddress: NormalizedAddress | null;
  addresses: NormalizedAddress[];
  // Related records
  directors: NormalizedDirector[];
  charges: NormalizedCharge[];
  chargesAvailable: boolean;
  // History
  cinHistory: string[];
  nameHistory: string[];
  // Metadata
  meta: {
    requestId?: string;
    updatedAt?: string;
    sandboxFiltered?: number;
    priceChargedPaisa?: number;
  };
}

export interface NormalizedResolveCandidate {
  cin: string;
  companyName: string;
  idType: CompanyIdType;
  status: string | null;
  dateOfIncorporation: NormalizedDate;
  addressSummary: string | null;
  state: string | null;
  city: string | null;
  nicCode: string | null;
  mainDivisionDescription: string | null;
  directorCount: number;
  directorPreview: string[];
  matchScore: number | null;
  isExactIdMatch: boolean;
}

export interface NormalizedResolveResult {
  query: string;
  sandbox: boolean;
  hint: string | null;
  candidates: NormalizedResolveCandidate[];
  meta: {
    requestId?: string;
    priceChargedPaisa?: number;
  };
}

export interface NormalizedFiling {
  filingId: string;
  formId: string;
  documentCategory: string | null;
  attachmentLabel: string | null;
  dateOfFiling: NormalizedDate;
  year: number | null;
  fileSizeBytes: number | null;
  fileSizeFormatted: string | null;
  fileType: string | null;
  numberOfPages: number | null;
  description: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface NormalizedFilingsResult {
  cin: string;
  filings: NormalizedFiling[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  meta: {
    requestId?: string;
    priceChargedPaisa?: number;
  };
}

export interface NormalizedFreshnessResult {
  cin: string;
  sandbox: boolean;
  dataUpdatedAt: string | null;
  filings: {
    total: number | null;
    downloaded: number | null;
    missing: number | null;
    listRefreshedAt: string | null;
  };
  refresh: {
    status: string | null;
    requestedAt: string | null;
    lastCompletedAt: string | null;
    freshUntil: string | null;
  } | null;
  documentJob: {
    status: string | null;
    totalDocuments: number | null;
    downloadedDocuments: number | null;
    pendingDocuments: number | null;
    updatedAt: string | null;
  } | null;
  meta: {
    requestId?: string;
  };
}
