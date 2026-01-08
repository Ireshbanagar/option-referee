// Test script for specialized option types functionality

import { OptionParser } from './components/OptionParser';
import { OptionCategory } from './types';
import { OptionInput } from './interfaces';

async function testSpecializedOptions() {
  console.log('=== Testing Specialized Option Types ===\n');
  
  const parser = new OptionParser();

  // Test API Option
  console.log('1. Testing API Option Creation:');
  const apiInput: OptionInput = {
    name: 'Stripe Payment API',
    description: 'Payment processing API with comprehensive features',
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
      docExamples: 0.85,
      reliability: 0.98,
      endpoint: '/v1/charges'
    }
  };

  const apiOption = parser.parseOption(apiInput);
  console.log('API Option created:', {
    id: apiOption.id,
    name: apiOption.name,
    category: apiOption.category,
    hasEndpoints: 'endpoints' in apiOption,
    hasPricing: 'pricing' in apiOption,
    hasSLA: 'sla' in apiOption,
    hasDocumentation: 'documentation' in apiOption
  });

  const apiValidation = parser.validateOption(apiOption);
  console.log('API Validation:', {
    isValid: apiValidation.isValid,
    errorCount: apiValidation.errors.length,
    warningCount: apiValidation.warnings.length
  });

  // Test Cloud Service Option
  console.log('\n2. Testing Cloud Service Option Creation:');
  const cloudInput: OptionInput = {
    name: 'AWS EC2',
    description: 'Elastic Compute Cloud service for scalable computing',
    category: OptionCategory.CLOUD_SERVICE,
    attributes: {
      regions: 'US East, US West, Europe',
      services: 'Compute, Storage, Networking',
      price: 0.10,
      pricingType: 'pay_per_use',
      smallInstanceCost: 0.05,
      mediumInstanceCost: 0.15,
      largeInstanceCost: 0.30,
      standardStorageCost: 0.023,
      premiumStorageCost: 0.045,
      compliance: 'SOC2, HIPAA, PCI-DSS',
      scalability: 9.5,
      reliability: 0.999
    }
  };

  const cloudOption = parser.parseOption(cloudInput);
  console.log('Cloud Service Option created:', {
    id: cloudOption.id,
    name: cloudOption.name,
    category: cloudOption.category,
    hasRegions: 'regions' in cloudOption,
    hasServices: 'services' in cloudOption,
    hasCloudPricing: 'pricing' in cloudOption && 'computeCosts' in (cloudOption as any).pricing,
    hasCompliance: 'compliance' in cloudOption
  });

  const cloudValidation = parser.validateOption(cloudOption);
  console.log('Cloud Service Validation:', {
    isValid: cloudValidation.isValid,
    errorCount: cloudValidation.errors.length,
    warningCount: cloudValidation.warnings.length
  });

  // Test Tech Stack Option
  console.log('\n3. Testing Tech Stack Option Creation:');
  const techInput: OptionInput = {
    name: 'React + Node.js Stack',
    description: 'Modern JavaScript full-stack development framework',
    category: OptionCategory.TECH_STACK,
    attributes: {
      languages: 'JavaScript, TypeScript',
      frameworks: 'React, Express.js',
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
      performance: 8.5
    }
  };

  const techOption = parser.parseOption(techInput);
  console.log('Tech Stack Option created:', {
    id: techOption.id,
    name: techOption.name,
    category: techOption.category,
    hasLanguages: 'languages' in techOption,
    hasFrameworks: 'frameworks' in techOption,
    hasEcosystem: 'ecosystem' in techOption,
    hasLearningCurve: 'learningCurve' in techOption
  });

  const techValidation = parser.validateOption(techOption);
  console.log('Tech Stack Validation:', {
    isValid: techValidation.isValid,
    errorCount: techValidation.errors.length,
    warningCount: techValidation.warnings.length
  });

  // Test CSV parsing with different categories
  console.log('\n4. Testing CSV Parsing for API Options:');
  const csvData = `name,description,responseTime,price,uptime
Twilio SMS API,SMS messaging service,200,0.0075,99.95
SendGrid Email API,Email delivery service,150,0.0006,99.9
Mailgun API,Email automation platform,180,0.0008,99.8`;

  try {
    const csvOptions = parser.parseFromCSV(csvData, OptionCategory.API);
    console.log('CSV Parsing successful:', {
      optionCount: csvOptions.length,
      firstOption: csvOptions[0].name,
      hasSpecializedFields: 'endpoints' in csvOptions[0]
    });
  } catch (error) {
    console.error('CSV Parsing failed:', error instanceof Error ? error.message : 'Unknown error');
  }

  // Test validation of multiple options
  console.log('\n5. Testing Multiple Option Validation:');
  const allOptions = [apiOption, cloudOption, techOption];
  const multiValidation = parser.validateMultipleOptions(allOptions);
  
  console.log('Multiple Options Validation Summary:', {
    total: multiValidation.summary.total,
    valid: multiValidation.summary.valid,
    invalid: multiValidation.summary.invalid,
    warnings: multiValidation.summary.warnings
  });

  console.log('\n=== Specialized Option Types Test Complete ===');
}

// Run the test
testSpecializedOptions().catch(console.error);