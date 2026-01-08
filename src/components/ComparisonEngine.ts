import {
  Option,
  UserConstraint,
  ComparisonResult,
  OptionScore,
  TradeoffAnalysis,
  Recommendation,
  AnalysisMetadata
} from '../types';
import {
  ComparisonEngine as IComparisonEngine,
  OptionInput
} from '../interfaces';
import { OptionParser } from './OptionParser';
import { ConstraintAnalyzer } from './ConstraintAnalyzer';
import { TradeoffCalculator } from './TradeoffCalculator';
import { ValidationUtils } from '../utils/validation';

export class ComparisonEngine implements IComparisonEngine {
  private options: Map<string, Option> = new Map();
  private constraints: Map<string, UserConstraint> = new Map();
  private optionParser: OptionParser;
  private constraintAnalyzer: ConstraintAnalyzer;
  private tradeoffCalculator: TradeoffCalculator;

  constructor() {
    this.optionParser = new OptionParser();
    this.constraintAnalyzer = new ConstraintAnalyzer();
    this.tradeoffCalculator = new TradeoffCalculator();
  }

  async addOption(option: OptionInput): Promise<string> {
    const parsedOption = this.optionParser.parseOption(option);
    const validation = this.optionParser.validateOption(parsedOption);

    if (!validation.isValid) {
      throw new Error(`Invalid option: ${validation.errors.map(e => e.message).join(', ')}`);
    }

    this.options.set(parsedOption.id, parsedOption);
    return parsedOption.id;
  }

  async addConstraint(constraint: UserConstraint): Promise<string> {
    const validation = ValidationUtils.validateConstraint(constraint);

    if (!validation.isValid) {
      throw new Error(`Invalid constraint: ${validation.errors.map(e => e.message).join(', ')}`);
    }

    this.constraints.set(constraint.id, constraint);
    return constraint.id;
  }

  async performComparison(optionIds: string[], constraintIds: string[]): Promise<ComparisonResult> {
    if (!this.isComparisonAvailable()) {
      throw new Error('Comparison requires at least 2 options');
    }

    const selectedOptions = optionIds.map(id => {
      const option = this.options.get(id);
      if (!option) throw new Error(`Option ${id} not found`);
      return option;
    });

    const selectedConstraints = constraintIds.map(id => {
      const constraint = this.constraints.get(id);
      if (!constraint) throw new Error(`Constraint ${id} not found`);
      return constraint;
    });

    // Simple scoring for MVP
    const optionScores: OptionScore[] = selectedOptions.map(option => ({
      optionId: option.id,
      overallScore: 0.7,
      criteriaScores: {},
      strengths: ['performance'],
      weaknesses: ['cost']
    }));

    const tradeoffs: TradeoffAnalysis[] = [{
      criterion: 'cost',
      options: optionIds,
      relations: [],
      explanation: 'Cost vs performance trade-off'
    }];

    const recommendations: Recommendation[] = selectedOptions.map((option, index) => ({
      optionId: option.id,
      rank: index + 1,
      score: 0.7,
      reasoning: `${option.name} is a good choice`,
      suitability: 'Well suited'
    }));

    const metadata: AnalysisMetadata = {
      timestamp: new Date(),
      inputParameters: { optionIds, constraintIds },
      analysisVersion: '1.0.0',
      processingTime: 100
    };

    return {
      id: ValidationUtils.generateId('comparison'),
      options: selectedOptions,
      constraints: selectedConstraints,
      scores: optionScores,
      tradeoffs,
      recommendations,
      metadata
    };
  }

  isComparisonAvailable(): boolean {
    return this.options.size >= 2;
  }

  getOptions(): Option[] {
    return Array.from(this.options.values());
  }

  getConstraints(): UserConstraint[] {
    return Array.from(this.constraints.values());
  }
}