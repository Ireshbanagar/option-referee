import {
  ComparisonResult,
  AudienceType
} from '../types';
import {
  ReportGenerator as IReportGenerator,
  ComparisonReport,
  ExecutiveSummary,
  FormattedReport
} from '../interfaces';

export class ReportGenerator implements IReportGenerator {
  generateComparison(analysis: ComparisonResult): ComparisonReport {
    const executiveSummary = this.createExecutiveSummary(analysis);

    return {
      id: `report-${analysis.id}`,
      title: `Option Comparison Report`,
      executiveSummary,
      detailedAnalysis: {
        optionComparisons: [],
        constraintAnalysis: [],
        tradeoffAnalysis: []
      },
      recommendations: analysis.recommendations,
      appendices: [],
      metadata: {
        generatedAt: new Date(),
        version: '1.0.0',
        audience: AudienceType.TECHNICAL,
        inputParameters: analysis.metadata.inputParameters
      }
    };
  }

  createExecutiveSummary(analysis: ComparisonResult): ExecutiveSummary {
    return {
      keyFindings: [`Analyzed ${analysis.options.length} options`],
      topRecommendations: ['Top option identified'],
      criticalTradeoffs: ['Cost vs performance'],
      riskFactors: ['Consider long-term implications']
    };
  }

  formatForAudience(report: ComparisonReport, audience: AudienceType): FormattedReport {
    const content = `# ${report.title}

## Summary
${report.executiveSummary.keyFindings.join('\n')}

## Recommendations
${report.recommendations.map(r => `- ${r.optionId}: ${r.reasoning}`).join('\n')}
`;

    return {
      format: 'markdown',
      content,
      metadata: {
        ...report.metadata,
        audience
      }
    };
  }
}