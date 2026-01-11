const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Decision analysis endpoint
app.post('/api/analyze', (req, res) => {
  try {
    const { problem, options, constraints, priorities } = req.body;
    
    if (!problem || !options || options.length < 2) {
      return res.status(400).json({ 
        error: 'Problem and at least 2 options are required' 
      });
    }

    const analysis = analyzeDecision(problem, options, constraints, priorities);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: 'Analysis failed' });
  }
});

function analyzeDecision(problem, options, constraints = [], priorities = []) {
  const analysisResults = options.map((option, index) => {
    const pros = generatePros(option, priorities);
    const cons = generateCons(option, constraints);
    const score = calculateScore(option, pros, cons, priorities);
    
    return {
      id: index + 1,
      option: option.name || `Option ${index + 1}`,
      description: option.description || '',
      pros,
      cons,
      score,
      tradeOffs: generateTradeOffs(option, constraints, priorities),
      whenNotToUse: generateWhenNotToUse(option, cons)
    };
  });

  // Sort by score (highest first)
  analysisResults.sort((a, b) => b.score - a.score);
  
  const recommendation = analysisResults[0];
  
  return {
    problem,
    options: analysisResults,
    comparison: generateComparison(analysisResults),
    recommendation: {
      choice: recommendation.option,
      reasoning: generateRecommendationReasoning(recommendation, analysisResults),
      confidence: calculateConfidence(analysisResults)
    }
  };
}

function generatePros(option, priorities) {
  const pros = [];
  
  // Cost effectiveness
  if (option.cost === 'low') pros.push('Cost-effective solution');
  if (option.cost === 'medium') pros.push('Reasonable cost-benefit ratio');
  
  // Implementation speed
  if (option.timeToImplement === 'fast') pros.push('Quick to implement');
  if (option.timeToImplement === 'medium') pros.push('Moderate implementation time');
  
  // Scalability
  if (option.scalability === 'high') pros.push('Highly scalable');
  if (option.scalability === 'medium') pros.push('Moderately scalable');
  
  // Maintenance
  if (option.maintenance === 'low') pros.push('Low maintenance overhead');
  if (option.maintenance === 'medium') pros.push('Manageable maintenance');
  
  // Risk level
  if (option.risk === 'low') pros.push('Low risk approach');
  if (option.risk === 'medium') pros.push('Balanced risk profile');
  
  // Add priority-based pros
  priorities.forEach(priority => {
    if (option[priority.toLowerCase()] === 'high') {
      pros.push(`Strong ${priority.toLowerCase()} performance`);
    }
  });
  
  return pros.length > 0 ? pros : ['Meets basic requirements'];
}

function generateCons(option, constraints) {
  const cons = [];
  
  // Cost issues
  if (option.cost === 'high') cons.push('High upfront cost');
  
  // Time issues
  if (option.timeToImplement === 'slow') cons.push('Long implementation timeline');
  
  // Scalability issues
  if (option.scalability === 'low') cons.push('Limited scalability');
  
  // Maintenance issues
  if (option.maintenance === 'high') cons.push('High maintenance burden');
  
  // Risk issues
  if (option.risk === 'high') cons.push('High risk of failure');
  
  // Constraint violations
  constraints.forEach(constraint => {
    if (constraint.type === 'budget' && option.cost === 'high') {
      cons.push(`Exceeds budget constraint of ${constraint.value}`);
    }
    if (constraint.type === 'timeline' && option.timeToImplement === 'slow') {
      cons.push(`May not meet timeline of ${constraint.value}`);
    }
  });
  
  return cons.length > 0 ? cons : ['No significant drawbacks identified'];
}

function calculateScore(option, pros, cons, priorities) {
  let score = 50; // Base score
  
  // Add points for pros
  score += pros.length * 10;
  
  // Subtract points for cons
  score -= cons.length * 8;
  
  // Priority bonuses
  priorities.forEach(priority => {
    const key = priority.toLowerCase();
    if (option[key] === 'high') score += 15;
    if (option[key] === 'medium') score += 8;
    if (option[key] === 'low') score -= 5;
  });
  
  return Math.max(0, Math.min(100, score));
}

function generateTradeOffs(option, constraints, priorities) {
  const tradeOffs = [];
  
  if (option.cost === 'low' && option.scalability === 'low') {
    tradeOffs.push('Lower cost comes at expense of scalability');
  }
  
  if (option.timeToImplement === 'fast' && option.risk === 'high') {
    tradeOffs.push('Faster implementation increases risk');
  }
  
  if (option.cost === 'high' && option.maintenance === 'low') {
    tradeOffs.push('Higher upfront cost reduces long-term maintenance');
  }
  
  return tradeOffs.length > 0 ? tradeOffs : ['No significant trade-offs identified'];
}

function generateWhenNotToUse(option, cons) {
  const scenarios = [];
  
  if (cons.some(con => con.includes('budget'))) {
    scenarios.push('When budget is strictly limited');
  }
  
  if (cons.some(con => con.includes('timeline'))) {
    scenarios.push('When time-to-market is critical');
  }
  
  if (cons.some(con => con.includes('scalability'))) {
    scenarios.push('When future growth is expected');
  }
  
  if (cons.some(con => con.includes('maintenance'))) {
    scenarios.push('When resources for ongoing maintenance are limited');
  }
  
  if (cons.some(con => con.includes('risk'))) {
    scenarios.push('When failure tolerance is low');
  }
  
  return scenarios.length > 0 ? scenarios : ['Generally applicable in most scenarios'];
}

function generateComparison(results) {
  return {
    summary: `Analyzed ${results.length} options with scores ranging from ${Math.min(...results.map(r => r.score))} to ${Math.max(...results.map(r => r.score))}`,
    topPerformers: results.slice(0, 2).map(r => ({
      option: r.option,
      score: r.score,
      keyStrength: r.pros[0] || 'Solid overall performance'
    }))
  };
}

function generateRecommendationReasoning(recommendation, allResults) {
  const reasons = [];
  
  reasons.push(`Highest overall score (${recommendation.score}/100)`);
  
  if (recommendation.pros.length > 0) {
    reasons.push(`Strong advantages: ${recommendation.pros.slice(0, 2).join(', ')}`);
  }
  
  if (recommendation.cons.length === 1 && recommendation.cons[0] === 'No significant drawbacks identified') {
    reasons.push('Minimal identified risks');
  }
  
  const scoreDiff = allResults.length > 1 ? recommendation.score - allResults[1].score : 0;
  if (scoreDiff > 15) {
    reasons.push('Clear performance advantage over alternatives');
  }
  
  return reasons.join('. ');
}

function calculateConfidence(results) {
  const topScore = results[0].score;
  const secondScore = results.length > 1 ? results[1].score : 0;
  const gap = topScore - secondScore;
  
  if (gap > 20) return 'High';
  if (gap > 10) return 'Medium';
  return 'Low';
}

app.listen(PORT, () => {
  console.log(`Decision analyzer server running on port ${PORT}`);
});