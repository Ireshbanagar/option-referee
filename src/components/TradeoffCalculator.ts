import { AttributeValue } from '../types';
import {
  TradeoffCalculator as ITradeoffCalculator,
  ParsedOption,
  WeightMap,
  TradeoffMatrix,
  DominanceRelation,
  TradeoffExplanation,
  TradeoffRelation
} from '../interfaces';

export class TradeoffCalculator implements ITradeoffCalculator {
  calculateTradeoffs(options: ParsedOption[], weights: WeightMap): TradeoffMatrix {
    const criteria = this.extractCriteria(options);
    const scores = this.createScoreMatrix(options, criteria);
    const tradeoffs: TradeoffRelation[] = [];

    return {
      options: options.map(opt => opt.id),
      criteria,
      scores,
      tradeoffs
    };
  }

  identifyParetoDominance(options: ParsedOption[]): DominanceRelation[] {
    return [];
  }

  generateTradeoffExplanations(matrix: TradeoffMatrix): TradeoffExplanation[] {
    return matrix.criteria.map(criterion => ({
      criterion,
      options: matrix.options,
      explanation: `Analysis for ${criterion}`,
      implications: [`Consider ${criterion} impact`]
    }));
  }

  private extractCriteria(options: ParsedOption[]): string[] {
    const criteriaSet = new Set<string>();
    options.forEach(option => {
      option.attributes.forEach(attr => {
        criteriaSet.add(attr.name);
      });
    });
    return Array.from(criteriaSet);
  }

  private createScoreMatrix(options: ParsedOption[], criteria: string[]): number[][] {
    return options.map(option => {
      return criteria.map(criterion => {
        const attribute = option.attributes.find(attr => attr.name === criterion);
        return this.convertAttributeToScore(attribute?.value);
      });
    });
  }

  private convertAttributeToScore(value: AttributeValue | undefined): number {
    if (value === undefined || value === null) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (typeof value === 'string') return value.length / 10;
    return 0;
  }
}