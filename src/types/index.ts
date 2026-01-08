// Core type definitions for the Option Referee system

export type AttributeValue = string | number | boolean | Range;

export interface Range {
  min: number;
  max: number;
  unit?: string;
}

export enum OptionCategory {
  API = 'api',
  CLOUD_SERVICE = 'cloud_service',
  TECH_STACK = 'tech_stack',
  GENERAL = 'general'
}

export enum ConstraintType {
  BUDGET = 'budget',
  PERFORMANCE = 'performance',
  SCALABILITY = 'scalability',
  TEAM_EXPERTISE = 'team_expertise',
  COMPLIANCE = 'compliance',
  INTEGRATION = 'integration'
}

export enum Priority {
  LOWEST = 1,
  LOW = 2,
  MEDIUM = 3,
  HIGH = 4,
  HIGHEST = 5
}

export enum AudienceType {
  TECHNICAL = 'technical',
  NON_TECHNICAL = 'non_technical',
  EXECUTIVE = 'executive'
}

// Core data models
export interface OptionMetadata {
  source: string;
  lastUpdated: Date;
  reliability: number;
  tags?: string[];
}

export interface OptionAttribute {
  name: string;
  value: AttributeValue;
  unit?: string;
  confidence?: number;
  source?: string;
}

export interface Option {
  id: string;
  name: string;
  description: string;
  category: OptionCategory;
  attributes: OptionAttribute[];
  metadata: OptionMetadata;
}

// Constraint types
export type ConstraintValue = string | number | boolean | Range;

export interface ConstraintRequirement {
  operator: 'eq' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'contains';
  value: ConstraintValue;
}

export interface UserConstraint {
  id: string;
  criterion: string;
  requirement: ConstraintRequirement;
  priority: Priority;
  tolerance?: number;
}

export interface Constraint {
  id: string;
  type: ConstraintType;
  value: ConstraintValue;
  priority: Priority;
  tolerance?: number;
}

// Analysis results
export interface OptionScore {
  optionId: string;
  overallScore: number;
  criteriaScores: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
}

export interface TradeoffRelation {
  optionA: string;
  optionB: string;
  criterion: string;
  tradeoffType: 'better' | 'worse' | 'equivalent';
  magnitude: number;
  explanation: string;
}

export interface TradeoffAnalysis {
  criterion: string;
  options: string[];
  relations: TradeoffRelation[];
  explanation: string;
}

export interface Recommendation {
  optionId: string;
  rank: number;
  score: number;
  reasoning: string;
  suitability: string;
  alternatives?: string[];
}

export interface AnalysisMetadata {
  timestamp: Date;
  inputParameters: Record<string, any>;
  analysisVersion: string;
  processingTime: number;
}

export interface ComparisonResult {
  id: string;
  options: Option[];
  constraints: UserConstraint[];
  scores: OptionScore[];
  tradeoffs: TradeoffAnalysis[];
  recommendations: Recommendation[];
  metadata: AnalysisMetadata;
}

// Specialized option types
export interface EndpointInfo {
  path: string;
  method: string;
  responseTime: number;
  reliability: number;
}

export interface PricingModel {
  type: 'free' | 'freemium' | 'subscription' | 'pay_per_use';
  baseCost: number;
  currency: string;
  additionalCosts?: Record<string, number>;
}

export interface ServiceLevelAgreement {
  uptime: number;
  responseTime: number;
  support: string;
}

export interface DocumentationQuality {
  completeness: number;
  clarity: number;
  examples: number;
  maintenance: number;
}

export interface APIOption extends Option {
  endpoints: EndpointInfo[];
  pricing: PricingModel;
  sla: ServiceLevelAgreement;
  documentation: DocumentationQuality;
}

export interface Region {
  name: string;
  code: string;
  latency: number;
}

export interface ServiceOffering {
  name: string;
  type: string;
  features: string[];
}

export interface CloudPricingModel extends PricingModel {
  computeCosts: Record<string, number>;
  storageCosts: Record<string, number>;
  networkCosts: Record<string, number>;
}

export interface ComplianceStandard {
  name: string;
  certified: boolean;
  level: string;
}

export interface CloudServiceOption extends Option {
  regions: Region[];
  services: ServiceOffering[];
  pricing: CloudPricingModel;
  compliance: ComplianceStandard[];
}

export interface ProgrammingLanguage {
  name: string;
  version: string;
  popularity: number;
}

export interface Framework {
  name: string;
  version: string;
  maturity: number;
  communitySize: number;
}

export interface EcosystemMetrics {
  packageCount: number;
  activeContributors: number;
  githubStars: number;
  stackOverflowQuestions: number;
}

export interface LearningCurveAssessment {
  beginnerFriendly: number;
  documentationQuality: number;
  communitySupport: number;
  timeToProductivity: number;
}

export interface TechStackOption extends Option {
  languages: ProgrammingLanguage[];
  frameworks: Framework[];
  ecosystem: EcosystemMetrics;
  learningCurve: LearningCurveAssessment;
}