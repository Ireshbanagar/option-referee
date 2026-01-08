// OptionParser component for ingesting and structuring option data

import {
  Option,
  OptionAttribute,
  OptionMetadata,
  OptionCategory,
  AttributeValue,
  APIOption,
  CloudServiceOption,
  TechStackOption,
  EndpointInfo,
  PricingModel,
  ServiceLevelAgreement,
  DocumentationQuality,
  Region,
  ServiceOffering,
  CloudPricingModel,
  ComplianceStandard,
  ProgrammingLanguage,
  Framework,
  EcosystemMetrics,
  LearningCurveAssessment
} from '../types';
import {
  OptionParser as IOptionParser,
  OptionInput,
  ParsedOption,
  ValidationResult
} from '../interfaces';
import { ValidationUtils } from '../utils/validation';

export class OptionParser implements IOptionParser {
  /**
   * Parses option input data into a structured Option object
   */
  parseOption(data: OptionInput): ParsedOption {
    // Generate ID if not provided
    const id = ValidationUtils.generateId('option');
    
    // Convert attributes from Record to OptionAttribute array
    const attributes: OptionAttribute[] = Object.entries(data.attributes).map(([name, value]) => ({
      name: ValidationUtils.sanitizeString(name),
      value: this.sanitizeAttributeValue(value),
      source: 'user_input'
    }));

    // Create metadata with defaults
    const metadata: OptionMetadata = {
      source: data.metadata?.source || 'user_input',
      lastUpdated: data.metadata?.lastUpdated || new Date(),
      reliability: data.metadata?.reliability || 0.8,
      tags: data.metadata?.tags || []
    };

    const baseOption: ParsedOption = {
      id,
      name: ValidationUtils.sanitizeString(data.name),
      description: ValidationUtils.sanitizeString(data.description),
      category: data.category,
      attributes,
      metadata
    };

    // Create specialized option based on category
    return this.createSpecializedOption(baseOption, data);
  }

  /**
   * Creates specialized option types based on category
   */
  private createSpecializedOption(baseOption: ParsedOption, data: OptionInput): ParsedOption {
    switch (data.category) {
      case OptionCategory.API:
        return this.createAPIOption(baseOption, data);
      case OptionCategory.CLOUD_SERVICE:
        return this.createCloudServiceOption(baseOption, data);
      case OptionCategory.TECH_STACK:
        return this.createTechStackOption(baseOption, data);
      default:
        return baseOption;
    }
  }

  /**
   * Creates an API-specific option with endpoint and service information
   */
  private createAPIOption(baseOption: ParsedOption, data: OptionInput): APIOption {
    const apiOption = baseOption as APIOption;
    
    // Extract API-specific data from attributes
    apiOption.endpoints = this.extractEndpoints(data.attributes);
    apiOption.pricing = this.extractPricing(data.attributes);
    apiOption.sla = this.extractSLA(data.attributes);
    apiOption.documentation = this.extractDocumentation(data.attributes);
    
    return apiOption;
  }

  /**
   * Creates a cloud service-specific option with regional and compliance information
   */
  private createCloudServiceOption(baseOption: ParsedOption, data: OptionInput): CloudServiceOption {
    const cloudOption = baseOption as CloudServiceOption;
    
    // Extract cloud-specific data from attributes
    cloudOption.regions = this.extractRegions(data.attributes);
    cloudOption.services = this.extractServices(data.attributes);
    cloudOption.pricing = this.extractCloudPricing(data.attributes);
    cloudOption.compliance = this.extractCompliance(data.attributes);
    
    return cloudOption;
  }

  /**
   * Creates a tech stack-specific option with language and framework information
   */
  private createTechStackOption(baseOption: ParsedOption, data: OptionInput): TechStackOption {
    const techOption = baseOption as TechStackOption;
    
    // Extract tech stack-specific data from attributes
    techOption.languages = this.extractLanguages(data.attributes);
    techOption.frameworks = this.extractFrameworks(data.attributes);
    techOption.ecosystem = this.extractEcosystem(data.attributes);
    techOption.learningCurve = this.extractLearningCurve(data.attributes);
    
    return techOption;
  }

  /**
   * Validates a parsed option for completeness and correctness
   */
  validateOption(option: ParsedOption): ValidationResult {
    // Use the validation utility for basic validation
    const basicValidation = ValidationUtils.validateOption(option);
    
    // Add category-specific validation
    const categoryValidation = ValidationUtils.validateCategorySpecificFields(option);
    
    // Combine results
    return {
      isValid: basicValidation.isValid && categoryValidation.isValid,
      errors: [...basicValidation.errors, ...categoryValidation.errors],
      warnings: [...basicValidation.warnings, ...categoryValidation.warnings]
    };
  }

  /**
   * Extracts and enriches metadata from a parsed option
   */
  extractMetadata(option: ParsedOption): OptionMetadata {
    const metadata = { ...option.metadata };
    
    // Enrich metadata based on option category and attributes
    metadata.tags = this.generateTags(option);
    
    // Calculate reliability score based on completeness
    metadata.reliability = this.calculateReliabilityScore(option);
    
    return metadata;
  }

  /**
   * Parses options from different input formats
   */
  parseFromJSON(jsonData: string): ParsedOption[] {
    try {
      const data = JSON.parse(jsonData);
      
      if (Array.isArray(data)) {
        return data.map(item => this.parseOption(item));
      } else {
        return [this.parseOption(data)];
      }
    } catch (error) {
      throw new Error(`Invalid JSON format: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Parses options from CSV-like format (simplified implementation)
   */
  parseFromCSV(csvData: string, category: OptionCategory): ParsedOption[] {
    const lines = csvData.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header row and one data row');
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const options: ParsedOption[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      
      if (values.length !== headers.length) {
        throw new Error(`Row ${i + 1} has ${values.length} values but expected ${headers.length}`);
      }

      const attributes: Record<string, AttributeValue> = {};
      let name = '';
      let description = '';

      headers.forEach((header, index) => {
        const value = values[index];
        
        if (header.toLowerCase() === 'name') {
          name = value;
        } else if (header.toLowerCase() === 'description') {
          description = value;
        } else {
          // Try to parse as number, otherwise keep as string
          const numValue = parseFloat(value);
          attributes[header] = isNaN(numValue) ? value : numValue;
        }
      });

      if (!name) {
        throw new Error(`Row ${i + 1} is missing required 'name' field`);
      }

      const optionInput: OptionInput = {
        name,
        description: description || `${category} option: ${name}`,
        category,
        attributes
      };

      options.push(this.parseOption(optionInput));
    }

    return options;
  }

  /**
   * Validates multiple options and returns a summary
   */
  validateMultipleOptions(options: ParsedOption[]): {
    validOptions: ParsedOption[];
    invalidOptions: { option: ParsedOption; validation: ValidationResult }[];
    summary: {
      total: number;
      valid: number;
      invalid: number;
      warnings: number;
    };
  } {
    const validOptions: ParsedOption[] = [];
    const invalidOptions: { option: ParsedOption; validation: ValidationResult }[] = [];
    let totalWarnings = 0;

    options.forEach(option => {
      const validation = this.validateOption(option);
      totalWarnings += validation.warnings.length;

      if (validation.isValid) {
        validOptions.push(option);
      } else {
        invalidOptions.push({ option, validation });
      }
    });

    return {
      validOptions,
      invalidOptions,
      summary: {
        total: options.length,
        valid: validOptions.length,
        invalid: invalidOptions.length,
        warnings: totalWarnings
      }
    };
  }

  /**
   * Sanitizes attribute values to ensure they're safe and properly typed
   */
  private sanitizeAttributeValue(value: AttributeValue): AttributeValue {
    if (typeof value === 'string') {
      return ValidationUtils.sanitizeString(value);
    }
    
    if (typeof value === 'number') {
      return isNaN(value) ? 0 : value;
    }
    
    if (typeof value === 'boolean') {
      return value;
    }
    
    // Handle Range objects
    if (typeof value === 'object' && value !== null && 'min' in value && 'max' in value) {
      return {
        min: typeof value.min === 'number' ? value.min : 0,
        max: typeof value.max === 'number' ? value.max : 0,
        unit: typeof value.unit === 'string' ? ValidationUtils.sanitizeString(value.unit) : undefined
      };
    }
    
    return value;
  }

  /**
   * Generates relevant tags based on option category and attributes
   */
  private generateTags(option: ParsedOption): string[] {
    const tags: string[] = [option.category];
    
    // Add tags based on attributes
    option.attributes.forEach(attr => {
      if (attr.name.includes('price') || attr.name.includes('cost')) {
        tags.push('pricing');
      }
      if (attr.name.includes('performance') || attr.name.includes('speed')) {
        tags.push('performance');
      }
      if (attr.name.includes('security') || attr.name.includes('compliance')) {
        tags.push('security');
      }
      if (attr.name.includes('scale') || attr.name.includes('capacity')) {
        tags.push('scalability');
      }
    });

    // Category-specific tags
    switch (option.category) {
      case OptionCategory.API:
        tags.push('integration', 'development');
        break;
      case OptionCategory.CLOUD_SERVICE:
        tags.push('infrastructure', 'hosting');
        break;
      case OptionCategory.TECH_STACK:
        tags.push('development', 'framework');
        break;
    }

    // Remove duplicates and return
    return [...new Set(tags)];
  }

  /**
   * Calculates a reliability score based on option completeness and data quality
   */
  private calculateReliabilityScore(option: ParsedOption): number {
    let score = 0.5; // Base score
    
    // Increase score for completeness
    if (option.name && option.name.length > 0) score += 0.1;
    if (option.description && option.description.length > 10) score += 0.1;
    if (option.attributes && option.attributes.length > 0) score += 0.1;
    if (option.attributes && option.attributes.length >= 3) score += 0.1;
    
    // Increase score for attribute quality
    const attributesWithConfidence = option.attributes.filter(attr => 
      attr.confidence !== undefined && attr.confidence > 0.7
    );
    if (attributesWithConfidence.length > 0) {
      score += 0.1 * (attributesWithConfidence.length / option.attributes.length);
    }

    // Ensure score is between 0 and 1
    return Math.min(1, Math.max(0, score));
  }
}

  // Specialized option type extraction methods

  /**
   * Extracts endpoint information for API options
   */
  private extractEndpoints(attributes: Record<string, AttributeValue>): EndpointInfo[] {
    const endpoints: EndpointInfo[] = [];
    
    // Look for endpoint-related attributes
    Object.entries(attributes).forEach(([key, value]) => {
      if (key.toLowerCase().includes('endpoint') && typeof value === 'string') {
        endpoints.push({
          path: value,
          method: 'GET', // Default method
          responseTime: this.getNumericAttribute(attributes, 'responseTime') || 100,
          reliability: this.getNumericAttribute(attributes, 'reliability') || 0.95
        });
      }
    });

    // If no specific endpoints found, create a default one
    if (endpoints.length === 0) {
      endpoints.push({
        path: '/api',
        method: 'GET',
        responseTime: this.getNumericAttribute(attributes, 'responseTime') || 100,
        reliability: this.getNumericAttribute(attributes, 'reliability') || 0.95
      });
    }

    return endpoints;
  }

  /**
   * Extracts pricing information
   */
  private extractPricing(attributes: Record<string, AttributeValue>): PricingModel {
    const baseCost = this.getNumericAttribute(attributes, 'price') || 
                     this.getNumericAttribute(attributes, 'cost') || 0;
    
    const pricingType = this.getStringAttribute(attributes, 'pricingType') || 'freemium';
    
    return {
      type: this.validatePricingType(pricingType),
      baseCost,
      currency: this.getStringAttribute(attributes, 'currency') || 'USD'
    };
  }

  /**
   * Extracts SLA information
   */
  private extractSLA(attributes: Record<string, AttributeValue>): ServiceLevelAgreement {
    return {
      uptime: this.getNumericAttribute(attributes, 'uptime') || 99.9,
      responseTime: this.getNumericAttribute(attributes, 'responseTime') || 100,
      support: this.getStringAttribute(attributes, 'support') || 'community'
    };
  }

  /**
   * Extracts documentation quality metrics
   */
  private extractDocumentation(attributes: Record<string, AttributeValue>): DocumentationQuality {
    return {
      completeness: this.getNumericAttribute(attributes, 'docCompleteness') || 0.8,
      clarity: this.getNumericAttribute(attributes, 'docClarity') || 0.8,
      examples: this.getNumericAttribute(attributes, 'docExamples') || 0.7,
      maintenance: this.getNumericAttribute(attributes, 'docMaintenance') || 0.8
    };
  }

  /**
   * Extracts region information for cloud services
   */
  private extractRegions(attributes: Record<string, AttributeValue>): Region[] {
    const regions: Region[] = [];
    const regionStr = this.getStringAttribute(attributes, 'regions');
    
    if (regionStr) {
      const regionNames = regionStr.split(',').map(r => r.trim());
      regionNames.forEach(name => {
        regions.push({
          name,
          code: name.toLowerCase().replace(/\s+/g, '-'),
          latency: this.getNumericAttribute(attributes, `${name}Latency`) || 50
        });
      });
    }

    // Default region if none specified
    if (regions.length === 0) {
      regions.push({
        name: 'US East',
        code: 'us-east-1',
        latency: 50
      });
    }

    return regions;
  }

  /**
   * Extracts service offerings for cloud providers
   */
  private extractServices(attributes: Record<string, AttributeValue>): ServiceOffering[] {
    const services: ServiceOffering[] = [];
    const serviceStr = this.getStringAttribute(attributes, 'services');
    
    if (serviceStr) {
      const serviceNames = serviceStr.split(',').map(s => s.trim());
      serviceNames.forEach(name => {
        services.push({
          name,
          type: 'compute', // Default type
          features: []
        });
      });
    }

    return services;
  }

  /**
   * Extracts cloud-specific pricing model
   */
  private extractCloudPricing(attributes: Record<string, AttributeValue>): CloudPricingModel {
    const basePricing = this.extractPricing(attributes);
    
    return {
      ...basePricing,
      computeCosts: {
        'small': this.getNumericAttribute(attributes, 'smallInstanceCost') || 0.1,
        'medium': this.getNumericAttribute(attributes, 'mediumInstanceCost') || 0.2,
        'large': this.getNumericAttribute(attributes, 'largeInstanceCost') || 0.4
      },
      storageCosts: {
        'standard': this.getNumericAttribute(attributes, 'standardStorageCost') || 0.02,
        'premium': this.getNumericAttribute(attributes, 'premiumStorageCost') || 0.05
      },
      networkCosts: {
        'ingress': this.getNumericAttribute(attributes, 'ingressCost') || 0,
        'egress': this.getNumericAttribute(attributes, 'egressCost') || 0.09
      }
    };
  }

  /**
   * Extracts compliance standards
   */
  private extractCompliance(attributes: Record<string, AttributeValue>): ComplianceStandard[] {
    const standards: ComplianceStandard[] = [];
    const complianceStr = this.getStringAttribute(attributes, 'compliance');
    
    if (complianceStr) {
      const standardNames = complianceStr.split(',').map(s => s.trim());
      standardNames.forEach(name => {
        standards.push({
          name,
          certified: true,
          level: 'full'
        });
      });
    }

    return standards;
  }

  /**
   * Extracts programming languages for tech stacks
   */
  private extractLanguages(attributes: Record<string, AttributeValue>): ProgrammingLanguage[] {
    const languages: ProgrammingLanguage[] = [];
    const langStr = this.getStringAttribute(attributes, 'languages');
    
    if (langStr) {
      const langNames = langStr.split(',').map(l => l.trim());
      langNames.forEach(name => {
        languages.push({
          name,
          version: this.getStringAttribute(attributes, `${name}Version`) || 'latest',
          popularity: this.getNumericAttribute(attributes, `${name}Popularity`) || 0.5
        });
      });
    }

    return languages;
  }

  /**
   * Extracts frameworks for tech stacks
   */
  private extractFrameworks(attributes: Record<string, AttributeValue>): Framework[] {
    const frameworks: Framework[] = [];
    const frameworkStr = this.getStringAttribute(attributes, 'frameworks');
    
    if (frameworkStr) {
      const frameworkNames = frameworkStr.split(',').map(f => f.trim());
      frameworkNames.forEach(name => {
        frameworks.push({
          name,
          version: this.getStringAttribute(attributes, `${name}Version`) || 'latest',
          maturity: this.getNumericAttribute(attributes, `${name}Maturity`) || 0.8,
          communitySize: this.getNumericAttribute(attributes, `${name}Community`) || 1000
        });
      });
    }

    return frameworks;
  }

  /**
   * Extracts ecosystem metrics for tech stacks
   */
  private extractEcosystem(attributes: Record<string, AttributeValue>): EcosystemMetrics {
    return {
      packageCount: this.getNumericAttribute(attributes, 'packageCount') || 1000,
      activeContributors: this.getNumericAttribute(attributes, 'contributors') || 100,
      githubStars: this.getNumericAttribute(attributes, 'githubStars') || 1000,
      stackOverflowQuestions: this.getNumericAttribute(attributes, 'stackOverflowQuestions') || 500
    };
  }

  /**
   * Extracts learning curve assessment for tech stacks
   */
  private extractLearningCurve(attributes: Record<string, AttributeValue>): LearningCurveAssessment {
    return {
      beginnerFriendly: this.getNumericAttribute(attributes, 'beginnerFriendly') || 0.7,
      documentationQuality: this.getNumericAttribute(attributes, 'docQuality') || 0.8,
      communitySupport: this.getNumericAttribute(attributes, 'communitySupport') || 0.8,
      timeToProductivity: this.getNumericAttribute(attributes, 'timeToProductivity') || 30
    };
  }

  // Helper methods for attribute extraction

  /**
   * Safely extracts a numeric attribute value
   */
  private getNumericAttribute(attributes: Record<string, AttributeValue>, key: string): number | null {
    const value = attributes[key];
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? null : parsed;
    }
    return null;
  }

  /**
   * Safely extracts a string attribute value
   */
  private getStringAttribute(attributes: Record<string, AttributeValue>, key: string): string | null {
    const value = attributes[key];
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }
    return null;
  }

  /**
   * Validates and normalizes pricing type
   */
  private validatePricingType(type: string): 'free' | 'freemium' | 'subscription' | 'pay_per_use' {
    const normalizedType = type.toLowerCase();
    if (['free', 'freemium', 'subscription', 'pay_per_use'].includes(normalizedType)) {
      return normalizedType as 'free' | 'freemium' | 'subscription' | 'pay_per_use';
    }
    return 'freemium'; // Default fallback
  }