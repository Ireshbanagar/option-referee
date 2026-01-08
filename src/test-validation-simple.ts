// Simple validation test for specialized option types (compile-time check)

import { OptionParser } from './components/OptionParser';
import { OptionCategory, APIOption, CloudServiceOption, TechStackOption } from './types';
import { OptionInput } from './interfaces';

// This file validates that our specialized option types compile correctly
// and that the OptionParser can handle different option categories

function validateSpecializedTypes() {
  const parser = new OptionParser();

  // Test API Option Input
  const apiInput: OptionInput = {
    name: 'Test API',
    description: 'Test API description',
    category: OptionCategory.API,
    attributes: {
      responseTime: 100,
      price: 0.01,
      uptime: 99.9
    }
  };

  // Test Cloud Service Input
  const cloudInput: OptionInput = {
    name: 'Test Cloud Service',
    description: 'Test cloud service description',
    category: OptionCategory.CLOUD_SERVICE,
    attributes: {
      regions: 'us-east-1,us-west-2',
      pricing: 0.10,
      scalability: 9
    }
  };

  // Test Tech Stack Input
  const techInput: OptionInput = {
    name: 'Test Tech Stack',
    description: 'Test technology stack description',
    category: OptionCategory.TECH_STACK,
    attributes: {
      languages: 'JavaScript,TypeScript',
      frameworks: 'React,Node.js',
      learning_curve: 0.7
    }
  };

  // Parse options (compile-time validation)
  const apiOption = parser.parseOption(apiInput);
  const cloudOption = parser.parseOption(cloudInput);
  const techOption = parser.parseOption(techInput);

  // Type assertions to validate specialized types
  const typedApiOption = apiOption as APIOption;
  const typedCloudOption = cloudOption as CloudServiceOption;
  const typedTechOption = techOption as TechStackOption;

  // Validate that specialized properties exist (compile-time check)
  const apiHasEndpoints = 'endpoints' in typedApiOption;
  const apiHasPricing = 'pricing' in typedApiOption;
  const apiHasSLA = 'sla' in typedApiOption;
  const apiHasDocumentation = 'documentation' in typedApiOption;

  const cloudHasRegions = 'regions' in typedCloudOption;
  const cloudHasServices = 'services' in typedCloudOption;
  const cloudHasCompliance = 'compliance' in typedCloudOption;

  const techHasLanguages = 'languages' in typedTechOption;
  const techHasFrameworks = 'frameworks' in typedTechOption;
  const techHasEcosystem = 'ecosystem' in typedTechOption;
  const techHasLearningCurve = 'learningCurve' in typedTechOption;

  // Validation methods (compile-time check)
  const apiValidation = parser.validateOption(apiOption);
  const cloudValidation = parser.validateOption(cloudOption);
  const techValidation = parser.validateOption(techOption);

  // Metadata extraction (compile-time check)
  const apiMetadata = parser.extractMetadata(apiOption);
  const cloudMetadata = parser.extractMetadata(cloudOption);
  const techMetadata = parser.extractMetadata(techOption);

  return {
    compilationSuccess: true,
    apiOption: {
      hasSpecializedFields: apiHasEndpoints && apiHasPricing && apiHasSLA && apiHasDocumentation,
      validationPassed: apiValidation.isValid || apiValidation.errors.length === 0
    },
    cloudOption: {
      hasSpecializedFields: cloudHasRegions && cloudHasServices && cloudHasCompliance,
      validationPassed: cloudValidation.isValid || cloudValidation.errors.length === 0
    },
    techOption: {
      hasSpecializedFields: techHasLanguages && techHasFrameworks && techHasEcosystem && techHasLearningCurve,
      validationPassed: techValidation.isValid || techValidation.errors.length === 0
    }
  };
}

// Export for potential use
export { validateSpecializedTypes };