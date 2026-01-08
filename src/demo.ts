// Demo script showing how all components work together

import {
  ComparisonEngine,
  OptionParser,
  ReportGenerator,
  InMemoryDataStore,
  OptionCategory,
  Priority,
  AudienceType
} from './index';

async function runDemo() {
  console.log('🚀 Option Referee Demo Starting...\n');

  // Initialize the comparison engine
  const engine = new ComparisonEngine();
  const reportGenerator = new ReportGenerator();

  try {
    // Add some sample API options
    console.log('📝 Adding sample API options...');
    
    const apiOption1 = await engine.addOption({
      name: 'REST API Service A',
      description: 'High-performance REST API with excellent documentation',
      category: OptionCategory.API,
      attributes: {
        response_time: 150,
        pricing: 'freemium',
        documentation_quality: 'excellent',
        reliability: 0.99
      }
    });

    const apiOption2 = await engine.addOption({
      name: 'GraphQL API Service B',
      description: 'Modern GraphQL API with flexible querying',
      category: OptionCategory.API,
      attributes: {
        response_time: 200,
        pricing: 'subscription',
        documentation_quality: 'good',
        reliability: 0.95
      }
    });

    console.log(`✅ Added option: ${apiOption1}`);
    console.log(`✅ Added option: ${apiOption2}\n`);

    // Add some constraints
    console.log('🎯 Adding constraints...');
    
    const budgetConstraint = await engine.addConstraint({
      id: 'budget-constraint',
      criterion: 'cost',
      requirement: {
        operator: 'lte',
        value: 100
      },
      priority: Priority.HIGH
    });

    const performanceConstraint = await engine.addConstraint({
      id: 'performance-constraint',
      criterion: 'response_time',
      requirement: {
        operator: 'lte',
        value: 200
      },
      priority: Priority.HIGHEST
    });

    console.log(`✅ Added constraint: ${budgetConstraint}`);
    console.log(`✅ Added constraint: ${performanceConstraint}\n`);

    // Check if comparison is available
    console.log('🔍 Checking comparison availability...');
    const canCompare = engine.isComparisonAvailable();
    console.log(`Comparison available: ${canCompare ? '✅ Yes' : '❌ No'}\n`);

    if (canCompare) {
      // Perform comparison
      console.log('⚖️  Performing comparison...');
      const comparison = await engine.performComparison(
        [apiOption1, apiOption2],
        [budgetConstraint, performanceConstraint]
      );

      console.log(`✅ Comparison completed in ${comparison.metadata.processingTime}ms`);
      console.log(`📊 Analyzed ${comparison.options.length} options against ${comparison.constraints.length} constraints\n`);

      // Display results
      console.log('📈 Results Summary:');
      comparison.recommendations.forEach((rec, index) => {
        const option = comparison.options.find(opt => opt.id === rec.optionId);
        console.log(`${index + 1}. ${option?.name}`);
        console.log(`   Score: ${(rec.score * 100).toFixed(1)}%`);
        console.log(`   Suitability: ${rec.suitability}`);
        console.log(`   Reasoning: ${rec.reasoning}\n`);
      });

      // Generate report
      console.log('📄 Generating report...');
      const report = reportGenerator.generateComparison(comparison);
      const formattedReport = reportGenerator.formatForAudience(report, AudienceType.EXECUTIVE);

      console.log('📋 Executive Report:');
      console.log('─'.repeat(50));
      console.log(formattedReport.content);
      console.log('─'.repeat(50));

    } else {
      console.log('❌ Cannot perform comparison - need at least 2 options');
    }

    // Show system status
    console.log('\n📊 System Status:');
    const options = engine.getOptions();
    const constraints = engine.getConstraints();
    console.log(`Options: ${options.length}`);
    console.log(`Constraints: ${constraints.length}`);
    console.log(`Comparison Available: ${engine.isComparisonAvailable()}`);

  } catch (error) {
    console.error('❌ Demo failed:', error instanceof Error ? error.message : error);
  }

  console.log('\n🎉 Demo completed!');
}

// Run the demo if this file is executed directly
if (require.main === module) {
  runDemo().catch(console.error);
}

export { runDemo };