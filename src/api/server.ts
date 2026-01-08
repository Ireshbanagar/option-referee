import express from 'express';
import { ComparisonEngine } from '../components/ComparisonEngine';
import { ReportGenerator } from '../components/ReportGenerator';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const comparisonEngine = new ComparisonEngine();
const reportGenerator = new ReportGenerator();
const comparisonResults = new Map<string, any>();

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.post('/api/options', async (req, res) => {
  try {
    const optionId = await comparisonEngine.addOption(req.body);
    res.status(201).json({ success: true, optionId });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to add option' });
  }
});

app.get('/api/options', (req, res) => {
  const options = comparisonEngine.getOptions();
  res.json({ success: true, options });
});

app.post('/api/constraints', async (req, res) => {
  try {
    const constraintId = await comparisonEngine.addConstraint(req.body);
    res.status(201).json({ success: true, constraintId });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to add constraint' });
  }
});

app.post('/api/compare', async (req, res) => {
  try {
    const { optionIds, constraintIds } = req.body;
    const result = await comparisonEngine.performComparison(optionIds, constraintIds);
    comparisonResults.set(result.id, result);
    res.json({ success: true, comparisonId: result.id, result });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to perform comparison' });
  }
});

app.get('/api/reports/:id', (req, res) => {
  const result = comparisonResults.get(req.params.id);
  if (!result) {
    return res.status(404).json({ error: 'Comparison not found' });
  }
  
  const report = reportGenerator.generateComparison(result);
  res.json({ success: true, report });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;