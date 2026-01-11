class DecisionAnalyzer {
    constructor() {
        this.apiUrl = 'http://localhost:3001/api';
        this.optionCount = 2;
        this.maxOptions = 5;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        document.getElementById('add-option').addEventListener('click', () => this.addOption());
        document.getElementById('analyze-btn').addEventListener('click', () => this.analyzeDecision());
    }

    addOption() {
        if (this.optionCount >= this.maxOptions) return;
        
        this.optionCount++;
        const container = document.getElementById('options-container');
        
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option-input';
        optionDiv.innerHTML = `
            <input type="text" placeholder="Option ${this.optionCount} name" class="option-name">
            <textarea placeholder="Description" class="option-description"></textarea>
            <div class="option-attributes">
                <select class="option-cost">
                    <option value="">Cost</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
                <select class="option-time">
                    <option value="">Time to Implement</option>
                    <option value="fast">Fast</option>
                    <option value="medium">Medium</option>
                    <option value="slow">Slow</option>
                </select>
                <select class="option-scalability">
                    <option value="">Scalability</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
                <select class="option-maintenance">
                    <option value="">Maintenance</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
                <select class="option-risk">
                    <option value="">Risk</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>
        `;
        
        container.appendChild(optionDiv);
        
        if (this.optionCount >= this.maxOptions) {
            document.getElementById('add-option').style.display = 'none';
        }
    }

    collectFormData() {
        const problem = document.getElementById('problem').value.trim();
        const constraints = this.parseConstraints(document.getElementById('constraints').value);
        const priorities = this.parsePriorities(document.getElementById('priorities').value);
        
        const optionInputs = document.querySelectorAll('.option-input');
        const options = [];
        
        optionInputs.forEach((optionDiv, index) => {
            const name = optionDiv.querySelector('.option-name').value.trim();
            const description = optionDiv.querySelector('.option-description').value.trim();
            
            if (name) {
                options.push({
                    name,
                    description,
                    cost: optionDiv.querySelector('.option-cost').value,
                    timeToImplement: optionDiv.querySelector('.option-time').value,
                    scalability: optionDiv.querySelector('.option-scalability').value,
                    maintenance: optionDiv.querySelector('.option-maintenance').value,
                    risk: optionDiv.querySelector('.option-risk').value
                });
            }
        });
        
        return { problem, options, constraints, priorities };
    }

    parseConstraints(constraintsText) {
        if (!constraintsText.trim()) return [];
        
        const constraints = [];
        const lines = constraintsText.split('\n');
        
        lines.forEach(line => {
            line = line.trim();
            if (line) {
                if (line.toLowerCase().includes('budget')) {
                    constraints.push({ type: 'budget', value: line });
                } else if (line.toLowerCase().includes('time') || line.toLowerCase().includes('deadline')) {
                    constraints.push({ type: 'timeline', value: line });
                } else {
                    constraints.push({ type: 'general', value: line });
                }
            }
        });
        
        return constraints;
    }

    parsePriorities(prioritiesText) {
        if (!prioritiesText.trim()) return [];
        
        return prioritiesText.split(',')
            .map(p => p.trim())
            .filter(p => p.length > 0);
    }

    async analyzeDecision() {
        const data = this.collectFormData();
        
        if (!data.problem) {
            alert('Please enter a problem statement');
            return;
        }
        
        if (data.options.length < 2) {
            alert('Please provide at least 2 options with names');
            return;
        }
        
        this.showLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            this.displayResults(result);
        } catch (error) {
            console.error('Analysis failed:', error);
            alert('Analysis failed. Please check if the backend server is running on port 3001.');
        } finally {
            this.showLoading(false);
        }
    }

    showLoading(show) {
        document.getElementById('loading').style.display = show ? 'block' : 'none';
        document.getElementById('analyze-btn').disabled = show;
        
        if (!show) {
            document.getElementById('results-section').style.display = 'block';
            document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
        }
    }

    displayResults(result) {
        this.displayComparison(result.options, result.recommendation.choice);
        this.displayRecommendation(result.recommendation);
    }

    displayComparison(options, recommendedChoice) {
        const grid = document.getElementById('comparison-grid');
        grid.innerHTML = '';
        
        options.forEach(option => {
            const isRecommended = option.option === recommendedChoice;
            
            const card = document.createElement('div');
            card.className = `option-card ${isRecommended ? 'recommended' : ''}`;
            
            card.innerHTML = `
                <div class="option-header">
                    <div class="option-title">${option.option}</div>
                    <div class="option-score">${option.score}/100</div>
                </div>
                
                <div class="pros-cons">
                    <div class="pros">
                        <h4>Pros</h4>
                        <ul>
                            ${option.pros.map(pro => `<li>${pro}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="cons">
                        <h4>Cons</h4>
                        <ul>
                            ${option.cons.map(con => `<li>${con}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                
                <div class="trade-offs">
                    <h4>Trade-offs</h4>
                    <ul>
                        ${option.tradeOffs.map(tradeOff => `<li>${tradeOff}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="when-not-to-use">
                    <h4>When NOT to use</h4>
                    <ul>
                        ${option.whenNotToUse.map(scenario => `<li>${scenario}</li>`).join('')}
                    </ul>
                </div>
            `;
            
            grid.appendChild(card);
        });
    }

    displayRecommendation(recommendation) {
        const recommendationDiv = document.getElementById('recommendation');
        
        recommendationDiv.innerHTML = `
            <h2>Final Recommendation</h2>
            <div class="choice">${recommendation.choice}</div>
            <div class="reasoning">${recommendation.reasoning}</div>
            <div class="confidence ${recommendation.confidence.toLowerCase()}">
                Confidence: ${recommendation.confidence}
            </div>
        `;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new DecisionAnalyzer();
});