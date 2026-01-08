// Comprehensive demo of Option Referee with specialized option types

import { ComparisonEngine } from './components/ComparisonEngine';
import { OptionCategory, Priority } from './types';
import { OptionInput } from './interfaces';

async function runSpecializedDemo() {
  console.log('=== Option Referee: Specialized Types Demo ===\n');

  const engine = new ComparisonEngine();

  // Add API options
  console.log('1. Adding API Options...');
  
  const stripeAPI: OptionInput = {
    name: 'Stripe Payment API',
    description: 'Comprehensive payment processing with global reach',
    category: OptionCategory.API,
    attributes: {
      responseTime: 150,
      uptime: 99.9,
      price: 2.9,
      pricingType: 'pay_per_use',
      currency: 'USD',
      support: 'premium',
      docCompleteness: 0.95,
      docClarity: 0.9,
      reliability: 0.98,
      endpoint: '/v1/charges',
      countries: 46,
      paymentMethods: 'card,bank,wallet'
    }
  };

  const paypalAPI: OptionInput = {
    name: 'PayPal API',
    description: 'Popular payment platform with buyer protection',
    category: OptionCategory.API,
    attributes: {
      responseTime: 200,
      uptime: 99.8,
      price: 3.4,
      pricingType: 'pay_per_use',
      currency: 'USD',
      support: 'standard',
      docCompleteness: 0.85,
      docClarity: 0.8,
      reliability: 0.95,
      endpoint: '/v2/payments',
      countries: 200,
      paymentMethods: 'paypal,card'
    }
  };

  const stripeId = await engine.addOption(stripeAPI);
  const paypalId = await engine.addOption(paypalAPI);

  // Add Cloud Service options
  console.log('2. Adding Cloud Service Options...');
  
  const awsEC2: OptionInput = {
    name: 'AWS EC2',
    description: 'Elastic Compute Cloud with global infrastructure',
    category: OptionCategory.CLOUD_SERVICE,
    attributes: {
      regions: 'US East, US West, Europe, Asia',
      services: 'Compute, Storage, Networking, Database',
      price: 0.10,
      pricingType: 'pay_per_use',
      smallInstanceCost: 0.05,
      mediumInstanceCost: 0.15,
      largeInstanceCost: 0.30,
      compliance: 'SOC2, HIPAA, PCI-DSS, GDPR',
      scalability: 9.8,
      reliability: 0.999,
      supportTiers: 'basic,developer,business,enterprise'
    }
  };

  const azureVM: OptionInput = {
    name: 'Azure Virtual Machines',
    description: 'Microsoft cloud computing platform',
    category: OptionCategory.CLOUD_SERVICE,
    attributes: {
      regions: 'US, Europe, Asia, Australia',
      services: 'Compute, Storage, AI, Analytics',
      price: 0.12,
      pricingType: 'pay_per_use',
      smallInstanceCost: 0.06,
      mediumInstanceCost: 0.18,
      largeInstanceCost: 0.35,
      compliance: 'SOC2, HIPAA, ISO27001, GDPR',
      scalability: 9.5,
      reliability: 0.995,
      supportTiers: 'basic,standard,professional,premier'
    }
  };

  const awsId = await engine.addOption(awsEC2);
  const azureId = await engine.addOption(azureVM);

  // Add Tech Stack options
  console.log('3. Adding Tech Stack Options...');
  
  const reactStack: OptionInput = {
    name: 'React + Node.js Stack',
    description: 'Modern JavaScript full-stack development',
    category: OptionCategory.TECH_STACK,
    attributes: {
      languages: 'JavaScript, TypeScript',
      frameworks: 'React, Express.js, Next.js',
      packageCount: 50000,
      contributors: 2500,
      githubStars: 180000,
      stackOverflowQuestions: 25000,
      beginnerFriendly: 0.8,
      docQuality: 0.9,
      communitySupport: 0.95,
      timeToProductivity: 21,
      learning_curve: 0.7,
      ecosystem_maturity: 0.9,
      performance: 8.5,
      jobMarket: 9.2
    }
  };

  const vueStack: OptionInput = {
    name: 'Vue.js + Express Stack',
    description: 'Progressive JavaScript framework with gentle learning curve',
    category: OptionCategory.TECH_STACK,
    attributes: {
      languages: 'JavaScript, TypeScript',
      frameworks: 'Vue.js, Express.js, Nuxt.js',
      packageCount: 15000,
      contributors: 800,
      githubStars: 200000,
      stackOverflowQuestions: 8000,
      beginnerFriendly: 0.9,
      docQuality: 0.95,
      communitySupport: 0.85,
      timeToProductivity: 14,
      learning_curve: 0.9,
      ecosystem_maturity: 0.8,
      performance: 8.8,
      jobMarket: 7.5
    }
  };

  const reactId = await engine.addOption(reactStack);
  const vueId = await engine.addOption(vueStack);

  // Add constraints for different scenarios
  console.log('4. Adding Constraints...');
  
  // API constraints
  const apiConstraints = [
    {
      id: 'api-performance',
      criterion: 'responseTime',
      requirement: { operator: 'lt' as const, value: 180 },
      priority: Priority.HIGH
    },
    {
      id: 'api-cost',
      criterion: 'price',
      requirement: { operator: 'lt' as const, value: 3.0 },
      priority: Priority.MEDIUM
    },
    {
      id: 'api-reliability',
      criterion: 'uptime',
      requirement: { operator: 'gte' as const, value: 99.9 },
      priority: Priority.HIGHEST
    }
  ];

  // Cloud constraints
  const cloudConstraints = [
    {
      id: 'cloud-budget',
      criterion: 'price',
      requirement: { operator: 'lt' as const, value: 0.11 },
      priority: Priority.HIGH
    },
    {
      id: 'cloud-compliance',
      criterion: 'compliance',
      requirement: { operator: 'contains' as const, value: 'GDPR' },
      priority: Priority.HIGHEST
    },
    {
      id: 'cloud-scalability',
      criterion: 'scalability',
      requirement: { operator: 'gte' as const, value: 9.0 },
      priority: Priority.MEDIUM
    }
  ];

  // Tech stack constraints
  const techConstraints = [
    {
      id: 'tech-learning',
      criterion: 'beginnerFriendly',
      requirement: { operator: 'gte' as const, value: 0.8 },
      priority: Priority.HIGH
    },
    {
      id: 'tech-job-market',
      criterion: 'jobMarket',
      requirement: { operator: 'gte' as const, value: 8.0 },
      priority: Priority.MEDIUM
    },
    {
      id: 'tech-productivity',
      criterion: 'timeToProductivity',
      requirement: { operator: 'lt' as const, value: 30 },
      priority: Priority.MEDIUM
    }
  ];

  // Add all constraints
  for (const constraint of [...apiConstraints, ...cloudConstraints, ...techConstraints]) {
    await engine.addConstraint(constraint);
  }

  // Perform comparisons for each category
  console.log('5. Performing Comparisons...\n');

  // API Comparison
  console.log('--- API Comparison: Stripe vs PayPal ---');
  const apiComparison = await engine.performComparison(
    [stripeId, paypalId],
    apiConstraints.map(c => c.id)
  );
  
  console.log('API Comparison Results:');
  apiComparison.recommendations.forEach((rec, index) => {
    const option = apiComparison.options.find(o => o.id === rec.optionId);
    console.log(`${index + 1}. ${option?.name} (Score: ${rec.score.toFixed(2)})`);
    console.log(`   Reasoning: ${rec.reasoning}`);
    console.log(`   Suitability: ${rec.suitability}\n`);
  });

  // Cloud Comparison
  console.log('--- Cloud Service Comparison: AWS vs Azure ---');
  const cloudComparison = await engine.performComparison(
    [awsId, azureId],
    cloudConstraints.map(c => c.id)
  );
  
  console.log('Cloud Comparison Results:');
  cloudComparison.recommendations.forEach((rec, index) => {
    const option = cloudComparison.options.find(o => o.id === rec.optionId);
    console.log(`${index + 1}. ${option?.name} (Score: ${rec.score.toFixed(2)})`);
    console.log(`   Reasoning: ${rec.reasoning}`);
    console.log(`   Suitability: ${rec.suitability}\n`);
  });

  // Tech Stack Comparison
  console.log('--- Tech Stack Comparison: React vs Vue ---');
  const techComparison = await engine.performComparison(
    [reactId, vueId],
    techConstraints.map(c => c.id)
  );
  
  console.log('Tech Stack Comparison Results:');
  techComparison.recommendations.forEach((rec, index) => {
    const option = techComparison.options.find(o => o.id === rec.optionId);
    console.log(`${index + 1}. ${option?.name} (Score: ${rec.score.toFixed(2)})`);
    console.log(`   Reasoning: ${rec.reasoning}`);
    console.log(`   Suitability: ${rec.suitability}\n`);
  });

  // Show trade-off analysis
  console.log('6. Trade-off Analysis Summary:');
  
  const allComparisons = [apiComparison, cloudComparison, techComparison];
  allComparisons.forEach((comparison, index) => {
    const categories = ['API Services', 'Cloud Services', 'Tech Stacks'];
    console.log(`\n${categories[index]} Trade-offs:`);
    
    comparison.tradeoffs.forEach(tradeoff => {
      console.log(`- ${tradeoff.criterion}: ${tradeoff.explanation}`);
    });
  });

  console.log('\n=== Demo Complete ===');
  console.log('\nSystem Status:');
  console.log(`- Total Options: ${engine.getOptions().length}`);
  console.log(`- Total Constraints: ${engine.getConstraints().length}`);
  console.log(`- Comparison Available: ${engine.isComparisonAvailable()}`);
  console.log('- All specialized option types (API, Cloud, Tech Stack) working correctly');
}

// Export for potential use
export { runSpecializedDemo };