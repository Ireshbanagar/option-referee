// ConstraintAnalyzer component for evaluating constraints and identifying conflicts

import {
  Constraint,
  UserConstraint,
  Priority,
  ConstraintType,
  AttributeValue
} from '../types';
import {
  ConstraintAnalyzer as IConstraintAnalyzer,
  ParsedOption,
  ConstraintAnalysis,
  ConflictReport,
  WeightMap
} from '../interfaces';

export class ConstraintAnalyzer implements IConstraintAnalyzer {
  /**
   * Analyzes how constraints affect option suitability
   */
  analyzeConstraints(constraints: Constraint[], options: ParsedOption[]): ConstraintAnalysis[] {
    const analyses: ConstraintAnalysis[] = [];

    constraints.forEach(constraint => {
      const analysis: ConstraintAnalysis = {
        constraintId: constraint.id,
        applicableOptions: [],
        conflicts: [],
        suitabilityScores: {}
      };

      // Evaluate each option against this constraint
      options.forEach(option => {
        const score = this.evaluateOptionAgainstConstraint(option, constraint);
        analysis.suitabilityScores[option.id] = score;

        // If score is above threshold, option is applicable
        if (score >= 0.5) {
          analysis.applicableOptions.push(option.id);
        }
      });

      // Check for conflicts with other constraints
      analysis.conflicts = this.findConstraintConflicts(constraint, constraints);

      analyses.push(analysis);
    });

    return analyses;
  }

  /**
   * Identifies conflicts between constraints
   */
  identifyConflicts(constraints: Constraint[]): ConflictReport[] {
    const conflicts: ConflictReport[] = [];

    for (let i = 0; i < constraints.length; i++) {
      for (let j = i + 1; j < constraints.length; j++) {
        const conflict = this.detectConflictBetweenConstraints(constraints[i], constraints[j]);
        if (conflict) {
          conflicts.push(conflict);
        }
      }
    }

    return conflicts;
  }

  /**
   * Calculates weights for constraints based on their priorities
   */
  calculateWeights(constraints: Constraint[]): WeightMap {
    const weights: WeightMap = {};
    const totalPrioritySum = constraints.reduce((sum, constraint) => sum + constraint.priority, 0);

    if (totalPrioritySum === 0) {
      // Equal weights if no priorities set
      const equalWeight = 1 / constraints.length;
      constraints.forEach(constraint => {
        weights[constraint.id] = equalWeight;
      });
    } else {
      // Weight based on priority
      constraints.forEach(constraint => {
        weights[constraint.id] = constraint.priority / totalPrioritySum;
      });
    }

    return weights;
  }

  /**
   * Converts UserConstraints to internal Constraint format
   */
  convertUserConstraints(userConstraints: UserConstraint[]): Constraint[] {
    return userConstraints.map(userConstraint => ({
      id: userConstraint.id,
      type: this.inferConstraintType(userConstraint.criterion),
      value: userConstraint.requirement.value,
      priority: userConstraint.priority,
      tolerance: userConstraint.tolerance
    }));
  }

  /**
   * Evaluates constraint satisfaction across all options
   */
  evaluateConstraintSatisfaction(constraints: Constraint[], options: ParsedOption[]): {
    overallSatisfaction: number;
    constraintSatisfaction: Record<string, number>;
    optionSatisfaction: Record<string, number>;
  } {
    const constraintSatisfaction: Record<string, number> = {};
    const optionSatisfaction: Record<string, number> = {};

    // Calculate satisfaction for each constraint
    constraints.forEach(constraint => {
      const scores = options.map(option => 
        this.evaluateOptionAgainstConstraint(option, constraint)
      );
      constraintSatisfaction[constraint.id] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });

    // Calculate satisfaction for each option
    options.forEach(option => {
      const scores = constraints.map(constraint => 
        this.evaluateOptionAgainstConstraint(option, constraint)
      );
      optionSatisfaction[option.id] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });

    // Overall satisfaction
    const overallSatisfaction = Object.values(constraintSatisfaction).reduce((sum, score) => sum + score, 0) / 
                               Object.values(constraintSatisfaction).length;

    return {
      overallSatisfaction,
      constraintSatisfaction,
      optionSatisfaction
    };
  }

  /**
   * Evaluates how well an option satisfies a specific constraint
   */
  private evaluateOptionAgainstConstraint(option: ParsedOption, constraint: Constraint): number {
    // Find relevant attributes in the option
    const relevantAttributes = this.findRelevantAttributes(option, constraint);
    
    if (relevantAttributes.length === 0) {
      // No relevant attributes found - neutral score
      return 0.5;
    }

    // Evaluate each relevant attribute
    const scores = relevantAttributes.map(attr => 
      this.evaluateAttributeAgainstConstraint(attr.value, constraint)
    );

    // Return average score
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  /**
   * Finds attributes in an option that are relevant to a constraint
   */
  private findRelevantAttributes(option: ParsedOption, constraint: Constraint): typeof option.attributes {
    const constraintKeywords = this.getConstraintKeywords(constraint);
    
    return option.attributes.filter(attr => {
      const attrName = attr.name.toLowerCase();
      return constraintKeywords.some(keyword => attrName.includes(keyword));
    });
  }

  /**
   * Gets keywords associated with a constraint type
   */
  private getConstraintKeywords(constraint: Constraint): string[] {
    const baseKeywords = [constraint.id.toLowerCase()];
    
    switch (constraint.type) {
      case ConstraintType.BUDGET:
        return [...baseKeywords, 'cost', 'price', 'budget', 'fee', 'expense'];
      case ConstraintType.PERFORMANCE:
        return [...baseKeywords, 'performance', 'speed', 'latency', 'throughput', 'response_time'];
      case ConstraintType.SCALABILITY:
        return [...baseKeywords, 'scale', 'capacity', 'limit', 'max', 'scalability'];
      case ConstraintType.TEAM_EXPERTISE:
        return [...baseKeywords, 'expertise', 'skill', 'learning', 'complexity', 'difficulty'];
      case ConstraintType.COMPLIANCE:
        return [...baseKeywords, 'compliance', 'security', 'regulation', 'standard', 'certification'];
      case ConstraintType.INTEGRATION:
        return [...baseKeywords, 'integration', 'compatibility', 'api', 'interface', 'connection'];
      default:
        return baseKeywords;
    }
  }

  /**
   * Evaluates an attribute value against a constraint
   */
  private evaluateAttributeAgainstConstraint(value: AttributeValue, constraint: Constraint): number {
    const constraintValue = constraint.value;
    const tolerance = constraint.tolerance || 0;

    // Handle different value types
    if (typeof value === 'number' && typeof constraintValue === 'number') {
      return this.evaluateNumericConstraint(value, constraintValue, tolerance);
    }

    if (typeof value === 'string' && typeof constraintValue === 'string') {
      return this.evaluateStringConstraint(value, constraintValue);
    }

    if (typeof value === 'boolean' && typeof constraintValue === 'boolean') {
      return value === constraintValue ? 1 : 0;
    }

    // Default neutral score for incompatible types
    return 0.5;
  }

  /**
   * Evaluates numeric constraints (budget, performance metrics, etc.)
   */
  private evaluateNumericConstraint(value: number, target: number, tolerance: number): number {
    const difference = Math.abs(value - target);
    const toleranceRange = target * tolerance;

    if (difference <= toleranceRange) {
      return 1; // Perfect match within tolerance
    }

    // Linear decay based on how far outside tolerance
    const maxAcceptableDifference = target * 0.5; // 50% deviation still gets some score
    const score = Math.max(0, 1 - (difference - toleranceRange) / maxAcceptableDifference);
    
    return Math.max(0, Math.min(1, score));
  }

  /**
   * Evaluates string constraints (categories, features, etc.)
   */
  private evaluateStringConstraint(value: string, target: string): number {
    const valueLower = value.toLowerCase();
    const targetLower = target.toLowerCase();

    if (valueLower === targetLower) {
      return 1; // Exact match
    }

    if (valueLower.includes(targetLower) || targetLower.includes(valueLower)) {
      return 0.8; // Partial match
    }

    // Check for similar words (simple similarity)
    const similarity = this.calculateStringSimilarity(valueLower, targetLower);
    return similarity > 0.6 ? 0.6 : 0.2; // Some similarity or minimal score
  }

  /**
   * Calculates simple string similarity (Jaccard similarity of words)
   */
  private calculateStringSimilarity(str1: string, str2: string): number {
    const words1 = new Set(str1.split(/\s+/));
    const words2 = new Set(str2.split(/\s+/));
    
    const intersection = new Set([...words1].filter(word => words2.has(word)));
    const union = new Set([...words1, ...words2]);
    
    return intersection.size / union.size;
  }

  /**
   * Finds conflicts between two constraints
   */
  private findConstraintConflicts(constraint: Constraint, allConstraints: Constraint[]): ConflictReport[] {
    const conflicts: ConflictReport[] = [];

    allConstraints.forEach(otherConstraint => {
      if (constraint.id === otherConstraint.id) return;

      const conflict = this.detectConflictBetweenConstraints(constraint, otherConstraint);
      if (conflict) {
        conflicts.push(conflict);
      }
    });

    return conflicts;
  }

  /**
   * Detects conflicts between two specific constraints
   */
  private detectConflictBetweenConstraints(constraint1: Constraint, constraint2: Constraint): ConflictReport | null {
    // Check for mutually exclusive constraints
    if (this.areMutuallyExclusive(constraint1, constraint2)) {
      return {
        constraintIds: [constraint1.id, constraint2.id],
        conflictType: 'mutual_exclusion',
        description: `Constraints ${constraint1.id} and ${constraint2.id} are mutually exclusive`,
        severity: 'high'
      };
    }

    // Check for impossible combinations (e.g., budget too low for performance requirements)
    if (this.areImpossibleCombination(constraint1, constraint2)) {
      return {
        constraintIds: [constraint1.id, constraint2.id],
        conflictType: 'impossible_combination',
        description: `Constraints ${constraint1.id} and ${constraint2.id} create an impossible combination`,
        severity: 'high'
      };
    }

    // Check for priority conflicts
    if (this.havePriorityConflict(constraint1, constraint2)) {
      return {
        constraintIds: [constraint1.id, constraint2.id],
        conflictType: 'priority_conflict',
        description: `Constraints ${constraint1.id} and ${constraint2.id} have conflicting priorities`,
        severity: 'medium'
      };
    }

    return null;
  }

  /**
   * Checks if two constraints are mutually exclusive
   */
  private areMutuallyExclusive(constraint1: Constraint, constraint2: Constraint): boolean {
    // Example: Can't have both "free" and "premium" pricing
    if (constraint1.type === ConstraintType.BUDGET && constraint2.type === ConstraintType.BUDGET) {
      if (typeof constraint1.value === 'string' && typeof constraint2.value === 'string') {
        const exclusivePairs = [
          ['free', 'premium'],
          ['low', 'high'],
          ['basic', 'enterprise']
        ];
        
        return exclusivePairs.some(([a, b]) => 
          (constraint1.value === a && constraint2.value === b) ||
          (constraint1.value === b && constraint2.value === a)
        );
      }
    }

    return false;
  }

  /**
   * Checks if two constraints create an impossible combination
   */
  private areImpossibleCombination(constraint1: Constraint, constraint2: Constraint): boolean {
    // Example: Very low budget with very high performance requirements
    if (constraint1.type === ConstraintType.BUDGET && constraint2.type === ConstraintType.PERFORMANCE) {
      if (typeof constraint1.value === 'number' && typeof constraint2.value === 'number') {
        // Simplified logic: if budget is very low and performance requirement is very high
        return constraint1.value < 100 && constraint2.value > 1000;
      }
    }

    return false;
  }

  /**
   * Checks if two constraints have priority conflicts
   */
  private havePriorityConflict(constraint1: Constraint, constraint2: Constraint): boolean {
    // If both constraints have maximum priority but are competing
    return constraint1.priority === Priority.HIGHEST && 
           constraint2.priority === Priority.HIGHEST &&
           constraint1.type !== constraint2.type;
  }

  /**
   * Infers constraint type from criterion name
   */
  private inferConstraintType(criterion: string): ConstraintType {
    const criterionLower = criterion.toLowerCase();

    if (criterionLower.includes('cost') || criterionLower.includes('price') || criterionLower.includes('budget')) {
      return ConstraintType.BUDGET;
    }
    if (criterionLower.includes('performance') || criterionLower.includes('speed') || criterionLower.includes('latency')) {
      return ConstraintType.PERFORMANCE;
    }
    if (criterionLower.includes('scale') || criterionLower.includes('capacity')) {
      return ConstraintType.SCALABILITY;
    }
    if (criterionLower.includes('skill') || criterionLower.includes('expertise') || criterionLower.includes('learning')) {
      return ConstraintType.TEAM_EXPERTISE;
    }
    if (criterionLower.includes('compliance') || criterionLower.includes('security') || criterionLower.includes('regulation')) {
      return ConstraintType.COMPLIANCE;
    }
    if (criterionLower.includes('integration') || criterionLower.includes('compatibility')) {
      return ConstraintType.INTEGRATION;
    }

    // Default to budget if unclear
    return ConstraintType.BUDGET;
  }
}