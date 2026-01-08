// Test script for Option Referee system
import { ComparisonEngine, OptionCategory, Priority } from './index';

async function testSystem(): Promise<void> {
  const engine = new ComparisonEngine();
  
  // Test 1: Add options
  const option1 = await engine.addOption({
    name: 'FastAPI',
    description: 'Python web framework',
    category: OptionCategory.API,
    attributes: {
      response_time: 120,
      pricing: 'free',
      documentation: 'excellent'
    }
  });

  const option2 = await engine.addOption({
    name: 'Express.js',
    description: 'Node.js web framework', 
    category: OptionCategory.API,
    attributes: {
      response_time: 180,
      pricing: 'free',
      documentation: 'good'
    }
  });

  // Test 2: Add constraint
  const constraint1 = await engine.addConstraint({
    id: 'perf-constraint',
    criterion: 'response_time',
    requirement: {
      operator: 'lte',
      value: 200
    },
    priority: Priority.HIGH
  });

  // Testem }; { testSystxport
e;
  }
}
failed'))t esr('Tt(new Erroecse.rejomiurn Pr
    ret
  } else {resolve(); Promise.rn
    retu 0) {length >ns.ommendatioecsult.r& re === 2 &ngths.leon(result.opti
  if date results
  // Valiint1]);
  tra[cons, ion2]n1, optison([optioormCompare.perfnginlt = await econst resuison
  rm compar 3: Perfo