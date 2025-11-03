// Also create a mock agent service for testing without actual LLM calls
// services/mockAgentService.js
class MockAgentService {
    constructor() {
        this.mockResponses = {
            love_relationship: [
                `Based on your birth chart analysis:

💫 Venus in your 7th house indicates a strong potential for meaningful relationships.

🌟 Current period (2024-2025) shows increased romantic opportunities, especially during spring months.

💝 Your chart suggests compatibility with partners who have strong Earth or Water elements.

Key Insights:
- Best months for romance: April, August, December
- Relationship strengths: Emotional intelligence, loyalty, communication
- Areas to work on: Patience in relationships, balancing independence with togetherness

Remember, astrology provides guidance, but your choices shape your destiny.`,

                `Love & Relationship Analysis:

🔮 Jupiter transiting your 5th house brings expansion in romantic matters.

✨ Moon's position suggests deep emotional connections are forming.

💌 Venus-Mars aspect indicates passionate encounters in the near future.

Predictions:
- Potential for new relationship: High (next 3-6 months)
- Marriage prospects: Favorable after October 2024
- Relationship challenges: Communication issues may arise in July

Focus on open communication and emotional availability for best results.`
            ],
            career_job: [
                `Career & Professional Analysis:

🌟 Saturn's position in your 10th house indicates strong career foundations being built.

💼 Mercury-Jupiter aspect suggests excellent communication and expansion opportunities.

📈 Current planetary transits favor job changes and promotions.

Key Predictions:
- Career growth: Steady progress, major breakthrough possible in Q3 2024
- Best months for job change: March, July, November
- Skill development: Focus on leadership and digital skills

Opportunities in technology, communication, and management sectors look promising.`,

                `Professional Path Analysis:

🎯 Mars in your 6th house shows strong work ethic and competitive edge.

🚀 Rahu's influence suggests unconventional career paths may bring success.

💡 Sun's position indicates leadership roles are within reach.

Career Forecast:
- Promotion chances: High (within 6-8 months)
- Business opportunities: Favorable for startups in tech/creative fields
- Challenges: Work-life balance needs attention in mid-2024

Stay focused on long-term goals while being open to unexpected opportunities.`
            ],
            health_wellness: [
                `Health & Wellness Insights:

🌿 Your 6th house ruler indicates generally good health with some caution needed.

⚡ Mars aspects suggest high energy but watch for stress-related issues.

🧘‍♂️ Moon's position recommends focus on mental wellness practices.

Health Predictions:
- Overall vitality: Good, peaks in spring and autumn
- Areas to monitor: Digestion, stress levels, sleep patterns
- Beneficial practices: Yoga, meditation, regular exercise routine

Prevention is key - maintain balanced diet and regular check-ups.`,

                `Wellness Analysis:

💪 Sun's strong position indicates robust constitution.

🌊 Water element dominance suggests emotional health impacts physical wellbeing.

🌱 Jupiter's transit promises healing and recovery if needed.

Health Forecast:
- Energy levels: Moderate to high, dips possible in winter months
- Immunity: Strong, boost with proper nutrition
- Mental health: Focus on stress management techniques

Regular exercise and mindfulness practices will enhance overall wellbeing.`
            ],
            finance_wealth: [
                `Financial & Wealth Analysis:

💰 Jupiter in your 2nd house indicates wealth accumulation opportunities.

📊 Venus-Mercury conjunction favors smart investments and financial planning.

🏦 Saturn's aspect suggests long-term financial stability through discipline.

Financial Predictions:
- Income growth: 15-20% increase possible in 2024
- Investment opportunities: Real estate and stocks look favorable
- Caution periods: Avoid major investments in February and September

Focus on diversification and long-term wealth building strategies.`,

                `Wealth Prospects Analysis:

💎 Your 11th house activation suggests multiple income sources.

📈 Rahu's position indicates sudden gains possible through technology sectors.

💵 Venus aspects show luxury purchases and financial comfort.

Financial Forecast:
- Savings potential: High, especially in Q2 and Q4
- Business ventures: Favorable for partnerships and collaborations
- Debt management: Good time to clear outstanding loans

Maintain balance between spending and saving for optimal results.`
            ],
            foreign_settlement: [
                `Foreign Travel & Settlement Analysis:

✈️ Rahu in 9th house strongly indicates foreign connections and travel.

🌍 Jupiter's aspect on 12th house suggests beneficial foreign stays.

🏠 Saturn's position shows potential for permanent settlement abroad.

Travel Predictions:
- Foreign travel chances: Very high in 2024-2025
- Best periods for travel: May-June, October-November
- Settlement prospects: Strong, especially in English-speaking countries

Educational or professional opportunities abroad look promising.`,

                `International Prospects Analysis:

🌐 Your 4th and 12th house connections indicate relocation possibilities.

🛫 Mercury-Rahu combination favors international business and education.

🌟 Venus aspects suggest comfortable living conditions abroad.

Foreign Opportunities:
- Work abroad: High chances, especially in tech and education sectors
- Study abroad: Excellent period for higher education overseas
- Immigration: Favorable period starts from mid-2024

Research thoroughly and prepare documentation in advance for smooth transitions.`
            ]
        };
    }

    async getResponse(agentName) {
        const responses = this.mockResponses[agentName];
        if (!responses) {
            return 'Agent not found';
        }
        // Return a random response from the available ones
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

module.exports = new MockAgentService();