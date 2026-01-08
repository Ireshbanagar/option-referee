// Validation utilities for Option Referee system

import {
  Option,
  OptionAttribute,
  UserConstraint,
  OptionCategory,
  Priority,
  AttributeValue,
  Range
} from '../types';
import { ValidationResult, ValidationError, ValidationWarning } from '../interfaces';

export class ValidationUtils {
  /**
   * Validates an Option object for completeness and correctness
   */
  static validateOption(option: Option): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Required field validation
    if (!option.id || option.id.trim() === '') {
      errors.push({
        field: 'id',
        message: 'Option ID is required and cannot be empty',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    if (!option.name || option.name.trim() === '') {
      errors.push({
        field: 'name',
        message: 'Option name is required and cannot be empty',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    if (!option.description || option.description.trim() === '') {
      errors.push({
        field: 'description',
        message: 'Option description is required and cannot be empty',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    // Category validation
    if (!Object.values(OptionCategory).includes(option.category)) {
      errors.push({
        field: 'category',
        message: `Invalid option category. Must be one of: ${Object.values(OptionCategory).join(', ')}`,
        code: 'INVALID_ENUM_VALUE'
      });
    }

    // Attributes validation
    if (!option.attributes || option.attributes.length === 0) {
      warnings.push({
        field: 'attributes',
        message: 'Option has no attributes defined',
        suggestion: 'Consider adding relevant attributes for better comparison analysis'
      });
    } else {
      option.attributes.forEach((attr, index) => {
        const attrErrors = this.validateAttribute(attr, `attributes[${index}]`);
        errors.push(...attrErrors);
      });
    }

    // Metadata validation
    if (!option.metadata) {
      errors.push({
        field: 'metadata',
        message: 'Option metadata is required',
        code: 'REQUIRED_FIELD_MISSING'
      });
    } else {
      if (!option.metadata.source || option.metadata.source.trim() === '') {
        errors.push({
          field: 'metadata.source',
          message: 'Metadata source is required',
          code: 'REQUIRED_FIELD_MISSING'
        });
      }

      if (!option.metadata.lastUpdated) {
        errors.push({
          field: 'metadata.lastUpdated',
          message: 'Metadata lastUpdated is required',
          code: 'REQUIRED_FIELD_MISSING'
        });
      }

      if (typeof option.metadata.reliability !== 'number' || 
          option.metadata.reliability < 0 || 
          option.metadata.reliability > 1) {
        errors.push({
          field: 'metadata.reliability',
          message: 'Metadata reliability must be a number between 0 and 1',
          code: 'INVALID_RANGE'
        });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validates an OptionAttribute
   */
  private static validateAttribute(attribute: OptionAttribute, fieldPath: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!attribute.name || attribute.name.trim() === '') {
      errors.push({
        field: `${fieldPath}.name`,
        message: 'Attribute name is required and cannot be empty',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    if (attribute.value === null || attribute.value === undefined) {
      errors.push({
        field: `${fieldPath}.value`,
        message: 'Attribute value is required',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    if (attribute.confidence !== undefined && 
        (typeof attribute.confidence !== 'number' || 
         attribute.confidence < 0 || 
         attribute.confidence > 1)) {
      errors.push({
        field: `${fieldPath}.confidence`,
        message: 'Attribute confidence must be a number between 0 and 1',
        code: 'INVALID_RANGE'
      });
    }

    return errors;
  }

  /**
   * Validates a UserConstraint object
   */
  static validateConstraint(constraint: UserConstraint): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Required field validation
    if (!constraint.id || constraint.id.trim() === '') {
      errors.push({
        field: 'id',
        message: 'Constraint ID is required and cannot be empty',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    if (!constraint.criterion || constraint.criterion.trim() === '') {
      errors.push({
        field: 'criterion',
        message: 'Constraint criterion is required and cannot be empty',
        code: 'REQUIRED_FIELD_MISSING'
      });
    }

    // Priority validation
    if (!Object.values(Priority).includes(constraint.priority)) {
      errors.push({
        field: 'priority',
        message: `Invalid priority. Must be one of: ${Object.values(Priority).join(', ')}`,
        code: 'INVALID_ENUM_VALUE'
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Generates a unique ID for options or constraints
   */
  static generateId(prefix: string = 'item'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${prefix}-${timestamp}-${random}`;
  }

  /**
   * Sanitizes string input by trimming whitespace and removing potentially harmful characters
   */
  static sanitizeString(input: string): string {
    if (typeof input !== 'string') return '';
    return input.trim().replace(/[<>]/g, '');
  }

  /**
   * Validates required fields for different option categories
   */
  static validateCategorySpecificFields(option: Option): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    switch (option.category) {
      case OptionCategory.API:
        this.validateAPISpecificFields(option, errors, warnings);
        break;
      case OptionCategory.CLOUD_SERVICE:
        this.validateCloudServiceSpecificFields(option, errors, warnings);
        break;
      case OptionCategory.TECH_STACK:
        this.validateTechStackSpecificFields(option, errors, warnings);
        break;
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  private static validateAPISpecificFields(option: Option, errors: ValidationError[], warnings: ValidationWarning[]): void {
    const requiredAttributes = ['response_time', 'pricing', 'documentation_quality'];
    const presentAttributes = option.attributes.map(attr => attr.name);
    
    requiredAttributes.forEach(required => {
      if (!presentAttributes.includes(required)) {
        warnings.push({
          field: 'attributes',
          message: `API option should include '${required}' attribute for better analysis`,
          suggestion: `Add ${required} attribute with appropriate value`
        });
      }
    });
  }

  private static validateCloudServiceSpecificFields(option: Option, errors: ValidationError[], warnings: ValidationWarning[]): void {
    const requiredAttributes = ['pricing', 'regions', 'scalability', 'compliance'];
    const presentAttributes = option.attributes.map(attr => attr.name);
    
    requiredAttributes.forEach(required => {
      if (!presentAttributes.includes(required)) {
        warnings.push({
          field: 'attributes',
          message: `Cloud service option should include '${required}' attribute for better analysis`,
          suggestion: `Add ${required} attribute with appropriate value`
        });
      }
    });
  }

  private static validateTechStackSpecificFields(option: Option, errors: ValidationError[], warnings: ValidationWarning[]): void {
    const requiredAttributes = ['learning_curve', 'community_support', 'ecosystem_maturity', 'performance'];
    const presentAttributes = option.attributes.map(attr => attr.name);
    
    requiredAttributes.forEach(required => {
      if (!presentAttributes.includes(required)) {
        warnings.push({
          field: 'attributes',
          message: `Technology stack option should include '${required}' attribute for better analysis`,
          suggestion: `Add ${required} attribute with appropriate value`
        });
      }
    });
  }
}