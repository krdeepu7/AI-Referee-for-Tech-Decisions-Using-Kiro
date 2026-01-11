# Decision Analyzer Tool

A structured decision-making tool that takes a problem and multiple options, then provides comprehensive analysis with pros/cons, trade-offs, and recommendations.

## Features

- **Input**: Problem statement, 2-5 options with attributes, constraints, and priorities
- **Output**: 
  - Side-by-side comparison of all options
  - Pros & cons for each option
  - Trade-off explanations
  - Final recommendation with reasoning
  - "When NOT to use" scenarios for each option

## Quick Start

### Backend Setup
```bash
cd Backend
npm install
npm start
```
Server runs on http://localhost:3001

### Frontend Setup
```bash
cd Frontend
npm install
npm start
```
Frontend runs on http://localhost:3000

## Usage

1. **Problem Statement**: Describe the decision you need to make
2. **Options**: Add 2-5 options with:
   - Name and description
   - Cost level (Low/Medium/High)
   - Implementation time (Fast/Medium/Slow)
   - Scalability (Low/Medium/High)
   - Maintenance effort (Low/Medium/High)
   - Risk level (Low/Medium/High)
3. **Constraints**: Budget limits, timeline requirements, etc.
4. **Priorities**: What matters most (cost, speed, reliability, etc.)
5. **Analyze**: Get structured comparison and recommendation

## Example Use Cases

- Technology stack selection
- Vendor evaluation
- Architecture decisions
- Process improvements
- Resource allocation
- Strategic planning

## API Endpoint

`POST /api/analyze`

Request body:
```json
{
  "problem": "Choose a database for our new application",
  "options": [
    {
      "name": "PostgreSQL",
      "description": "Open-source relational database",
      "cost": "low",
      "timeToImplement": "medium",
      "scalability": "high",
      "maintenance": "medium",
      "risk": "low"
    }
  ],
  "constraints": [
    {"type": "budget", "value": "Limited budget under $10k"}
  ],
  "priorities": ["reliability", "scalability"]
}
```

The tool provides objective analysis to help you make informed decisions with clear reasoning and confidence levels.