import User from '../models/User.js';

// Universal Search - Search across experts, startups, and VCs with multi-field matching
export const universalSearch = async (req, res) => {
  try {
    const { query, type = 'all', sortBy = 'relevance' } = req.query;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ 
        message: 'Search query is required',
        experts: [],
        startups: [],
        vcs: []
      });
    }

    const searchRegex = new RegExp(query.trim(), 'i'); // Case-insensitive regex
    const results = { experts: [], startups: [], vcs: [] };

    // Search Experts
    if (type === 'all' || type === 'experts') {
      const expertQuery = {
        role: 'expert',
        $or: [
          { name: searchRegex },
          { username: searchRegex },
          { skills: { $in: [searchRegex] } },
          { domains: { $in: [searchRegex] } },
          { interests: { $in: [searchRegex] } },
          { experienceField: searchRegex },
          { about: searchRegex },
          { jobTitle: searchRegex },
          { bio: searchRegex }
        ]
      };

      results.experts = await User.find(expertQuery)
        .select('name username email profilePicture skills domains interests experienceField about jobTitle location createdAt')
        .limit(20)
        .lean();
    }

    // Search Startups
    if (type === 'all' || type === 'startups') {
      const startupQuery = {
        role: 'startup',
        $or: [
          { name: searchRegex },
          { username: searchRegex },
          { industry: searchRegex },
          { domain: { $in: [searchRegex] } },
          { problemStatement: searchRegex },
          { description: searchRegex },
          { workTags: { $in: [searchRegex] } },
          { about: searchRegex },
          { bio: searchRegex }
        ]
      };

      results.startups = await User.find(startupQuery)
        .select('name username email logo industry domain problemStatement description workTags about location createdAt')
        .limit(20)
        .lean();
    }

    // Search VCs
    if (type === 'all' || type === 'vcs') {
      const vcQuery = {
        role: 'vc',
        $or: [
          { name: searchRegex },
          { username: searchRegex },
          { investmentSectors: { $in: [searchRegex] } },
          { fundingStage: { $in: [searchRegex] } },
          { about: searchRegex },
          { bio: searchRegex },
          { portfolio: searchRegex },
          { experience: searchRegex },
          { location: searchRegex }
        ]
      };

      results.vcs = await User.find(vcQuery)
        .select('name username email logo investmentSectors fundingStage about experience fundingRange location portfolio website createdAt')
        .limit(20)
        .lean();
    }

    // Apply sorting
    const applySorting = (users) => {
      if (sortBy === 'latest') {
        return users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (sortBy === 'name') {
        return users.sort((a, b) => a.name.localeCompare(b.name));
      }
      // Default: relevance (by name match priority, then username)
      return users.sort((a, b) => {
        const aNameMatch = a.name.toLowerCase().includes(query.toLowerCase());
        const bNameMatch = b.name.toLowerCase().includes(query.toLowerCase());
        if (aNameMatch && !bNameMatch) return -1;
        if (!aNameMatch && bNameMatch) return 1;
        return a.name.localeCompare(b.name);
      });
    };

    results.experts = applySorting(results.experts);
    results.startups = applySorting(results.startups);
    results.vcs = applySorting(results.vcs);

    // Calculate total results
    const totalResults = results.experts.length + results.startups.length + results.vcs.length;

    res.status(200).json({
      success: true,
      query,
      totalResults,
      experts: results.experts,
      startups: results.startups,
      vcs: results.vcs
    });

  } catch (error) {
    console.error('Universal search error:', error);
    res.status(500).json({ 
      message: 'Error performing search',
      error: error.message,
      experts: [],
      startups: [],
      vcs: []
    });
  }
};

// Quick search suggestions (autocomplete)
export const searchSuggestions = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(200).json({ suggestions: [] });
    }

    const searchRegex = new RegExp(`^${query.trim()}`, 'i');

    // Get name suggestions from all users
    const nameSuggestions = await User.find({
      name: searchRegex
    })
    .select('name role')
    .limit(5)
    .lean();

    // Get skill/domain/industry suggestions
    const skillSuggestions = await User.aggregate([
      {
        $match: {
          $or: [
            { skills: searchRegex },
            { domains: searchRegex },
            { industry: searchRegex },
            { investmentSectors: searchRegex }
          ]
        }
      },
      { $limit: 10 }
    ]);

    const suggestions = [
      ...nameSuggestions.map(u => ({ type: 'name', value: u.name, role: u.role })),
      ...Array.from(new Set(
        skillSuggestions.flatMap(u => [
          ...(u.skills || []),
          ...(u.domains || []),
          u.industry,
          ...(u.investmentSectors || [])
        ].filter(s => s && searchRegex.test(s)))
      )).slice(0, 5).map(s => ({ type: 'tag', value: s }))
    ];

    res.status(200).json({ suggestions: suggestions.slice(0, 10) });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({ 
      message: 'Error fetching suggestions',
      suggestions: []
    });
  }
};
