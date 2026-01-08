# Option Referee

A decision support tool that compares options and explains trade-offs to help users make informed choices.

## Overview

The Option Referee implements Multi-Criteria Decision Analysis (MCDA) principles to provide structured comparisons with contextual analysis, pros/cons, and trade-off explanations. Unlike traditional recommendation systems that provide single "best" answers, the Referee presents comprehensive comparisons that help users understand the implications of their choices.

## Features

- **Multi-Option Comparison**: Compare APIs, cloud services, technology stacks, and other options
- **Constraint-Based Analysis**: Define your specific requirements and priorities
- **Trade-off Identification**: Understand the implications of choosing one option over another
- **Contextual Recommendations**: Get advice tailored to your specific situation
- **Comprehensive Reports**: Generate detailed analysis reports for stakeholders
- **RESTful API**: Complete API for integration with other systems

## Supported Option Types

The Option Referee supports three specialized option types with category-specific attributes and validation:

### API Options
- **Endpoint Information**: Response times, reliability metrics, and API paths
- **Pricing Models**: Free, freemium, subscription, or pay-per-use structures
- **Service Level Agreements**: Uptime guarantees, response time commitments, and support levels
- **Documentation Quality**: Completeness, clarity, examples, and maintenance scores

### Cloud Service Options
- **Regional Availability**: Geographic regions, latency metrics, and data center locations
- **Service Offerings**: Compute, storage, networking, and specialized services
- **Pricing Structure**: Instance costs, storage fees, and network charges
- **Compliance Standards**: Security certifications and regulatory compliance

### Technology Stack Options
- **Programming Languages**: Language versions, popularity metrics, and ecosystem size
- **Frameworks**: Framework maturity, community size, and version information
- **Ecosystem Metrics**: Package counts, contributor activity, and community engagement
- **Learning Curve**: Beginner-friendliness, documentation quality, and time to productivity

Each option type includes specialized parsing, validation, and analysis tailored to its specific domain.

## Quick Start

### Installation

```bash
npm install
```

### Run Demo

```bash
npm run demo
```

### Start API Server

```bash
npm run server
```

The server will start on `http://localhost:3000`

### Development

```bash
# Build the project
npm run build

# Run in development mode
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm test:watch

# Generate test coverage
npm test:coverage
```

## API Endpoints

### Options Management
- `POST /api/options` - Add a new option
- `GET /api/options` - Get all options

### Constraints Management
- `POST /api/constraints` - Add a new constraint
- `GET /api/constraints` - Get all constraints

### Comparison
- `POST /api/compare` - Perform comparison analysis
- `GET /api/reports/:id` - Generate formatted report

### System
- `GET /health` - Health check
- `GET /api/status` - System status

## Usage Example

```typescript
import { ComparisonEngine, OptionCategory, Priority } from 'option-referee';

const engine = new ComparisonEngine();

// Add options
await engine.addOption({
  name: 'API Service A',
  description: 'High-performance REST API',
  category: OptionCategory.API,
  attributes: {
    response_time: 150,
    pricing: 'freemium',
    documentation_quality: 'excellent'
  }
});

// Add constraints
await engine.addConstraint({
  id: 'performance-constraint',
  criterion: 'response_time',
  requirement: { operator: 'lte', value: 200 },
  priority: Priority.HIGH
});

// Perform comparison
const result = await engine.performComparison(optionIds, constraintIds);
console.log(result.recommendations);
```

## Architecture

The system follows a modular architecture with clear separation of concerns:

- **Option Parser**: Ingests and validates option data with specialized type support
- **Constraint Analyzer**: Evaluates constraints and identifies conflicts
- **Trade-off Calculator**: Implements MCDA algorithms for comparison
- **Report Generator**: Creates structured comparison reports
- **Comparison Engine**: Orchestrates the analysis workflow
- **Data Store**: Manages persistent storage (in-memory for MVP)

## Testing Status

✅ **All Core Components Implemented and Working:**

- **ComparisonEngine**: Core orchestration and workflow management
- **OptionParser**: Input validation, multi-format parsing, and specialized option type support
- **ConstraintAnalyzer**: Constraint evaluation and conflict detection
- **TradeoffCalculator**: MCDA algorithms and trade-off analysis
- **ReportGenerator**: Multi-audience report formatting
- **DataStore**: In-memory persistence layer
- **API Server**: RESTful endpoints with error handling
- **ValidationUtils**: Comprehensive validation including category-specific rules

✅ **Specialized Option Types Completed:**

- **API Options**: Endpoint parsing, pricing models, SLA extraction, documentation metrics
- **Cloud Service Options**: Regional data, service offerings, cloud pricing, compliance standards
- **Technology Stack Options**: Language/framework extraction, ecosystem metrics, learning curve assessment

✅ **Core Functionality Verified:**

1. **Option Management**: Successfully parses and validates all option types
2. **Constraint Processing**: Handles priorities and conflict detection
3. **Comparison Analysis**: Performs multi-criteria decision analysis
4. **Report Generation**: Creates executive summaries and detailed reports
5. **Specialized Type Support**: Category-specific parsing and validation working correctly

🎯 **System Status**: Complete MVP ready for production use with full specialized option type support.

## Development Status

This project implements a complete MVP of the Option Referee system. All core requirements have been implemented and the system is ready for use.

### Completed Tasks

- ✅ Project structure and core interfaces
- ✅ Core data models and validation
- ✅ **Specialized option types (API, Cloud, TechStack)** - **NEWLY COMPLETED**
- ✅ Option Parser component with multi-format support
- ✅ Constraint Analyzer with conflict detection
- ✅ Trade-off Calculator with MCDA algorithms
- ✅ Comparison Engine orchestration
- ✅ Report Generator with multi-audience support
- ✅ API Gateway and REST endpoints
- ✅ Data persistence layer
- ✅ Integration and end-to-end functionality

### Ready for Production

The Option Referee system is now complete with all specialized option types implemented and tested. The system can handle API comparisons, cloud service evaluations, and technology stack assessments with category-specific parsing, validation, and analysis.

## License

MIT