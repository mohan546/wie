/**
 * Recommendation Utility Functions
 * Calculates similarity scores between user profiles
 */

/**
 * Calculate Jaccard similarity between two arrays
 * @param {Array} arr1 - First array
 * @param {Array} arr2 - Second array
 * @returns {number} - Similarity score (0-1)
 */
export const calculateJaccardSimilarity = (arr1, arr2) => {
  if (!arr1 || !arr2 || arr1.length === 0 || arr2.length === 0) {
    return 0;
  }

  const set1 = new Set(arr1.map(item => item.toLowerCase()));
  const set2 = new Set(arr2.map(item => item.toLowerCase()));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
};

/**
 * Calculate skill match score between expert and startup work
 * @param {Array} expertSkills - Expert's skills
 * @param {Array} requiredSkills - Required skills for work
 * @returns {number} - Match score (0-1)
 */
export const calculateSkillMatchScore = (expertSkills, requiredSkills) => {
  if (!expertSkills || !requiredSkills || requiredSkills.length === 0) {
    return 0;
  }

  const expertSkillsLower = expertSkills.map(s => s.toLowerCase());
  const requiredSkillsLower = requiredSkills.map(s => s.toLowerCase());
  
  const matchingSkills = requiredSkillsLower.filter(skill => 
    expertSkillsLower.includes(skill)
  );
  
  return matchingSkills.length / requiredSkillsLower.length;
};

/**
 * Calculate domain/industry match score
 * @param {Array} userDomains - User's domains
 * @param {Array} targetDomains - Target domains
 * @returns {number} - Match score (0-1)
 */
export const calculateDomainMatchScore = (userDomains, targetDomains) => {
  return calculateJaccardSimilarity(userDomains, targetDomains);
};

/**
 * Calculate investment sector match for VCs
 * @param {Array} vcSectors - VC's investment sectors
 * @param {Array} startupDomains - Startup's domains/industries
 * @returns {number} - Match score (0-1)
 */
export const calculateInvestmentMatchScore = (vcSectors, startupDomains) => {
  return calculateJaccardSimilarity(vcSectors, startupDomains);
};

/**
 * Calculate overall recommendation score with weights
 * @param {Object} scores - Object containing different score types
 * @param {Object} weights - Weights for each score type
 * @returns {number} - Weighted average score (0-1)
 */
export const calculateWeightedScore = (scores, weights) => {
  let totalWeight = 0;
  let weightedSum = 0;

  Object.keys(scores).forEach(key => {
    if (weights[key] !== undefined && scores[key] !== undefined) {
      weightedSum += scores[key] * weights[key];
      totalWeight += weights[key];
    }
  });

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
};

/**
 * Recommend startups for experts based on skills and domains
 * @param {Object} expert - Expert user object
 * @param {Array} startups - Array of startup users
 * @param {Array} workTasks - Array of work tasks posted by startups
 * @param {number} threshold - Minimum match score (default: 0.6)
 * @returns {Array} - Sorted array of recommended startups with scores
 */
export const recommendStartupsForExpert = (expert, startups, workTasks, threshold = 0.6) => {
  const recommendations = [];

  startups.forEach(startup => {
    // Find work tasks posted by this startup
    const startupWorks = workTasks.filter(
      work => work.createdBy.toString() === startup._id.toString() && work.status === 'Open'
    );

    if (startupWorks.length === 0) return;

    // Calculate average skill match across all open works
    let totalSkillScore = 0;
    let workCount = 0;

    startupWorks.forEach(work => {
      if (work.skillsRequired && work.skillsRequired.length > 0) {
        const skillScore = calculateSkillMatchScore(expert.skills, work.skillsRequired);
        totalSkillScore += skillScore;
        workCount++;
      }
    });

    const avgSkillScore = workCount > 0 ? totalSkillScore / workCount : 0;

    // Calculate domain match
    const domainScore = calculateDomainMatchScore(expert.domains || [], startup.domains || []);

    // Calculate overall score with weights
    const overallScore = calculateWeightedScore(
      { skill: avgSkillScore, domain: domainScore },
      { skill: 0.7, domain: 0.3 }
    );

    if (overallScore >= threshold) {
      recommendations.push({
        profile: startup,
        matchScore: overallScore,
        skillMatchScore: avgSkillScore,
        domainMatchScore: domainScore,
        openWorkCount: startupWorks.length,
        reason: `${Math.round(overallScore * 100)}% match - ${workCount} open positions matching your skills`
      });
    }
  });

  // Sort by match score descending
  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
};

/**
 * Recommend experts for startups based on required skills
 * @param {Object} startup - Startup user object
 * @param {Array} experts - Array of expert users
 * @param {number} threshold - Minimum match score (default: 0.7)
 * @returns {Array} - Sorted array of recommended experts with scores
 */
export const recommendExpertsForStartup = (startup, experts, threshold = 0.7) => {
  const recommendations = [];

  // Extract required skills from startup's domains and industry
  const requiredSkills = startup.requiredSkills || startup.domains || [];

  experts.forEach(expert => {
    if (!expert.skills || expert.skills.length === 0) return;

    // Calculate skill match
    const skillScore = calculateJaccardSimilarity(expert.skills, requiredSkills);

    // Calculate domain match
    const domainScore = calculateDomainMatchScore(expert.domains || [], startup.domains || []);

    // Calculate experience bonus (if available)
    const experienceBonus = expert.experience > 2 ? 0.1 : 0;

    // Overall score
    const overallScore = Math.min(
      calculateWeightedScore(
        { skill: skillScore, domain: domainScore },
        { skill: 0.8, domain: 0.2 }
      ) + experienceBonus,
      1
    );

    if (overallScore >= threshold) {
      recommendations.push({
        profile: expert,
        matchScore: overallScore,
        skillMatchScore: skillScore,
        domainMatchScore: domainScore,
        reason: `${Math.round(overallScore * 100)}% match - ${expert.skills.length} relevant skills`
      });
    }
  });

  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
};

/**
 * Recommend VCs for startups based on investment sectors and funding needs
 * @param {Object} startup - Startup user object
 * @param {Array} vcs - Array of VC users
 * @param {number} threshold - Minimum match score (default: 0.6)
 * @returns {Array} - Sorted array of recommended VCs with scores
 */
export const recommendVCsForStartup = (startup, vcs, threshold = 0.6) => {
  const recommendations = [];

  vcs.forEach(vc => {
    if (!vc.investmentSectors || vc.investmentSectors.length === 0) return;

    // Calculate investment sector match
    const sectorScore = calculateInvestmentMatchScore(
      vc.investmentSectors,
      startup.domains || startup.industryRelated || []
    );

    // Calculate company size/stage match (if VC has preferences)
    let stageScore = 0.5; // Default neutral
    if (vc.preferredCompanySize && startup.companySize) {
      stageScore = vc.preferredCompanySize.toLowerCase() === startup.companySize.toLowerCase() ? 1 : 0.3;
    }

    // Calculate overall score
    const overallScore = calculateWeightedScore(
      { sector: sectorScore, stage: stageScore },
      { sector: 0.8, stage: 0.2 }
    );

    if (overallScore >= threshold) {
      recommendations.push({
        profile: vc,
        matchScore: overallScore,
        sectorMatchScore: sectorScore,
        stageMatchScore: stageScore,
        reason: `${Math.round(overallScore * 100)}% match - Invests in ${vc.investmentSectors.join(', ')}`
      });
    }
  });

  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
};

/**
 * Recommend startups for VCs based on investment preferences
 * @param {Object} vc - VC user object
 * @param {Array} startups - Array of startup users
 * @param {number} threshold - Minimum match score (default: 0.7)
 * @returns {Array} - Sorted array of recommended startups with scores
 */
export const recommendStartupsForVC = (vc, startups, threshold = 0.7) => {
  const recommendations = [];

  if (!vc.investmentSectors || vc.investmentSectors.length === 0) {
    return recommendations;
  }

  startups.forEach(startup => {
    // Calculate investment sector match
    const sectorScore = calculateInvestmentMatchScore(
      vc.investmentSectors,
      startup.domains || startup.industryRelated || []
    );

    // Calculate company size/stage match
    let stageScore = 0.5; // Default
    if (vc.preferredCompanySize && startup.companySize) {
      stageScore = vc.preferredCompanySize.toLowerCase() === startup.companySize.toLowerCase() ? 1 : 0.3;
    }

    // Calculate overall score
    const overallScore = calculateWeightedScore(
      { sector: sectorScore, stage: stageScore },
      { sector: 0.8, stage: 0.2 }
    );

    if (overallScore >= threshold) {
      recommendations.push({
        profile: startup,
        matchScore: overallScore,
        sectorMatchScore: sectorScore,
        stageMatchScore: stageScore,
        reason: `${Math.round(overallScore * 100)}% match - ${startup.companySize || 'Startup'} in ${(startup.domains || []).join(', ')}`
      });
    }
  });

  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
};

export default {
  calculateJaccardSimilarity,
  calculateSkillMatchScore,
  calculateDomainMatchScore,
  calculateInvestmentMatchScore,
  calculateWeightedScore,
  recommendStartupsForExpert,
  recommendExpertsForStartup,
  recommendVCsForStartup,
  recommendStartupsForVC
};
