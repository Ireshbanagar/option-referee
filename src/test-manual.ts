// Manual test script to validate the Option Referee implementation

import {
  ComparisonEngine,
  OptionParser,
  ConstraintAnalyzer,
  TradeoffCalculator,
  ReportGenerator,
  InMemoryDataStore,
  ValidationUtils
} from './index';

import {
  OptionCategory,
  Priority,
  ConstraintType,
  AudienceType
} from './types';

// Test data
const testOptions = [
  {
    name: 'FastAPI Service',
    description: 'High-performance Python API framework',
    category: OptionCategory.API,
    attributes: {
      response_time: 120,
      pricing: 'free',
      documentation_quality: 'excellent',
      learning_curve: 'medium',
      community_support: 'high'
    }
  },
  {
    name: 'Express.js API',
    description: 'Popular Node.js web framework',
    category: OptionCategory.API,
    attributes: {
      response_time: 180,
      pricing: 'free',
      documentation_quality: 'good',
      learning_curve: 'low',
      community_support: 'excellent'
    }
  },
  {
    name: 'Spring Boot API',
    description: 'Enterprise Java framework',
    category: OptionCategory.API,
    attributes: {
      response_time: 250,
      pricing: 'free',
      documentation_quality: 'excellent',
      learning_curve: 'high',
      community_support: 'excellent'
    }
  }
];

const testConstraints = [
  {
    id: 'performance-constraint',
    criterion: 'response_time',
    requirement: {
      operator: 'lte' as const,
      value: 200
    },
    priority: Priority.HIGHEST
  },
  {
    id: 'learning-constraint',
    criterion: 'learning_curve',
    requirement: {
      operator: 'eq' as const,
      value: 'low'
    },
    priority: Priority.HIGH
  },
  {
    id: 'community-constraint',
    criterion: 'community_support',
    requirement: {
      operator: 'eq' as const,
      value: 'excellent'
    },
    priority: Priority.MEDIUM
  }
];

async function runTests() {
  console.log('🧪 Starting Manual Tests for Option Referee\n');
  
  let testsPassed = 0;
  let testsTotal = 0;

  function test(name: string, testFn: () => boolean | Promise<boolean>) {
    testsTotal++;
    try {
      const result = testFn();
      const success = result instanceof Promise ? false : result; // Simplified for sync tests
      
      if (success) {
        console.log(`✅ ${name}`);
        testsPassed++;
      } else {
        console.log(`❌ ${name}`);
      }
    } catch (error) {
      console.log(`❌ ${name} - Error: ${error instanceof Error ? error.message : error}`);
    }
  }

  // Test 1: ValidationUtils
  console.log('📋 Testing ValidationUtils...');
  
  test('ValidationUtils.generateId creates unique IDs', () => {
    const id1 = ValidationUtils.generateId('test');
    const id2 = ValidationUtils.generateId('test');
    return id1 !== id2 && id1.startsWith('test-') && id2.startsWith('test-');
  });

  test('ValidationUtils.sanitizeString removes harmful characters', () => {
    const input = '<script>alert("test")</script>';
    const sanitized = ValidationUtils.sanitizeString(input);
    return !sanitized.includes('<') && !sanitized.includes('>');
  });

  // Test 2: OptionParser
  console.log('\n🔍 Testing OptionParser...');
  
  const optionParser = new OptionParser();
  
  test('OptionParser can parse valid option', () => {
    const parsed = optionParser.parseOption(testOptions[0]);
    return parsed.name === testOptions[0].name && 
           parsed.category === testOptions[0].category &&
           parsed.attributes.length > 0;
  });

  test('OptionParser validates options correctly', () => {
    const parsed = optionParser.parseOption(testOptions[0]);
    const validation = optionParser.validateOption(parsed);
    return validation.isValid;
  });

  test('OptionParser rejects invalid options', () => {
    const invalidOption = {
      name: '',
      description: '',
      category: OptionCategory.API,
      attributes: {}
    };
    const parsed = optionParser.parseOption(invalidOption);
    const validation = optionParser.validateOption(parsed);
    return !validation.isValid && validation.errors.length > 0;
  });

  // Test 3: ConstraintAnalyzer
  console.log('\n⚖️  Testing ConstraintAnalyzer...');
  
  const constraintAnalyzer = new ConstraintAnalyzer();
  
  test('ConstraintAnalyzer can convert user constraints', () => {
    const converted = constraintAnalyzer.convertUserConstraints(testConstraints);
    return converted.length === testConstraints.length && 
           converted[0].type === ConstraintType.PERFORMANCE;
  });

  test('ConstraintAnalyzer calculates weights correctly', () => {
    const constraints = constraintAnalyzer.convertUserConstraints(testConstraints);
    const weights = constraintAnalyzer.calculateWeights(constraints);
    const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
    return Math.abs(totalWeight - 1) < 0.01; // Should sum to approximately 1
  });

  // Test 4: TradeoffCalculator
  console.log('\n📊 Testing TradeoffCalculator...');
  
  const tradeoffCalculator = new TradeoffCalculator();
  const parsedOptions = testOptions.map(opt => optionParser.parseOption(opt));
  
  test('TradeoffCalculator can calculate tradeoffs', () => {
    const weights = { 'response_time': 0.5, 'learning_curve': 0.3, 'community_support': 0.2 };
    const matrix = tradeoffCalculator.calculateTradeoffs(parsedOptions, weights);
    return matrix.options.length === parsedOptions.length && 
           matrix.criteria.length > 0 &&
           matrix.scores.length === parsedOptions.length;
  });

  test('TradeoffCalculator generates explanations', () => {
    const weights = { 'response_time': 0.5, 'learning_curve': 0.3, 'community_support': 0.2 };
    const matrix = tradeoffCalculator.calculateTradeoffs(parsedOptions, weights);
    const explanations = tradeoffCalculator.generateTradeoffExplanations(matrix);
    return explanations.length > 0 && explanations[0].explanation.length > 0;
  });

  // Test 5: ComparisonEngine
  console.log('\n🚀 Testing ComparisonEngine...');
  
  const engine = new ComparisonEngine();
  
  test('ComparisonEngine starts with no comparison available', () => {
    return !engine.isComparisonAvailable();
  });

  // Add options to engine
  let optionIds: string[] = [];
  for (const option of testOptions) {
    try {
      const id = await engine.addOption(option);
      optionIds.push(id);
    } catch (error) {
      console.log(`Error adding option: ${error}`);
    }
  }

  test('ComparisonEngine enables comparison with 2+ options', () => {
    return engine.isComparisonAvailable() && engine.getOptions().length >= 2;
  });

  // Add constraints to engine
  let constraintIds: string[] = [];
  for (const constraint of testConstraints) {
    try {
      const id = await engine.addConstraint(constraint);
      constraintIds.push(id);
    } catch (error) {
      console.log(`Error adding constraint: ${error}`);
    }
  }

  test('ComparisonEngine stores constraints correctly', () => {
    return engine.getConstraints().length === testConstrai});ror);
', erh error:ailed witte f('❌ Test suierror
  console.(error => {
}).catch');
  }ed tests.ew the failevi r. Pleasedetectedome issues .log('\n❌ Sle   conso } else {
 se.');
 ady for ueferee is ren R Optioperational!ll systems o A\n✅ole.log('ons) {
    cif (success {
  ss =>cen(sucTests().the

runn');=\==================================('==ogle.l);
consoe'Testing Suitanual eferee - Mtion Rog('Ople.l test
consolf-executing};

// Se { runTests e
exportal usor potentiort f

// Exp
}testsTotal;assed === rn testsPetu  }

  rpeat(50));
log('─'.re   console.    
 ;
    });
ing}`) ${finde.log(`• consol  > {
   string) =g: h((findinacrEfokeyFindings.y.marveSumt.executi
    reporesult);omparisonR(conomparisnerateCenerator.ge= reportGrt t repo   consy:');
 Summarecutive log('\n📋 Exonsole.
    
    c);
    });}`.reasoning(`   ${reclogle.so
      con}%)`);Fixed(1).toscore * 100)(rec.: ${coren?.name} (S{optio`${i + 1}. $g(e.lo      consol
onId);== rec.optipt.id =t: any) => oons.find((opptiisonResult.o compar option =      const) => {
y, i: numberc: anrEach((re0, 3).folice(dations.senult.recommomparisonRes
    c:`);ndationsop Recomme.log(`\nTnsole   co});
    
 );
    t.name}` 1}. ${ope.log(`${i +ol cons {
     number) =>, i: t: anyh((opons.forEaclt.optisonResu compari:`);
   API options.length} optionsnResult.arisocomp ${zedg(`Analyconsole.lo
    ));
    repeat(50ole.log('─'. cons;
   esults:')🎯 Demo R\nsole.log('   con
 esult) {onRcomparisf (on
  icomparistual  acemo with

  // D }tion.');
  implementae review theiled. Pleasme tests faSo⚠️  og('nsole.l  co {
    } else
ctly.');rerking corstem is woeree sye Option Refs passed! Thl test('🎉 Allogsole.{
    contsTotal) sed === tesPas (tests);
  
  ifed(1)}%` 100).toFixstsTotal) *ed / tesPass((testate: ${ss Rccele.log(`Su consootal}`);
 stsTsed}/${tetsPases Passed: ${t`Testsg(sole.lo:');
  conSummaryst Results '\n📊 Teg(console.lo Summary
  
  //;
  });
nt.criterionconstrai== n =ed.criteriotriev&& re!== null eved return retri
    avedId);aint(sre.getConstrtoataS = await d retrieved;
    constonstraint)Constraint(ctaStore.saveait daedId = awsavst    conaints[0];
 tConstrtesnstraint =     const co) => {
 (, asyncnstraints' retrieve co save ande cantorst('DataS
  tee;
  });
ion.nam === optame.ntrieved rell &&d !== nutrieveurn re    ret
savedId);tOption(tore.geaSdatved = await  retrie  consttion);
  aveOption(opStore.sait datad = awsavedI
    const ns[0]);stOptioteseOption(ser.parptionParn = oconst optio {
    () => async ns',trieve optioe and resavcan DataStore ('test
  re();
  yDataStoew InMemoraStore = nonst dat
  
  caStore...'); Testing Date.log('\n💾  consolre
taStot 7: Da

  // Tes
  }
    });ontent;t.calRepor== technict !contenort.cutiveRep    exe     &&
     0 ent.length >contnicalReport.        tech   0 && 
   .length >.contentrtecutiveRepo exturn    re
  
      ICAL);Type.TECHNdienceeport, Auudience(rr.formatForAtoeportGenera= rReport echnical t      constE);
CUTIV.EXEypeceTAudien(report, nceForAudieator.formatenerrtGt = repoorept executiveR    cons
  onResult);mparisn(coomparisogenerateCator.tGenerpor= rert  const repo{
     >  () =iences',rent audiffeor d formats fatorportGener'Reest( t
   
;0;
    }).length > onsrecommendatirt. repo    
        ngth > 0 &&ledings.in.keyFveSummaryt.executi  repor         0 && 
  th > lengt.title.urn repor   ret
   sult);Reonrisrison(compaerateCompaenerator.genreportG report =  const => {
     ()n report',  comparisotor createsnera'ReportGe  test( {
  lt)surisonRe(compa if );
  
 erator(Gen= new ReportrtGenerator   const repo..');
  
ator.portGener Reing'\n📄 Testle.log(
  consotorrtGeneraepo: R 6  // Test });


 .length;ptionIdsh === ocores.lengtonResult.s    comparis &&
       th > 0dations.leng.recommennResult   compariso        
= null && esult !=sonRompariturn c {
    re, () =>ly'n successfulcomparisoorms ne perfisonEngiomparest('C
  }

  trror}`);arison: ${eng compor performig(`Erronsole.lo c
   rror) {(e} catch ds);
  ntItrai, consdsionIison(optarormCompperfait engine.sult = awparisonRey {
    coml;
  tr: any = nulltrisonResu
  let compaomparisonrform c  // Pe});

th;
  nts.leng