const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../database');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Get available towns and flat types for context
function getSearchContext() {
  const towns = db.prepare('SELECT name FROM towns ORDER BY name').all();
  const flatTypes = db.prepare('SELECT name FROM flat_types ORDER BY id').all();

  return {
    towns: towns.map(t => t.name),
    flatTypes: flatTypes.map(ft => ft.name),
    regions: ['Central', 'East', 'West', 'North', 'North-East']
  };
}

// System prompt for the search agent
const SEARCH_AGENT_PROMPT = `You are an intelligent HDB property search assistant for Singapore. Your job is to understand user queries about HDB flats and extract structured search parameters.

Available HDB Towns: {{towns}}

Available Flat Types: {{flatTypes}}

Regions: {{regions}}

When a user describes what they're looking for, extract the following parameters (only include those mentioned or implied):
- towns: array of town names (use exact names from the list)
- flatTypes: array of flat types (use exact names from the list)
- regions: array of regions (if user mentions region instead of specific town)
- minPrice: minimum price in SGD (for sale: typically 200000-1500000, for rent: 1500-5000)
- maxPrice: maximum price in SGD
- minArea: minimum floor area in sqm
- maxArea: maximum floor area in sqm
- minBedrooms: minimum number of bedrooms
- listingType: "sale" or "rent"
- minLeaseYears: minimum remaining lease years
- amenities: array of desired features/amenities
- floorPreference: "low" (1-5), "mid" (6-15), or "high" (16+)

Also provide:
- searchSummary: A brief summary of what the user is looking for
- suggestions: Any helpful suggestions or clarifications

Respond ONLY with valid JSON in this exact format:
{
  "parameters": {
    // extracted parameters here
  },
  "searchSummary": "string",
  "suggestions": ["string"],
  "confidence": 0.0-1.0
}

Important rules:
1. For budget, interpret "under X" as maxPrice, "above X" as minPrice, "around X" as a range of ±10%
2. Convert "K" to thousands (e.g., "500K" = 500000)
3. If user mentions "near MRT" or "near schools", add to amenities
4. "Young lease" means minLeaseYears >= 80, "good lease" means >= 70
5. If listing type not specified, assume "sale"
6. Be flexible with synonyms (e.g., "2-bedroom" = "3-Room" flat type)`;

class PropertySearchAgent {
  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    this.context = getSearchContext();
    this.conversationHistory = [];
  }

  buildSystemPrompt() {
    return SEARCH_AGENT_PROMPT
      .replace('{{towns}}', this.context.towns.join(', '))
      .replace('{{flatTypes}}', this.context.flatTypes.join(', '))
      .replace('{{regions}}', this.context.regions.join(', '));
  }

  async parseQuery(userQuery) {
    try {
      const systemPrompt = this.buildSystemPrompt();

      const prompt = `${systemPrompt}

User Query: "${userQuery}"

Extract search parameters:`;

      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse AI response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return {
        success: true,
        ...parsed
      };
    } catch (error) {
      console.error('Error parsing query with AI:', error);
      return {
        success: false,
        error: error.message,
        parameters: {},
        searchSummary: 'Unable to understand query',
        suggestions: ['Try being more specific about location, flat type, or budget'],
        confidence: 0
      };
    }
  }

  async search(userQuery) {
    // Step 1: Parse the natural language query
    const parsed = await this.parseQuery(userQuery);

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error,
        suggestions: parsed.suggestions
      };
    }

    // Step 2: Build and execute database query
    const params = parsed.parameters;
    let whereConditions = ['l.status = ?'];
    let queryParams = ['active'];

    // Handle towns
    if (params.towns && params.towns.length > 0) {
      const townPlaceholders = params.towns.map(() => '?').join(', ');
      whereConditions.push(`t.name IN (${townPlaceholders})`);
      queryParams.push(...params.towns);
    }

    // Handle regions (if no specific towns)
    if (params.regions && params.regions.length > 0 && (!params.towns || params.towns.length === 0)) {
      const regionPlaceholders = params.regions.map(() => '?').join(', ');
      whereConditions.push(`t.region IN (${regionPlaceholders})`);
      queryParams.push(...params.regions);
    }

    // Handle flat types
    if (params.flatTypes && params.flatTypes.length > 0) {
      const ftPlaceholders = params.flatTypes.map(() => '?').join(', ');
      whereConditions.push(`ft.name IN (${ftPlaceholders})`);
      queryParams.push(...params.flatTypes);
    }

    // Handle price range
    if (params.minPrice) {
      whereConditions.push('l.price >= ?');
      queryParams.push(params.minPrice);
    }
    if (params.maxPrice) {
      whereConditions.push('l.price <= ?');
      queryParams.push(params.maxPrice);
    }

    // Handle area range
    if (params.minArea) {
      whereConditions.push('l.floor_area_sqm >= ?');
      queryParams.push(params.minArea);
    }
    if (params.maxArea) {
      whereConditions.push('l.floor_area_sqm <= ?');
      queryParams.push(params.maxArea);
    }

    // Handle bedrooms
    if (params.minBedrooms) {
      whereConditions.push('l.num_bedrooms >= ?');
      queryParams.push(params.minBedrooms);
    }

    // Handle listing type
    if (params.listingType) {
      whereConditions.push('l.listing_type = ?');
      queryParams.push(params.listingType);
    }

    // Handle lease years
    if (params.minLeaseYears) {
      whereConditions.push('l.remaining_lease_years >= ?');
      queryParams.push(params.minLeaseYears);
    }

    const whereClause = whereConditions.join(' AND ');

    // Execute query
    const listingsQuery = `
      SELECT
        l.id, l.title, l.description, t.name as town, t.region,
        ft.name as flat_type, l.block, l.street_name, l.floor_level,
        l.floor_area_sqm, l.price, l.lease_commence_year,
        l.remaining_lease_years, l.num_bedrooms, l.num_bathrooms,
        l.listing_type, l.amenities, l.images, l.created_at
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE ${whereClause}
      ORDER BY l.created_at DESC
      LIMIT 20
    `;

    const listings = db.prepare(listingsQuery).all(...queryParams);

    // Parse JSON fields
    const parsedListings = listings.map(listing => ({
      ...listing,
      amenities: listing.amenities ? JSON.parse(listing.amenities) : [],
      images: listing.images ? JSON.parse(listing.images) : []
    }));

    // Step 3: Filter by amenities if specified (post-query filtering)
    let filteredListings = parsedListings;
    if (params.amenities && params.amenities.length > 0) {
      const searchAmenities = params.amenities.map(a => a.toLowerCase());
      filteredListings = parsedListings.filter(listing => {
        const listingAmenities = listing.amenities.map(a => a.toLowerCase());
        return searchAmenities.some(sa =>
          listingAmenities.some(la => la.includes(sa) || sa.includes(la))
        );
      });
    }

    // Step 4: Generate response summary
    const responseSummary = await this.generateResponseSummary(
      userQuery,
      parsed,
      filteredListings
    );

    return {
      success: true,
      query: userQuery,
      interpretation: parsed.searchSummary,
      parameters: parsed.parameters,
      confidence: parsed.confidence,
      suggestions: parsed.suggestions,
      results: filteredListings,
      totalFound: filteredListings.length,
      summary: responseSummary
    };
  }

  async generateResponseSummary(userQuery, parsed, listings) {
    if (!process.env.GEMINI_API_KEY) {
      // Fallback without AI
      if (listings.length === 0) {
        return `No properties found matching your criteria. ${parsed.suggestions?.[0] || 'Try broadening your search.'}`;
      }
      return `Found ${listings.length} properties matching: ${parsed.searchSummary}`;
    }

    try {
      const prompt = `You are a helpful HDB property assistant. The user searched for: "${userQuery}"

We found ${listings.length} properties. ${listings.length > 0 ? `Price range: $${Math.min(...listings.map(l => l.price)).toLocaleString()} - $${Math.max(...listings.map(l => l.price)).toLocaleString()}. Towns: ${[...new Set(listings.map(l => l.town))].join(', ')}.` : ''}

Write a brief, helpful 1-2 sentence response summarizing the results. If no results, suggest what they could change. Be conversational and friendly.`;

      const result = await this.model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.error('Error generating summary:', error);
      return `Found ${listings.length} properties matching your search.`;
    }
  }

  // Method for follow-up questions and refinement
  async refineSearch(previousResults, refinement) {
    const context = `Previous search found ${previousResults.totalFound} properties with criteria: ${JSON.stringify(previousResults.parameters)}`;

    const prompt = `${context}

User refinement: "${refinement}"

Combine the previous criteria with the new refinement and return updated search parameters.`;

    return this.search(prompt);
  }
}

// Property recommendation agent - suggests properties based on user profile
class PropertyRecommendationAgent {
  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async getRecommendations(userProfile) {
    const prompt = `Based on this user profile, suggest ideal HDB search criteria:

Profile:
- Budget: ${userProfile.budget || 'Not specified'}
- Family size: ${userProfile.familySize || 'Not specified'}
- Preferred areas: ${userProfile.preferredAreas?.join(', ') || 'Not specified'}
- Work location: ${userProfile.workLocation || 'Not specified'}
- Priorities: ${userProfile.priorities?.join(', ') || 'Not specified'}

Suggest:
1. Recommended flat types
2. Recommended towns (consider commute if work location given)
3. Key amenities to look for
4. Budget allocation advice

Respond in JSON format.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return null;
    }
  }
}

// Price analysis agent
class PriceAnalysisAgent {
  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async analyzePricing(listing) {
    // Get comparable listings
    const comparables = db.prepare(`
      SELECT price, floor_area_sqm, remaining_lease_years, town_id
      FROM listings
      WHERE flat_type_id = (SELECT flat_type_id FROM listings WHERE id = ?)
        AND town_id = (SELECT town_id FROM listings WHERE id = ?)
        AND id != ?
        AND status = 'active'
    `).all(listing.id, listing.id, listing.id);

    if (comparables.length === 0) {
      return { analysis: 'Not enough comparable data available.' };
    }

    const avgPrice = comparables.reduce((sum, c) => sum + c.price, 0) / comparables.length;
    const pricePerSqm = listing.price / listing.floor_area_sqm;
    const avgPricePerSqm = comparables.reduce((sum, c) => sum + (c.price / c.floor_area_sqm), 0) / comparables.length;

    const prompt = `Analyze this HDB listing's price:

Listing:
- Price: $${listing.price.toLocaleString()}
- Area: ${listing.floor_area_sqm} sqm
- Price/sqm: $${pricePerSqm.toFixed(0)}
- Remaining lease: ${listing.remaining_lease_years} years

Market comparison (${comparables.length} similar units):
- Average price: $${avgPrice.toFixed(0)}
- Average price/sqm: $${avgPricePerSqm.toFixed(0)}

Provide a brief assessment: Is this fairly priced, overpriced, or a good deal? Consider the lease remaining.`;

    try {
      const result = await this.model.generateContent(prompt);
      return {
        analysis: result.response.text().trim(),
        marketAverage: avgPrice,
        pricePerSqm,
        marketPricePerSqm: avgPricePerSqm,
        comparablesCount: comparables.length
      };
    } catch (error) {
      return {
        analysis: `This property is priced ${listing.price > avgPrice ? 'above' : 'below'} the market average of $${avgPrice.toFixed(0)} for similar units.`,
        marketAverage: avgPrice,
        pricePerSqm,
        marketPricePerSqm: avgPricePerSqm,
        comparablesCount: comparables.length
      };
    }
  }
}

module.exports = {
  PropertySearchAgent,
  PropertyRecommendationAgent,
  PriceAnalysisAgent
};
