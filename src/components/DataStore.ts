import {
  Option,
  UserConstraint,
  ComparisonResult
} from '../types';
import {
  DataStore as IDataStore
} from '../interfaces';
import { ValidationUtils } from '../utils/validation';

export class InMemoryDataStore implements IDataStore {
  private options: Map<string, Option> = new Map();
  private constraints: Map<string, UserConstraint> = new Map();
  private comparisonResults: Map<string, ComparisonResult> = new Map();

  async saveOption(option: Option): Promise<string> {
    if (!option.id) {
      option.id = ValidationUtils.generateId('option');
    }
    
    this.options.set(option.id, { ...option });
    return option.id;
  }

  async getOption(id: string): Promise<Option | null> {
    const option = this.options.get(id);
    return option ? { ...option } : null;
  }

  async getAllOptions(): Promise<Option[]> {
    return Array.from(this.options.values()).map(option => ({ ...option }));
  }

  async saveConstraint(constraint: UserConstraint): Promise<string> {
    if (!constraint.id) {
      constraint.id = ValidationUtils.generateId('constraint');
    }
    
    this.constraints.set(constraint.id, { ...constraint });
    return constraint.id;
  }

  async getConstraint(id: string): Promise<UserConstraint | null> {
    const constraint = this.constraints.get(id);
    return constraint ? { ...constraint } : null;
  }

  async getAllConstraints(): Promise<UserConstraint[]> {
    return Array.from(this.constraints.values()).map(constraint => ({ ...constraint }));
  }

  async saveComparisonResult(result: ComparisonResult): Promise<string> {
    if (!result.id) {
      result.id = ValidationUtils.generateId('comparison');
    }
    
    this.comparisonResults.set(result.id, { ...result });
    return result.id;
  }

  async getComparisonResult(id: string): Promise<ComparisonResult | null> {
    const result = this.comparisonResults.get(id);
    return result ? { ...result } : null;
  }

  async deleteOption(id: string): Promise<boolean> {
    return this.options.delete(id);
  }

  async deleteConstraint(id: string): Promise<boolean> {
    return this.constraints.delete(id);
  }

  // Additional utility methods
  async clear(): Promise<void> {
    this.options.clear();
    this.constraints.clear();
    this.comparisonResults.clear();
  }

  async getStats(): Promise<{
    optionsCount: number;
    constraintsCount: number;
    comparisonsCount: number;
  }> {
    return {
      optionsCount: this.options.size,
      constraintsCount: this.constraints.size,
      comparisonsCount: this.comparisonResults.size
    };
  }

  async searchOptions(query: string): Promise<Option[]> {
    const allOptions = await this.getAllOptions();
    const queryLower = query.toLowerCase();
    
    return allOptions.filter(option => 
      option.name.toLowerCase().includes(queryLower) ||
      option.description.toLowerCase().includes(queryLower) ||
      option.attributes.some(attr => 
        attr.name.toLowerCase().includes(queryLower) ||
        (typeof attr.value === 'string' && attr.value.toLowerCase().includes(queryLower))
      )
    );
  }

  async getOptionsByCategory(category: string): Promise<Option[]> {
    const allOptions = await this.getAllOptions();
    return allOptions.filter(option => option.category === category);
  }
}