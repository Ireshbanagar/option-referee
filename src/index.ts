// Main entry point for the Option Referee system

export * from './types';
export * from './interfaces';

// Component exports
export { OptionParser } from './components/OptionParser';
export { ConstraintAnalyzer } from './components/ConstraintAnalyzer';
export { TradeoffCalculator } from './components/TradeoffCalculator';
export { ReportGenerator } from './components/ReportGenerator';
export { ComparisonEngine } from './components/ComparisonEngine';
export { InMemoryDataStore } from './components/DataStore';

// Utility exports
export { ValidationUtils } from './utils/validation';

// API server export
export { default as APIServer } from './api/server';

console.log('Option Referee system initialized');