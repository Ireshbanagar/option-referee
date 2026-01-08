// Core interfaces for the Option Referee system components

import {
  Option,
  OptionCategory,
  OptionAttribute,
  OptionMetadata,
  UserConstraint,
  Constraint,
  ComparisonResult,
  OptionScore,
  TradeoffAnalysis,
  Recommendation,
  AudienceType,
  AttributeValue
} from '../types';

// Input/Output types
export interface OptionInput {
  name: string;
  description: string;
  category: OptionCategory;
  attributes: Record<string, AttributeValue>;
  metadata?: Partial<OptionMetadata>;
}

export interface ParsedOption extends Option {}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

// Analysis types
export interface ConstraintAnalysis {
  constraintId: string;
  applicableOptions: string[];
  conflicts: ConflictReport[];
  suitabilityScores: Record<string, number>;
}

export interface ConflictReport {
  constraintIds: string[];
  conflictType: 'mutual_exclusion' | 'impossible_combination' | 'priority_conflict';
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface WeightMap {
  [criterion: string]: number;
}

export interface TradeoffMatrix {
  options: string[];
  criteria: string[];
  scores: number[][];
  tradeoffs: TradeoffRelation[];
}

export interface TradeoffRelation {
  optionA: string;
  optionB: string;
  criterion: string;
  tradeoffType: 'better' | 'worse' | 'equivalent';
  magnitude: number;
  explanation: string;
}

export interface DominanceRelation {
  dominantOption: string;
  dominatedOption: string;
  criteria: string[];
  strength: number;
}

export interface TradeoffExplanation {
  criterion: string;
  options: string[];
  explanation: string;
  implications: string[];
}

// Report types
export interface ComparisonReport {
  id: string;
  title: string;
  executiveSummary: ExecutiveSummary;
  detailedAnalysis: DetailedAnalysis;
  recommendations: Recommendation[];
  appendices: ReportAppendix[];
  metadata: ReportMetadata;
}

export interface ExecutiveSummary {
  keyFindings: string[];
  topRecommendations: string[];
  criticalTradeoffs: string[];
  riskFactors: string[];
}

export interface DetailedAnalysis {
  optionComparisons: OptionComparison[];
  constraintAnalysis: ConstraintAnalysisReport[];
  tradeoffAnalysis: TradeoffAnalysisReport[];
}

export interface OptionComparison {
  optionId: string;
  scores: OptionScore;
  prosAndCons: ProsAndCons;
  suitabilityAnalysis: string;
}

export interface ProsAndCons {
  pros: string[];
  cons: string[];
  contextualNotes: string[];
}

export interface ConstraintAnalysisReport {
  constraint: UserConstraint;
  impact: string;
  affectedOptions: string[];
  recommendations: string[];
}

export interface TradeoffAnalysisReport {
  tradeoff: TradeoffAnalysis;
  visualization?: string;
  implications: string[];
}

export interface ReportAppendix {
  title: string;
  content: string;
  type: 'data_table' | 'methodology' | 'assumptions' | 'references';
}

export interface ReportMetadata {
  generatedAt: Date;
  version: string;
  audience: AudienceType;
  inputParameters: Record<string, any>;
}

export interface FormattedReport {
  format: 'html' | 'markdown' | 'pdf' | 'json';
  content: string;
  metadata: ReportMetadata;
}

// Component interfaces
export interface OptionParser {
  parseOption(data: OptionInput): ParsedOption;
  validateOption(option: ParsedOption): ValidationResult;
  extractMetadata(option: ParsedOption): OptionMetadata;
}

export interface ConstraintAnalyzer {
  analyzeConstraints(constraints: Constraint[], options: ParsedOption[]): ConstraintAnalysis[];
  identifyConflicts(constraints: Constraint[]): ConflictReport[];
  calculateWeights(constraints: Constraint[]): WeightMap;
}

export interface TradeoffCalculator {
  calculateTradeoffs(options: ParsedOption[], weights: WeightMap): TradeoffMatrix;
  identifyParetoDominance(options: ParsedOption[]): DominanceRelation[];
  generateTradeoffExplanations(matrix: TradeoffMatrix): TradeoffExplanation[];
}

export interface ReportGenerator {
  generateComparison(analysis: ComparisonResult): ComparisonReport;
  createExecutiveSummary(report: ComparisonReport): ExecutiveSummary;
  formatForAudience(report: ComparisonReport, audience: AudienceType): FormattedReport;
}

export interface ComparisonEngine {
  addOption(option: OptionInput): Promise<string>;
  addConstraint(constraint: UserConstraint): Promise<string>;
  performComparison(optionIds: string[], constraintIds: string[]): Promise<ComparisonResult>;
  isComparisonAvailable(): boolean;
  getOptions(): Option[];
  getConstraints(): UserConstraint[];
}

export interface DataStore {
  saveOption(option: Option): Promise<string>;
  getOption(id: string): Promise<Option | null>;
  getAllOptions(): Promise<Option[]>;
  saveConstraint(constraint: UserConstraint): Promise<string>;
  getConstraint(id: string): Promise<UserConstraint | null>;
  getAllConstraints(): Promise<UserConstraint[]>;
  saveComparisonResult(result: ComparisonResult): Promise<string>;
  getComparisonResult(id: string): Promise<ComparisonResult | null>;
  deleteOption(id: string): Promise<boolean>;
  deleteConstraint(id: string): Promise<boolean>;
}