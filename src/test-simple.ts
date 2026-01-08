import { ComparisonEngine, OptionCategory, Priority } from './index';
import { validateTypeDefinitions } from './validation';

async function simpleTest() {
  try {
    const typeValidation = validateTypeDefinitions();
    if (!typeValidation) {
      throw new Error('Type validation failed');
    }

    const engine = new ComparisonEngine();

    const option1Id = await engine.addOption({
      name: 'FastAPI',
      description: 'Python web framework',
      category: OptionCategory.API,
      attributes: {
        response_time: 120,
        pricing: 'free',
        documentation: 'excellent'
      }
    });

    const option2Id = await engine.addOption({
      name: 'Express.js',
      description: 'Node.js web framework',
      category: OptionCategory.API,
      attributes: {
        response_time: 180,
        pricing: 'free',
        documentation: 'good'
      }
    });

    const canCompare = engine.isComparisonAvailable();
    if (!canCompare) {
      throw new Error('Comparison should be available with 2+ options');
    }

    const constraintId = await engine.addConstraint({
      id: 'perf-constraint',
      criterion: 'response_time',
      requirement: {
        operator: 'lte',
        value: 200
      },
      priority: Priority.HIGH
    });

    const result = await engine.performComparison([option1Id, option2Id], [constraintId]);
    
    if (result.options.length !== 2) {
      throw new Error('Expected 2 options in results');
    }
    
    if (result.recommendations.length === 0) {
      throw new Error('Expected recommendations to be generated');
    }

    return {
      success: true,
      message: 'All tests passed successfully',
      results: {
        optionsAnalyzed: result.options.length,
        recommendationsGenerated: result.recommendations.length,
        processingTime: result.metadata.processingTime,
        topRecommendation: result.recommendations[0]?.optionId
      }
    };

  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
      results: null
    };
  }
}

export { simpleTest };