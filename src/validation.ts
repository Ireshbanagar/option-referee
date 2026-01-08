// Simple validation script to test our type definitions
import { Option, OptionCategory, Priority, UserConstraint } from './types';
import { OptionInput } from './interfaces';

// Test creating a sample option
const sampleOption: Option = {
  id: 'test-api-1',
  name: 'Test API',
  description: 'A sample API for testing',
  category: OptionCategory.API,
  attributes: [
    {
      name: 'response_time',
      value: 150,
      unit: 'ms',
      confidence: 0.9
    },
    {
      name: 'pricing',
      value: 'freemium'
    }
  ],
  metadata: {
    source: 'manual_input',
    lastUpdated: new Date(),
    reliability: 0.8,
    tags: ['rest', 'json']
  }
};

// Test creating a sample constraint
const sampleConstraint: UserConstraint = {
  id: 'budget-constraint-1',
  criterion: 'cost',
  requirement: {
    operator: 'lte',
    value: 100
  },
  priority: Priority.HIGH,
  tolerance: 0.1
};

// Test creating sample input
const sampleInput: OptionInput = {
  name: 'Another API',
  description: 'Another test API',
  category: OptionCategory.API,
  attributes: {
    response_time: 200,
    pricing: 'subscription'
  }
};

// Validation function that can be called programmatically
export function validateTypeDefinitions(): boolean {
  try {
    // Check if sample option has required properties
    const hasRequiredProps = sampleOption.id && 
                            sampleOption.name && 
                            sampleOption.description && 
                            sampleOption.category && 
                            sampleOption.attributes && 
                            sampleOption.metadata;

    // Check if sample constraint has required properties
    const constraintValid = sampleConstraint.id && 
                           sampleConstraint.criterion && 
                           sampleConstraint.requirement && 
                           sampleConstraint.priority;

    // Check if sample input has required properties
    const inputValid = sampleInput.name && 
                      sampleInput.description && 
                      sampleInput.category && 
                      sampleInput.attributes;

    return !!(hasRequiredProps && constraintValid && inputValid);
  } catch (error) {
    return false;
  }
}

// Export sample data for testing
export { sampleOption, sampleConstraint, sampleInput };